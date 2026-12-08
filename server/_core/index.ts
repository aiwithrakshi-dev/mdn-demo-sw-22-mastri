/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import "dotenv/config";
import express from "express";
import path from "path";
import { createServer } from "http";
import { publicPlatformScript } from "./publicConfig";
import { serveStatic, setupVite } from "./vite";
import { createApiRouter } from "../api";
import { runSeed } from "../seed";
import { CREDIT } from "../../shared/credits";

async function startServer() {
  const app = express();
  const server = createServer(app);

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  app.get("/api/health", (_req, res) => {
    res.setHeader("X-Built-By", CREDIT.name);
    res.json({ status: "ok", app: "Mestri", builtBy: CREDIT.name });
  });

  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });

  // Mount Mestri REST API v1
  app.use("/api/v1", createApiRouter());

  // Serve generated demo manuals and product film assets
  app.use("/examples/manuals", express.static(path.resolve(process.cwd(), "examples", "manuals")));
  app.use("/film-assets", express.static(path.resolve(process.cwd(), "client", "public", "film")));

  // Development uses Vite, production serves built client
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Ensure deterministic demo seed exists on first boot
  runSeed(false).catch((err) => console.warn("[Seed] Startup seed skipped:", err.message));

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", (error) => {
    console.error("Server failed:", error.message);
    process.exit(1);
  });
  server.listen(port, "0.0.0.0", () => {
    console.info(`[Mestri] ${CREDIT.line}`);
    console.log(`Server listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error(error);
  process.exit(1);
});
