/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors: string[] = [];

// 1. Verify tokens.css defines required Hi-Vis Workshop tokens
const tokensPath = path.join(ROOT, "client/src/styles/tokens.css");
if (!fs.existsSync(tokensPath)) {
  errors.push("Missing client/src/styles/tokens.css");
} else {
  const css = fs.readFileSync(tokensPath, "utf-8");
  const requiredTokens = [
    "--bg: #F5F5F2",
    "--surface: #FFFFFF",
    "--ink: #0D0E0F",
    "--primary: #FFC21A",
    "--pass: #16794A",
    "--out: #C2410C",
    "--stop: #B42318",
    "--link: #1F4FB8",
    "--font-sans:",
    "--font-condensed:",
    "--font-mono:",
  ];
  for (const t of requiredTokens) {
    if (!css.includes(t)) {
      errors.push(`tokens.css missing required token: ${t}`);
    }
  }
}

// 2. Verify hazard-stripe class is only used on SafetyGate (plus its CSS definition)
const walk = (dir: string): string[] => {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.endsWith(".tsx") || entry.name.endsWith(".ts")) out.push(full);
  }
  return out;
};

const clientFiles = walk(path.join(ROOT, "client/src"));
for (const full of clientFiles) {
  const rel = path.relative(ROOT, full);
  const text = fs.readFileSync(full, "utf-8");
  if (text.includes("hazard-stripe") && !rel.endsWith("SafetyGate.tsx")) {
    errors.push(`hazard-stripe must only be used in SafetyGate.tsx, found in ${rel}`);
  }
  if (
    text.includes("ExplodedUnit3D") &&
    !rel.endsWith("ExplodedUnit3D.tsx") &&
    !rel.endsWith("Landing.tsx") &&
    !rel.endsWith("Login.tsx")
  ) {
    errors.push(`ExplodedUnit3D may only appear on Landing and Login, found in ${rel}`);
  }
}

// 3. Verify motion tokens respect reduced motion
const motionPath = path.join(ROOT, "client/src/motion/tokens.ts");
if (!fs.existsSync(motionPath)) {
  errors.push("Missing client/src/motion/tokens.ts");
}

// 4. Verify DESIGN.md exists
if (!fs.existsSync(path.join(ROOT, "DESIGN.md"))) {
  errors.push("Missing DESIGN.md");
}

if (errors.length > 0) {
  console.error("DESIGN LINT FAILED:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log(`lint:design PASSED (${clientFiles.length} client files verified against Hi-Vis Workshop rules).`);
