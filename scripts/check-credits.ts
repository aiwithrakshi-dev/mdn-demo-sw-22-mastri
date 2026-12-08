/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import fs from "node:fs";
import path from "node:path";
import { CREDIT } from "../shared/credits";

const ROOT = process.cwd();
const errors: string[] = [];

function checkFileContains(relPath: string, needle: string, label: string) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    errors.push(`Missing file: ${relPath} (${label})`);
    return;
  }
  const content = fs.readFileSync(full, "utf-8");
  if (!content.includes(needle)) {
    errors.push(`${relPath} missing expected "${needle}" (${label})`);
  }
}

// 1. Core credit files
checkFileContains("NOTICE", CREDIT.line, "NOTICE credit line");
checkFileContains("NOTICE", CREDIT.contact.whatsapp, "NOTICE WhatsApp number");
checkFileContains("client/public/humans.txt", CREDIT.name, "humans.txt owner");
checkFileContains("client/public/humans.txt", CREDIT.url, "humans.txt url");
checkFileContains("client/public/humans.txt", CREDIT.contact.whatsapp, "humans.txt WhatsApp");
checkFileContains("package.json", `"name": "${CREDIT.name}"`, "package.json author");
checkFileContains("client/index.html", `<meta name="author" content="${CREDIT.name}"`, "index.html author meta");
checkFileContains("vite.config.ts", CREDIT.line, "vite.config.ts bundle banner");
checkFileContains("server/api.ts", `"X-Built-By"`, "server/api.ts X-Built-By header");
checkFileContains("server/pdfGenerator.ts", CREDIT.line, "PDF generator credit footer");

// 2. Source header check across hand-written files
const dirsToCheck = [
  "shared",
  "client/src/pages",
  "client/src/components/mestri",
  "client/src/contexts",
  "client/src/lib",
  "client/src/motion",
  "scripts",
];
const extraFiles = [
  "server/api.ts",
  "server/crypto.ts",
  "server/pdfGenerator.ts",
  "server/seed.ts",
  "drizzle/schema.ts",
  "client/src/App.tsx",
  "client/src/main.tsx",
];

const sourceFiles: string[] = [...extraFiles];
for (const d of dirsToCheck) {
  const fullDir = path.join(ROOT, d);
  if (!fs.existsSync(fullDir)) continue;
  for (const f of fs.readdirSync(fullDir)) {
    if (f.endsWith(".ts") || f.endsWith(".tsx")) {
      if (f === "const.ts" || f === "utils.ts" || f === "ThemeContext.tsx" || f === "types.ts") continue;
      sourceFiles.push(path.join(d, f));
    }
  }
}

for (const rel of sourceFiles) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const head = fs.readFileSync(full, "utf-8").slice(0, 220);
  if (!head.includes("mydesignnexus")) {
    errors.push(`Source header missing mydesignnexus in ${rel}`);
  }
}

// 3. Ensure active technician job screens do NOT show Credit or FloatingWhatsApp
const techApp = fs.readFileSync(path.join(ROOT, "client/src/pages/TechApp.tsx"), "utf-8");
if (techApp.includes("<FloatingWhatsApp")) {
  errors.push("TechApp.tsx must NEVER render <FloatingWhatsApp /> on technician job screens");
}
const jobViewSlice = techApp.slice(0, techApp.indexOf("function TechProfileView"));
if (jobViewSlice.includes("<Credit")) {
  errors.push("TechApp.tsx must NEVER render <Credit /> on active technician job screens");
}

// 4. Verify Landing page has #film directly after hero
const landing = fs.readFileSync(path.join(ROOT, "client/src/pages/Landing.tsx"), "utf-8");
const heroIdx = landing.indexOf('id="hero"');
const filmIdx = landing.indexOf('id="film"');
if (heroIdx === -1 || filmIdx === -1 || filmIdx <= heroIdx) {
  errors.push("Landing.tsx must contain #hero followed immediately by #film");
} else {
  const between = landing.slice(heroIdx, filmIdx);
  if ((between.match(/<section\b/g) || []).length > 1) {
    errors.push("Landing.tsx must not place another <section> between #hero and #film");
  }
}

if (errors.length > 0) {
  console.error("CREDIT CHECK FAILED:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log(`check:credits PASSED (${sourceFiles.length} source files + core attribution files verified).`);
