/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import type { TreeNode } from "../drizzle/schema";

export type Language = "en" | "kn" | "hi";

export interface ReadingEvaluation {
  valid: boolean;
  inRange: boolean;
  impossible: boolean;
  reason: string;
  formatted: string;
  nextNodeId?: string;
}

export const STOP_CONDITIONS = [
  { id: "burning_smell", en: "Burning smell or visible smoke", kn: "ಸುಟ್ಟ ವಾಸನೆ ಅಥವಾ ಹೊಗೆ", hi: "जलने की गंध या धुआं" },
  { id: "water_in_pcb", en: "Water inside control box / PCB", kn: "ಕಂಟ್ರೋಲ್ ಬಾಕ್ಸ್ ಒಳಗೆ ನೀರು", hi: "कंट्रोल बॉक्स में पानी" },
  { id: "swollen_battery", en: "Swollen or leaking battery pack", kn: "ಊದಿದ ಅಥವಾ ಸೋರುವ ಬ್ಯಾಟರಿ", hi: "फूली हुई या लीक बैटरी" },
  { id: "exposed_live", en: "Exposed live conductors / damaged insulation", kn: "ತೆರೆದ ಲೈವ್ ತಂತಿಗಳು", hi: "खुले लाइव तार" },
  { id: "gas_smell", en: "Refrigerant or gas leak smell", kn: "ಗ್ಯಾಸ್ ಸೋರಿಕೆ ವಾಸನೆ", hi: "गैस रिसाव की गंध" },
  { id: "injury", en: "Technician or customer injury", kn: "ಗಾಯವಾಗಿದೆ", hi: "चोट लगी है" },
] as const;

const STOP_KEYWORDS = [
  "burn", "smoke", "spark", "fire", "water in pcb", "water inside", "swollen", "gas leak", "shock",
  "ಸುಟ್ಟ", "ಹೊಗೆ", "ಬೆಂಕಿ", "ನೀರು", "ಶಾಕ್",
  "जलने", "धुआं", "आग", "शॉक", "लीक",
];

export function detectStopConditionInText(text: string): string | null {
  const lower = text.toLowerCase();
  for (const kw of STOP_KEYWORDS) {
    if (lower.includes(kw)) {
      return `Danger sign detected ("${kw}"). Stop work immediately, isolate power, and escalate to a senior technician.`;
    }
  }
  return null;
}

export function evaluateReading(node: TreeNode, value: number, unit: string): ReadingEvaluation {
  if (!node.expected) {
    return {
      valid: true,
      inRange: true,
      impossible: false,
      reason: "No range constraint on node.",
      formatted: `Reading ${value} ${unit}`,
      nextNodeId: node.branches.next,
    };
  }

  const { min, max, unit: expectedUnit, physicalMin = -100, physicalMax = 2000 } = node.expected;
  let normalizedValue = value;

  // Safe unit conversions
  if (unit !== expectedUnit) {
    if (unit === "mV" && expectedUnit === "V") normalizedValue = value / 1000;
    else if (unit === "kΩ" && expectedUnit === "Ω") normalizedValue = value * 1000;
    else if (unit === "Ω" && expectedUnit === "kΩ") normalizedValue = value / 1000;
    else if (unit === "nF" && expectedUnit === "µF") normalizedValue = value / 1000;
    else {
      return {
        valid: false,
        inRange: false,
        impossible: true,
        reason: `Unit mismatch: entered ${unit}, manual specifies ${expectedUnit} (p. ${node.manualRef.page}). Re-measure in ${expectedUnit}.`,
        formatted: `Reading ${value} ${unit} · manual range ${min} to ${max} ${expectedUnit} (p. ${node.manualRef.page})`,
      };
    }
  }

  if (Number.isNaN(normalizedValue) || normalizedValue < physicalMin || normalizedValue > physicalMax) {
    return {
      valid: false,
      inRange: false,
      impossible: true,
      reason: `Value ${normalizedValue} ${expectedUnit} is outside physical bounds (${physicalMin}–${physicalMax} ${expectedUnit}). Check meter leads and re-measure.`,
      formatted: `Reading ${normalizedValue} ${expectedUnit} · manual range ${min} to ${max} ${expectedUnit} (p. ${node.manualRef.page})`,
    };
  }

  const inRange = normalizedValue >= min && normalizedValue <= max;
  const formatted = `Reading ${normalizedValue} ${expectedUnit} · manual range ${min} to ${max} ${expectedUnit} (p. ${node.manualRef.page})`;

  return {
    valid: true,
    inRange,
    impossible: false,
    reason: inRange
      ? `In range (${min}–${max} ${expectedUnit}, p. ${node.manualRef.page}).`
      : `Out of manual range (${min}–${max} ${expectedUnit}, p. ${node.manualRef.page}). Branching to fault isolation.`,
    formatted,
    nextNodeId: inRange ? node.branches.in_range ?? node.branches.next : node.branches.out_of_range ?? node.branches.next,
  };
}

export function getNextNodeId(node: TreeNode, answer: string): string | undefined {
  if (node.type === "check") {
    return answer.toLowerCase() === "yes" ? node.branches.yes : node.branches.no;
  }
  return node.branches.next;
}

