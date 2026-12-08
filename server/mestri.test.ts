/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { describe, expect, it } from "vitest";
import type { TreeNode } from "../drizzle/schema";
import {
  checkCertificationAccess,
  detectStopConditionInText,
  evaluateReading,
  extractFaultOffline,
  getNextNodeId,
  scoreCandidateTree,
  verifyGroundedNumbers,
} from "../shared/domain";
import { APP_NAME, CREDIT } from "../shared/credits";
import { decryptPii, encryptPii, hashSecret, validatePasswordStrength, verifySecret } from "./crypto";

const capNode: TreeNode = {
  id: "n2",
  type: "measure",
  title: { en: "Measure outdoor fan capacitor", kn: "", hi: "" },
  instruction: { en: "Discharge capacitor first, then measure capacitance.", kn: "", hi: "" },
  expected: { min: 2.5, max: 3.0, unit: "µF", physicalMin: 0, physicalMax: 100 },
  manualRef: { manualTitle: "Kaveri Cool KC-18INV Service Manual", page: 34, excerpt: "Fan cap 2.5-3.0 uF" },
  branches: { in_range: "n3_motor", out_of_range: "n4_replace_cap" },
};

describe("Mestri Domain Engine & Safety Invariants", () => {
  it("evaluates multimeter readings for in-range, out-of-range, unit conversion, and impossible bounds", () => {
    const ok = evaluateReading(capNode, 2.75, "µF");
    expect(ok.valid).toBe(true);
    expect(ok.inRange).toBe(true);
    expect(ok.nextNodeId).toBe("n3_motor");

    const low = evaluateReading(capNode, 0.8, "µF");
    expect(low.valid).toBe(true);
    expect(low.inRange).toBe(false);
    expect(low.nextNodeId).toBe("n4_replace_cap");

    const converted = evaluateReading(capNode, 2700, "nF");
    expect(converted.valid).toBe(true);
    expect(converted.inRange).toBe(true);

    const mismatch = evaluateReading(capNode, 230, "V");
    expect(mismatch.valid).toBe(false);
    expect(mismatch.impossible).toBe(true);

    const impossible = evaluateReading(capNode, 500, "µF");
    expect(impossible.valid).toBe(false);
    expect(impossible.impossible).toBe(true);
  });

  it("branches check nodes deterministically on yes/no", () => {
    const checkNode: TreeNode = {
      id: "n1",
      type: "check",
      title: { en: "Does outdoor fan spin freely?", kn: "", hi: "" },
      instruction: { en: "Spin blade gently by hand with power off.", kn: "", hi: "" },
      manualRef: { manualTitle: "Kaveri Cool KC-18INV Service Manual", page: 32, excerpt: "Spin outdoor fan blade" },
      branches: { yes: "n2", no: "n_bearing" },
    };
    expect(getNextNodeId(checkNode, "yes")).toBe("n2");
    expect(getNextNodeId(checkNode, "no")).toBe("n_bearing");
  });

  it("detects stop conditions from English, Kannada, and Hindi field notes", () => {
    expect(detectStopConditionInText("Burning smell near outdoor compressor terminal")).toBeTruthy();
    expect(detectStopConditionInText("Water inside control box")).toBeTruthy();
    expect(detectStopConditionInText("ಸುಟ್ಟ ವಾಸನೆ ಬರುತ್ತಿದೆ")).toBeTruthy();
    expect(detectStopConditionInText("Normal airflow after coil cleaning")).toBeNull();
  });

  it("enforces EV high-voltage certification gate", () => {
    expect(checkCertificationAccess("EV_HV_CERTIFIED", []).allowed).toBe(false);
    expect(checkCertificationAccess("EV_HV_CERTIFIED", ["AC_L1"]).allowed).toBe(false);
    expect(checkCertificationAccess("EV_HV_CERTIFIED", ["EV_HV_CERTIFIED"]).allowed).toBe(true);
    expect(checkCertificationAccess(null, []).allowed).toBe(true);
  });

  it("verifies Ask-the-Manual answers never invent numbers absent from cited excerpts", () => {
    const excerpt = "Outdoor fan capacitor rated 2.5 to 3.0 uF at 440 V AC. Replace if below 2.2 uF.";
    const good = verifyGroundedNumbers("Fan capacitor should measure 2.5 to 3.0 uF (replace below 2.2 uF).", [excerpt]);
    expect(good.grounded).toBe(true);
    expect(good.unverifiedNumbers).toHaveLength(0);

    const hallucinated = verifyGroundedNumbers("Fan capacitor should measure 45 uF at 600 V.", [excerpt]);
    expect(hallucinated.grounded).toBe(false);
    expect(hallucinated.unverifiedNumbers).toContain("45");
  });

  it("extracts error codes and symptoms offline in English, Kannada, and Hindi", () => {
    const r1 = extractFaultOffline("Kaveri Cool split AC showing E4 and outdoor fan not spinning", "en");
    expect(r1.errorCode).toBe("E4");
    expect(r1.symptoms).toContain("outdoor_fan_not_running");

    const r2 = extractFaultOffline("cooling aagtilla outdoor fan thirugtilla", "kn");
    expect(r2.symptoms).toContain("no_cooling");
    expect(r2.symptoms).toContain("outdoor_fan_not_running");

    const r3 = extractFaultOffline("F04 grid fault inverter trip", "en");
    expect(r3.errorCode).toBe("F04");
    expect(r3.symptoms).toContain("grid_fault");
  });

  it("ranks candidate fault trees using error code, model family, symptoms, and company fix rate", () => {
    const extracted = extractFaultOffline("E4 outdoor fan not spinning", "en");
    const high = scoreCandidateTree({
      treeCode: "AC-E4-FAN",
      treeTitle: "E4 Outdoor Fan Fault",
      treeFamily: "KC-INV",
      modelFamily: "KC-INV",
      extracted,
      firstTimeFixRate: 0.88,
    });
    const low = scoreCandidateTree({
      treeCode: "AC-E1-SENSOR",
      treeTitle: "E1 Room Sensor Fault",
      treeFamily: "OTHER",
      modelFamily: "KC-INV",
      extracted,
      firstTimeFixRate: 0.4,
    });
    expect(high.score).toBeGreaterThan(low.score);
  });
});

describe("Security, Crypto & Attribution", () => {
  it("encrypts and decrypts customer PII with AES-256-GCM", () => {
    const phone = "+91 98450 11223";
    const enc = encryptPii(phone);
    expect(enc).not.toContain("98450");
    expect(decryptPii(enc)).toBe(phone);
  });

  it("hashes and verifies passwords and enforces password policy", async () => {
    expect(validatePasswordStrength("short")).toBeTruthy();
    expect(validatePasswordStrength("Demo@12345")).toBeNull();
    const h = await hashSecret("Demo@12345");
    expect(await verifySecret("Demo@12345", h)).toBe(true);
    expect(await verifySecret("Wrong@123", h)).toBe(false);
  });

  it("exposes exact Mestri & mydesignnexus credit and WhatsApp contact constants", () => {
    expect(APP_NAME).toBe("Mestri");
    expect(CREDIT.name).toBe("mydesignnexus");
    expect(CREDIT.url).toBe("https://www.mydesignnexus.in/");
    expect(CREDIT.contact.whatsapp).toBe("+91 8861 241984");
    expect(CREDIT.contact.link).toContain("wa.me/918861241984");
  });
});
