/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { CREDIT } from "@shared/credits";

console.info(`[Mestri] ${CREDIT.line}`);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

createRoot(document.getElementById("root")!).render(<App />);