export function checkCertificationAccess(
  requiredCert: string | null | undefined,
  userCerts: string[]
): { allowed: boolean; reason?: string } {
  if (!requiredCert) return { allowed: true };
  if (userCerts.includes(requiredCert)) return { allowed: true };
  return {
    allowed: false,
    reason: `Restricted step: requires "${requiredCert}" certification recorded by your company. Escalate to a certified senior technician.`,
  };
}

/**
 * Grounding check for Ask-the-Manual:
 * Every numeric value in the answer must exist in the retrieved manual chunks or spec values.
 */
export function verifyGroundedNumbers(answer: string, sourceTexts: string[]): {
  grounded: boolean;
  unverifiedNumbers: string[];
  sanitizedAnswer: string;
} {
  const combinedSource = sourceTexts.join(" ");
  const numRegex = /\b\d+(?:\.\d+)?\b/g;
  const answerNums = answer.match(numRegex) ?? [];
  const unverified: string[] = [];

  for (const num of answerNums) {
    // Ignore page numbers like "p. 34" or list indices 1, 2, 3
    if (["1", "2", "3", "4", "5"].includes(num)) continue;
    if (!combinedSource.includes(num)) {
      unverified.push(num);
    }
  }

  if (unverified.length === 0) {
    return { grounded: true, unverifiedNumbers: [], sanitizedAnswer: answer };
  }

  return {
    grounded: false,
    unverifiedNumbers: Array.from(new Set(unverified)),
    sanitizedAnswer:
      "The manual excerpt does not confirm all numeric values for this question. Check the cited manual page directly or tap Ask a senior.",
  };
}

export interface ExtractedFault {
  errorCode: string | null;
  symptoms: string[];
  language: Language;
  stopWarning: string | null;
}

const SYMPTOM_PATTERNS: Array<{ tag: string; patterns: string[] }> = [
  { tag: "outdoor_fan_not_running", patterns: ["outdoor fan", "fan thirugtilla", "fan nahi chal", "fan not spinning", "fan stopped"] },
  { tag: "no_cooling", patterns: ["no cooling", "cooling aagtilla", "thanda nahi", "warm air", "not cooling"] },
  { tag: "compressor_not_starting", patterns: ["compressor", "comp not starting", "clicking", "tripping"] },
  { tag: "water_leak", patterns: ["water leak", "dripping", "neeru", "paani tapak"] },
  { tag: "no_power", patterns: ["no power", "dead", "on aagtilla", "chalu nahi", "not turning on"] },
  { tag: "high_vibration_noise", patterns: ["noise", "vibration", "shabda", "awaaz", "rattling"] },
  { tag: "grid_fault", patterns: ["grid fault", "island", "ac voltage", "inverter trip", "dc isolation"] },
  { tag: "charging_fault", patterns: ["not charging", "ground fault", "pilot signal", "ev fault", "cp error"] },
  { tag: "low_tds_flow", patterns: ["low flow", "tds high", "pump noise", "ro water"] },
];

export function extractFaultOffline(text: string, lang: Language = "en"): ExtractedFault {
  const codeMatch = text.toUpperCase().match(/\b([EFCHP]\d{1,2}|ERR[- ]?\d{1,2})\b/);
  const errorCode = codeMatch ? codeMatch[1].replace(/\s+/g, "") : null;
  const lower = text.toLowerCase();
  const symptoms: string[] = [];

  for (const sp of SYMPTOM_PATTERNS) {
    if (sp.patterns.some((p) => lower.includes(p))) {
      symptoms.push(sp.tag);
    }
  }

  const stopWarning = detectStopConditionInText(text);
  return { errorCode, symptoms, language: lang, stopWarning };
}

export function scoreCandidateTree(params: {
  treeCode: string;
  treeTitle: string;
  treeFamily: string;
  modelFamily?: string;
  extracted: ExtractedFault;
  firstTimeFixRate?: number;
}): { score: number; reasons: string[] } {
  let score = 10;
  const reasons: string[] = [];

  if (params.modelFamily && params.treeFamily.toLowerCase() === params.modelFamily.toLowerCase()) {
    score += 30;
    reasons.push(`Matches model family ${params.modelFamily}`);
  }
  if (params.extracted.errorCode && params.treeCode.toUpperCase().includes(params.extracted.errorCode)) {
    score += 45;
    reasons.push(`Exact error code ${params.extracted.errorCode} match`);
  }
  const titleLower = params.treeTitle.toLowerCase();
  for (const sym of params.extracted.symptoms) {
    const words = sym.split("_");
    if (words.some((w) => w.length > 3 && titleLower.includes(w))) {
      score += 15;
      reasons.push(`Symptom match: ${sym.replace(/_/g, " ")}`);
    }
  }
  if (params.firstTimeFixRate && params.firstTimeFixRate >= 0.7) {
    score += Math.round(params.firstTimeFixRate * 15);
    reasons.push(`${Math.round(params.firstTimeFixRate * 100)}% first-time fix rate in company history`);
  }

  return { score: Math.min(99, score), reasons };
}
