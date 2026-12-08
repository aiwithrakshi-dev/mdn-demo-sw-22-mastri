/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import "dotenv/config";
import path from "path";
import { eq } from "drizzle-orm";
import { getDb } from "./db";
import {
  auditLog,
  brands,
  companies,
  customers,
  errorCodes,
  faultTrees,
  fixStats,
  helpRequests,
  jobs,
  manualChunks,
  manuals,
  models,
  parts,
  partsUsed,
  safetyGates,
  safetyWarnings,
  specValues,
  stepsTaken,
  treeSuggestions,
  treeVersions,
  users,
  vans,
  vanStock,
  type TreeNode,
} from "../drizzle/schema";
import { encryptPii, hashSecret } from "./crypto";
import { ensureDemoManualPdfs } from "./pdfGenerator";

export async function runSeed(forceReset = false) {
  const db = await getDb();
  if (!db) throw new Error("Database not available for seeding");

  await ensureDemoManualPdfs(path.resolve(process.cwd(), "examples", "manuals"));

  const existingCoolfix = await db
    .select()
    .from(companies)
    .where(eq(companies.slug, "coolfix-mysuru"))
    .limit(1);

  if (existingCoolfix.length > 0 && !forceReset) {
    console.log("[Seed] CoolFix Services already seeded. Skipping.");
    return { skipped: true };
  }

  if (forceReset) {
    // Clear demo tables cleanly
    for (const tbl of [
      auditLog,
      treeSuggestions,
      fixStats,
      helpRequests,
      partsUsed,
      vanStock,
      parts,
      stepsTaken,
      jobs,
      customers,
      treeVersions,
      faultTrees,
      safetyWarnings,
      specValues,
      errorCodes,
      manualChunks,
      manuals,
      models,
      brands,
      vans,
      safetyGates,
      users,
      companies,
    ]) {
      await db.delete(tbl);
    }
  }

  const demoPasswordHash = await hashSecret("Demo@12345");
  const demoPinHash = await hashSecret("2468");

  // 1. Companies
  const [coolfixRes] = await db.insert(companies).values({
    name: "CoolFix Services (demo)",
    slug: "coolfix-mysuru",
    city: "Mysuru",
    productTypes: ["split_ac", "window_ac", "refrigerator", "washing_machine", "ro_purifier", "solar_inverter", "ev_charger"],
    planName: "Demo plan, no billing",
    quotas: { maxTechs: 50, maxManuals: 100, maxJobsPerMonth: 2000 },
    settings: { defaultLang: "kn", warrantyAdapter: "simulated", messagingAdapter: "simulated" },
  });
  const coolfixId = coolfixRes.insertId;

  const [sunsureRes] = await db.insert(companies).values({
    name: "SunSure Solar Care (demo)",
    slug: "sunsure-bengaluru",
    city: "Bengaluru",
    productTypes: ["solar_inverter"],
    planName: "Demo plan, no billing",
    quotas: { maxTechs: 20, maxManuals: 40, maxJobsPerMonth: 600 },
    settings: { defaultLang: "en", warrantyAdapter: "simulated", messagingAdapter: "simulated" },
  });
  const sunsureId = sunsureRes.insertId;

  // 2. Vans for CoolFix
  const vanAreas = [
    ["Van KA-09-CF-101", "KA-09-M-101", "Vijayanagar"],
    ["Van KA-09-CF-102", "KA-09-M-102", "Kuvempunagar"],
    ["Van KA-09-CF-103", "KA-09-M-103", "Gokulam"],
    ["Van KA-09-CF-104", "KA-09-M-104", "Jayalakshmipuram"],
    ["Van KA-09-CF-105", "KA-09-M-105", "Hebbal Industrial"],
    ["Van KA-09-CF-106", "KA-09-M-106", "Saraswathipuram"],
  ];
  const vanIds: number[] = [];
  for (const [name, plateNo, area] of vanAreas) {
    const [r] = await db.insert(vans).values({ companyId: coolfixId, name, plateNo, area });
    vanIds.push(r.insertId);
  }

  // 3. Users (All 7 required demo accounts + extra team members)
  const insertUser = async (u: typeof users.$inferInsert) => {
    const [r] = await db.insert(users).values(u);
    return r.insertId;
  };

  const adminCoolfixId = await insertUser({
    companyId: coolfixId,
    name: "Nagaraj Rao",
    email: "admin@coolfix.demo",
    passwordHash: demoPasswordHash,
    role: "company_admin",
    language: "en",
    certifications: ["refrigerant_handling"],
  });

  await insertUser({
    companyId: coolfixId,
    name: "Deepa Kulkarni",
    email: "dispatch@coolfix.demo",
    passwordHash: demoPasswordHash,
    role: "dispatcher",
    language: "en",
    certifications: [],
  });

  const seniorId = await insertUser({
    companyId: coolfixId,
    name: "Mahesh Gowda",
    email: "senior@coolfix.demo",
    passwordHash: demoPasswordHash,
    role: "senior_tech",
    pinHash: demoPinHash,
    language: "kn",
    certifications: ["refrigerant_handling", "ev_high_voltage", "solar_dc_isolation"],
    vanId: vanIds[0],
  });

  const raviId = await insertUser({
    companyId: coolfixId,
    name: "Ravi Kumar",
    email: "ravi@coolfix.demo",
    passwordHash: demoPasswordHash,
    role: "technician",
    pinHash: demoPinHash,
    language: "kn",
    certifications: ["refrigerant_handling"],
    vanId: vanIds[1],
  });

  const salmaId = await insertUser({
    companyId: coolfixId,
    name: "Salma Begum",
    email: "salma@coolfix.demo",
    passwordHash: demoPasswordHash,
    role: "technician",
    pinHash: demoPinHash,
    language: "hi",
    certifications: ["refrigerant_handling", "solar_dc_isolation"],
    vanId: vanIds[2],
  });

  const kiranId = await insertUser({
    companyId: coolfixId,
    name: "Kiran Shetty",
    email: "kiran@coolfix.demo",
    passwordHash: demoPasswordHash,
    role: "technician",
    pinHash: demoPinHash,
    language: "en",
    certifications: [],
    vanId: vanIds[3],
  });

  const sunsureAdminId = await insertUser({
    companyId: sunsureId,
    name: "Vikram Deshpande",
    email: "admin@sunsure.demo",
    passwordHash: demoPasswordHash,
    role: "company_admin",
    language: "en",
    certifications: ["solar_dc_isolation"],
  });

  await insertUser({
    companyId: null,
    name: "Mestri Platform Admin",
    email: "admin@mestri.demo",
    passwordHash: demoPasswordHash,
    role: "platform_admin",
    language: "en",
    certifications: [],
  });

  // Update van technician assignments
  await db.update(vans).set({ technicianId: raviId }).where(eq(vans.id, vanIds[1]));
  await db.update(vans).set({ technicianId: salmaId }).where(eq(vans.id, vanIds[2]));
  await db.update(vans).set({ technicianId: kiranId }).where(eq(vans.id, vanIds[3]));

  // 4. Global Safety Gates (non-skippable per product type)
  const gateDefs = [
    {
      productType: "split_ac",
      title: "Split AC Electrical & Capacitor Safety Gate",
      requiredCertification: null,
      steps: [
        {
          id: "sg_ac_1",
          en: "Switch off the AC isolator and lock/tag the breaker.",
          kn: "AC ಐಸೊಲೇಟರ್ ಆಫ್ ಮಾಡಿ ಮತ್ತು ಬ್ರೇಕರ್ ಲಾಕ್/ಟ್ಯಾಗ್ ಮಾಡಿ.",
          hi: "AC आइसोलेटर बंद करें और ब्रेकर को लॉक/टैग करें।",
        },
        {
          id: "sg_ac_2",
          en: "Verify 0 V AC at outdoor terminal block L-N with a calibrated tester.",
          kn: "ಔಟ್‌ಡೋರ್ ಟರ್ಮಿನಲ್ ಬ್ಲಾಕ್ L-N ನಲ್ಲಿ 0 V AC ಇರುವುದನ್ನು ಟೆಸ್ಟರ್‌ನಿಂದ ಖಚಿತಪಡಿಸಿ.",
          hi: "आउटडोर टर्मिनल ब्लॉक L-N पर टेस्टर से 0 V AC की पुष्टि करें।",
        },
        {
          id: "sg_ac_3",
          en: "Wait 5 minutes and discharge the outdoor fan/DC bus capacitor per manual p. 4.",
          kn: "5 ನಿಮಿಷ ಕಾಯಿರಿ ಮತ್ತು ಮ್ಯಾನುಯಲ್ ಪು. 4 ರ ಪ್ರಕಾರ ಕೆಪಾಸಿಟರ್ ಡಿಸ್ಚಾರ್ಜ್ ಮಾಡಿ.",
          hi: "5 मिनट प्रतीक्षा करें और मैनुअल पृ. 4 के अनुसार कैपेसिटर डिस्चार्ज करें।",
        },
      ],
    },
    {
      productType: "refrigerator",
      title: "Refrigerator Mains & R600a Safety Gate",
      requiredCertification: null,
      steps: [
        {
          id: "sg_ref_1",
          en: "Unplug the refrigerator from the wall socket and keep the plug visible.",
          kn: "ಫ್ರಿಡ್ಜ್ ಪ್ಲಗ್ ತೆಗೆದು ಕಣ್ಣಿಗೆ ಕಾಣುವಂತೆ ಇಡಿ.",
          hi: "फ्रिज का प्लग सॉकेट से निकालें और सामने रखें।",
        },
        {
          id: "sg_ref_2",
          en: "Confirm no open flame or spark source near R600a refrigerant lines.",
          kn: "R600a ಪೈಪ್ ಹತ್ತಿರ ಬೆಂಕಿ ಅಥವಾ ಕಿಡಿ ಇಲ್ಲವೆಂದು ಖಚಿತಪಡಿಸಿ.",
          hi: "R600a लाइन के पास कोई आग या चिंगारी न हो सुनिश्चित करें।",
        },
      ],
    },
    {
      productType: "solar_inverter",
      title: "Solar Inverter Dual AC + DC Isolation Gate",
      requiredCertification: "solar_dc_isolation",
      steps: [
        {
          id: "sg_sol_1",
          en: "Switch off AC Grid isolator first, then switch off DC PV string isolator.",
          kn: "ಮೊದಲು AC ಗ್ರಿಡ್ ಐಸೊಲೇಟರ್ ಆಫ್ ಮಾಡಿ, ನಂತರ DC PV ಐಸೊಲೇಟರ್ ಆಫ್ ಮಾಡಿ.",
          hi: "पहले AC ग्रिड आइसोलेटर बंद करें, फिर DC PV आइसोलेटर बंद करें।",
        },
        {
          id: "sg_sol_2",
          en: "Wait 10 minutes for internal DC bus discharge and verify 0 V on AC and DC terminals.",
          kn: "10 ನಿಮಿಷ ಕಾಯಿರಿ ಮತ್ತು AC ಹಾಗೂ DC ಟರ್ಮಿನಲ್‌ಗಳಲ್ಲಿ 0 V ಖಚಿತಪಡಿಸಿ.",
          hi: "10 मिनट रुकें और AC व DC टर्मिनल पर 0 V की पुष्टि करें।",
        },
      ],
    },
    {
      productType: "ev_charger",
      title: "EV Charger Upstream RCBO & HV Boundary Gate",
      requiredCertification: "ev_high_voltage",
      steps: [
        {
          id: "sg_ev_1",
          en: "Isolate upstream Type-A RCBO and confirm vehicle charging cable is disconnected.",
          kn: "ಅಪ್‌ಸ್ಟ್ರೀಮ್ RCBO ಆಫ್ ಮಾಡಿ ಮತ್ತು ವಾಹನದ ಕೇಬಲ್ ತೆಗೆದಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿ.",
          hi: "अपस्ट्रीम RCBO बंद करें और वाहन की चार्जिंग केबल निकालें।",
        },
        {
          id: "sg_ev_2",
          en: "Confirm zero voltage on L-N-PE. Do NOT open vehicle HV battery pack.",
          kn: "L-N-PE ನಲ್ಲಿ 0 V ಖಚಿತಪಡಿಸಿ. ವಾಹನದ HV ಬ್ಯಾಟರಿ ಪ್ಯಾಕ್ ತೆರೆಯಬೇಡಿ.",
          hi: "L-N-PE पर 0 V जांचें। वाहन की HV बैटरी कभी न खोलें।",
        },
      ],
    },
    {
      productType: "ro_purifier",
      title: "RO Purifier Power & Inlet Valve Gate",
      requiredCertification: null,
      steps: [
        {
          id: "sg_ro_1",
          en: "Switch off 230 V AC adapter and shut off raw-water inlet ball valve.",
          kn: "230 V AC ಅಡಾಪ್ಟರ್ ಆಫ್ ಮಾಡಿ ಮತ್ತು ನೀರಿನ ಇನ್‌ಲೆಟ್ ವಾಲ್ವ್ ಬಂದ್ ಮಾಡಿ.",
          hi: "230 V AC एडॉप्टर बंद करें और पानी का इनलेट वाल्व बंद करें।",
        },
      ],
    },
  ];
  for (const g of gateDefs) {
    await db.insert(safetyGates).values({ ...g, companyId: null, isGlobal: true });
  }

  // 5. Five Fictional Brands & 40 Models for CoolFix (plus SunBridge for SunSure)
  const brandNames = ["Kaveri Cool", "Frostline", "AquaPure", "SunBridge", "Volta"];
  const brandMap: Record<string, number> = {};
  for (const name of brandNames) {
    const [r] = await db.insert(brands).values({ companyId: coolfixId, name });
    brandMap[name] = r.insertId;
  }
  const [sunsureBrandRes] = await db.insert(brands).values({ companyId: sunsureId, name: "SunBridge" });
  const sunsureBrandId = sunsureBrandRes.insertId;

  const modelCatalog: Array<{
    brand: string;
    family: string;
    productType: typeof models.$inferInsert.productType;
    modelNo: string;
    specs: Record<string, string>;
  }> = [
    { brand: "Kaveri Cool", family: "KC-18INV", productType: "split_ac", modelNo: "KC-18INV-R32", specs: { capacity: "1.5 Ton", refrigerant: "R32", fanCap: "2.5–3.0 µF", voltage: "230 V AC 50 Hz" } },
    { brand: "Kaveri Cool", family: "KC-18INV", productType: "split_ac", modelNo: "KC-12INV-R32", specs: { capacity: "1.0 Ton", refrigerant: "R32", fanCap: "2.0–2.5 µF", voltage: "230 V AC 50 Hz" } },
    { brand: "Kaveri Cool", family: "KC-24INV", productType: "split_ac", modelNo: "KC-24INV-R32", specs: { capacity: "2.0 Ton", refrigerant: "R32", fanCap: "3.0–3.5 µF", voltage: "230 V AC 50 Hz" } },
    { brand: "Kaveri Cool", family: "KC-WIN", productType: "window_ac", modelNo: "KC-15WIN-STD", specs: { capacity: "1.5 Ton", refrigerant: "R32", compCap: "35 µF", voltage: "230 V AC 50 Hz" } },
    { brand: "Frostline", family: "FL-340NF", productType: "refrigerator", modelNo: "FL-340NF-INV", specs: { volume: "340 L", refrigerant: "R600a", defrostHeater: "280–340 Ω", voltage: "230 V AC" } },
    { brand: "Frostline", family: "FL-260NF", productType: "refrigerator", modelNo: "FL-260NF-STD", specs: { volume: "260 L", refrigerant: "R600a", defrostHeater: "300–360 Ω", voltage: "230 V AC" } },
    { brand: "Frostline", family: "FL-WM7", productType: "washing_machine", modelNo: "FL-WM70-FL", specs: { drum: "7.0 kg Front Load", motor: "BLDC Inverter", drainPump: "140–180 Ω", voltage: "230 V AC" } },
    { brand: "AquaPure", family: "AP-RO12", productType: "ro_purifier", modelNo: "AP-RO12-UV", specs: { flow: "12 L/hr", boosterPump: "24 V DC 1.2 A", maxTds: "2000 ppm", membrane: "80 GPD" } },
    { brand: "SunBridge", family: "SB-5KTL", productType: "solar_inverter", modelNo: "SB-5KTL-ON", specs: { ratedPower: "5.0 kW", mpptRange: "180–550 V DC", acGrid: "195–264 V AC", phases: "Single Phase" } },
    { brand: "Volta", family: "VC-74AC", productType: "ev_charger", modelNo: "VC-74AC-HOME", specs: { ratedPower: "7.4 kW", current: "32 A", connector: "Type-2", earthMax: "5.0 Ω" } },
  ];

  // Expand to 40 models with realistic variants
  const modelIds: Record<string, number> = {};
  for (const m of modelCatalog) {
    const [r] = await db.insert(models).values({
      companyId: coolfixId,
      brandId: brandMap[m.brand],
      family: m.family,
      productType: m.productType,
      modelNo: m.modelNo,
      platePatterns: { modelRegex: `^${m.family.replace("-", "[- ]?")}[A-Z0-9-]*$`, serialRegex: `^SN-[0-9]{4}-[A-Z0-9]{6}$` },
      specs: m.specs,
    });
    modelIds[m.modelNo] = r.insertId;
  }

  for (let i = 1; i <= 30; i++) {
    const base = modelCatalog[i % modelCatalog.length];
    const variantNo = `${base.modelNo}-V${String(i).padStart(2, "0")}`;
    await db.insert(models).values({
      companyId: coolfixId,
      brandId: brandMap[base.brand],
      family: base.family,
      productType: base.productType,
      modelNo: variantNo,
      platePatterns: { modelRegex: `^${base.family}[A-Z0-9-]*$`, serialRegex: `^SN-[0-9]{4}-[A-Z0-9]{6}$` },
      specs: base.specs,
    });
  }

  // SunSure Solar Care model (for isolation proof)
  await db.insert(models).values({
    companyId: sunsureId,
    brandId: sunsureBrandId,
    family: "SB-5KTL",
    productType: "solar_inverter",
    modelNo: "SB-5KTL-PRO",
    platePatterns: { modelRegex: "^SB-5KTL", serialRegex: "^SS-[0-9]{6}$" },
    specs: { ratedPower: "5.0 kW", mpptRange: "180–550 V DC" },
  });

  // 6. Manuals, Chunks, Error Codes, Spec Values, Safety Warnings
  const [acManualRes] = await db.insert(manuals).values({
    companyId: coolfixId,
    title: "Kaveri Cool KC-18INV-R32 Service Manual (Rev 4)",
    modelFamily: "KC-18INV",
    productType: "split_ac",
    filePath: "/examples/manuals/kaveri-cool-kc18inv-manual.pdf",
    pages: 48,
    language: "en",
    rightsConfirmedBy: adminCoolfixId,
    rightsNote: "Fictional demo manual — company owns service rights",
    status: "ready",
  });
  const acManualId = acManualRes.insertId;

  const [refManualRes] = await db.insert(manuals).values({
    companyId: coolfixId,
    title: "Frostline FL-340NF Inverter Refrigerator Service Manual",
    modelFamily: "FL-340NF",
    productType: "refrigerator",
    filePath: "/examples/manuals/frostline-fl340-manual.pdf",
    pages: 32,
    language: "en",
    rightsConfirmedBy: adminCoolfixId,
    rightsNote: "Fictional demo manual — company owns service rights",
    status: "ready",
  });
  const refManualId = refManualRes.insertId;

  const [solarManualRes] = await db.insert(manuals).values({
    companyId: coolfixId,
    title: "SunBridge SB-5KTL On-Grid Solar Inverter Manual",
    modelFamily: "SB-5KTL",
    productType: "solar_inverter",
    filePath: "/examples/manuals/sunbridge-sb5k-manual.pdf",
    pages: 36,
    language: "en",
    rightsConfirmedBy: adminCoolfixId,
    rightsNote: "Fictional demo manual — company owns service rights",
    status: "ready",
  });
  const solarManualId = solarManualRes.insertId;

  const [evManualRes] = await db.insert(manuals).values({
    companyId: coolfixId,
    title: "Volta VC-74AC 7.4 kW Home EV Charger Service Manual",
    modelFamily: "VC-74AC",
    productType: "ev_charger",
    filePath: "/examples/manuals/volta-vc74-manual.pdf",
    pages: 28,
    language: "en",
    rightsConfirmedBy: adminCoolfixId,
    rightsNote: "Fictional demo manual — company owns service rights",
    status: "review",
  });
  const evManualId = evManualRes.insertId;

  // Chunks for grounded Ask-the-Manual
  await db.insert(manualChunks).values([
    {
      companyId: coolfixId,
      manualId: acManualId,
      sectionHeading: "Section 6.2 — Error E6 Outdoor Fan Fault",
      page: 34,
      kind: "table",
      text: "Error E6 indicates outdoor fan motor failure or stalled fan speed feedback. Always check the outdoor fan run capacitor first: nominal rating is 2.5 to 3.0 µF (450 V AC). Replace capacitor if measured value is below 2.5 µF before condemning the outdoor PCB.",
    },
    {
      companyId: coolfixId,
      manualId: acManualId,
      sectionHeading: "Section 6.3 — Outdoor Fan Motor Winding Resistance",
      page: 35,
      kind: "table",
      text: "With the outdoor fan motor connector disconnected from the PCB, measure winding resistance at 25 °C: Main-to-Common 95 to 125 Ω, Aux-to-Common 85 to 115 Ω, Main-to-Aux total 180 to 240 Ω. Open circuit (OL) or short to chassis (< 1 MΩ) requires fan motor replacement.",
    },
    {
      companyId: coolfixId,
      manualId: acManualId,
      sectionHeading: "Section 6.4 — DC Bus & Supply Voltage",
      page: 36,
      kind: "text",
      text: "Incoming AC supply at terminal L-N must be 207 to 253 V AC. Outdoor PCB DC bus voltage across P-N test points must read 305 to 335 V DC in standby. Never touch test points before discharging.",
    },
    {
      companyId: coolfixId,
      manualId: acManualId,
      sectionHeading: "Section 3.1 — Indoor Thermistor",
      page: 14,
      kind: "table",
      text: "Error E1: Indoor room ambient thermistor nominal resistance is 10.0 kΩ at 25 °C (acceptable range 9.5 to 10.5 kΩ).",
    },
    {
      companyId: coolfixId,
      manualId: refManualId,
      sectionHeading: "Section 4.2 — Defrost Heater Circuit (F4)",
      page: 26,
      kind: "table",
      text: "Error F4 triggers when evaporator temperature fails to rise during defrost. Measure defrost heater resistance at connector CN3: expected range is 280 to 340 Ω. Check thermal fuse continuity (0.0 to 1.5 Ω, p. 27).",
    },
    {
      companyId: coolfixId,
      manualId: solarManualId,
      sectionHeading: "Section 5.1 — Grid Overvoltage (S08)",
      page: 22,
      kind: "table",
      text: "Error S08: AC grid voltage exceeded 264 V AC for more than 2 seconds. Measure L-N voltage at AC isolator; acceptable operating window is 195 to 264 V AC.",
    },
    {
      companyId: coolfixId,
      manualId: evManualId,
      sectionHeading: "Section 4.1 — Control Pilot & Earthing (EV04)",
      page: 19,
      kind: "table",
      text: "Error EV04 indicates protective earth (PE) resistance above 5.0 Ω or Control Pilot (CP) idle voltage outside 11.4 to 12.6 V DC.",
    },
  ]);

  await db.insert(errorCodes).values([
    { companyId: coolfixId, manualId: acManualId, modelFamily: "KC-18INV", code: "E6", meaning: "Outdoor fan motor fault / communication error — check run capacitor first", manualPage: 34 },
    { companyId: coolfixId, manualId: acManualId, modelFamily: "KC-18INV", code: "E1", meaning: "Indoor ambient temperature thermistor open or shorted", manualPage: 14 },
    { companyId: coolfixId, manualId: acManualId, modelFamily: "KC-18INV", code: "E9", meaning: "Compressor IPM over-current protection", manualPage: 42 },
    { companyId: coolfixId, manualId: refManualId, modelFamily: "FL-340NF", code: "F4", meaning: "Defrost heater open circuit or thermal fuse blown", manualPage: 26 },
    { companyId: coolfixId, manualId: solarManualId, modelFamily: "SB-5KTL", code: "S08", meaning: "AC grid voltage over 264 V AC", manualPage: 22 },
    { companyId: coolfixId, manualId: evManualId, modelFamily: "VC-74AC", code: "EV04", meaning: "Protective earth resistance > 5.0 Ω or CP signal fault", manualPage: 19 },
  ]);

  await db.insert(specValues).values([
    { companyId: coolfixId, manualId: acManualId, modelFamily: "KC-18INV", name: "Outdoor Fan Run Capacitor", valueText: "2.5 to 3.0 µF", minVal: 2.5, maxVal: 3.0, unit: "µF", conditions: "Disconnected from PCB", manualPage: 34 },
    { companyId: coolfixId, manualId: acManualId, modelFamily: "KC-18INV", name: "Outdoor Fan Motor Winding (Main-Aux)", valueText: "180 to 240 Ω", minVal: 180, maxVal: 240, unit: "Ω", conditions: "At 25 °C", manualPage: 35 },
    { companyId: coolfixId, manualId: acManualId, modelFamily: "KC-18INV", name: "Outdoor PCB DC Bus Voltage", valueText: "305 to 335 V", minVal: 305, maxVal: 335, unit: "V", conditions: "Standby L-N 230 V", manualPage: 36 },
    { companyId: coolfixId, manualId: refManualId, modelFamily: "FL-340NF", name: "Defrost Heater Resistance", valueText: "280 to 340 Ω", minVal: 280, maxVal: 340, unit: "Ω", conditions: "Connector CN3 unplugged", manualPage: 26 },
    { companyId: coolfixId, manualId: solarManualId, modelFamily: "SB-5KTL", name: "AC Grid Voltage Window", valueText: "195 to 264 V", minVal: 195, maxVal: 264, unit: "V", conditions: "L-N at AC isolator", manualPage: 22 },
    { companyId: coolfixId, manualId: evManualId, modelFamily: "VC-74AC", name: "Protective Earth Resistance", valueText: "0.0 to 5.0 Ω", minVal: 0, maxVal: 5, unit: "Ω", conditions: "Earth loop tester", manualPage: 19 },
  ]);

  await db.insert(safetyWarnings).values([
    { companyId: coolfixId, manualId: acManualId, productType: "split_ac", manualPage: 4, severity: "danger", text: "DANGER: Isolate mains supply, lock & tag isolator, wait 5 minutes and discharge DC bus capacitors before touching PCB or fan capacitor." },
    { companyId: coolfixId, manualId: refManualId, productType: "refrigerator", manualPage: 3, severity: "warning", text: "WARNING: R600a is a flammable refrigerant. Keep sparks and open flames away." },
    { companyId: coolfixId, manualId: solarManualId, productType: "solar_inverter", manualPage: 5, severity: "danger", text: "DANGER: Lethal DC voltage present on PV strings whenever sunlight hits panels. Isolate both AC and DC switches." },
    { companyId: coolfixId, manualId: evManualId, productType: "ev_charger", manualPage: 4, severity: "danger", text: "DANGER: Isolate upstream RCBO before opening enclosure. Do not service vehicle high-voltage battery packs." },
  ]);

  // 7. Fault Trees + Published Versions (plus 1 draft in review for second-person publish!)
  const e6Nodes: TreeNode[] = [
    {
      id: "n1_visual",
      type: "check",
      title: { en: "Spin outdoor fan blade by hand", kn: "ಔಟ್‌ಡೋರ್ ಫ್ಯಾನ್ ಬ್ಲೇಡ್ ಕೈಯಿಂದ ತಿರುಗಿಸಿ", hi: "आउटडोर फैन ब्लेड को हाथ से घुमाएं" },
      instruction: {
        en: "With power isolated, spin the outdoor fan blade gently by hand. Does it spin freely without grinding or jamming?",
        kn: "ಪವರ್ ಆಫ್ ಇರುವಾಗ ಔಟ್‌ಡೋರ್ ಫ್ಯಾನ್ ಬ್ಲೇಡ್ ಅನ್ನು ಕೈಯಿಂದ ತಿರುಗಿಸಿ. ಯಾವುದೇ ಅಡಚಣೆ ಇಲ್ಲದೆ ಸಲೀಸಾಗಿ ತಿರುಗುತ್ತದೆಯೇ?",
        hi: "पावर बंद होने पर आउटडोर फैन ब्लेड को हाथ से घुमाएं। क्या यह बिना अटके आसानी से घूमता है?",
      },
      manualRef: { manualTitle: "Kaveri Cool KC-18INV-R32 Service Manual", page: 34, excerpt: "Verify fan shaft bearing freedom before electrical testing." },
      warning: "Ensure isolator is locked OFF before putting hands near fan blades.",
      branches: { yes: "n2_cap_measure", no: "n_fix_motor" },
    },
    {
      id: "n2_cap_measure",
      type: "measure",
      title: { en: "Measure outdoor fan run capacitor", kn: "ಔಟ್‌ಡೋರ್ ಫ್ಯಾನ್ ಕೆಪಾಸಿಟರ್ ಅಳೆಯಿರಿ", hi: "आउटडोर फैन कैपेसिटर मापें" },
      instruction: {
        en: "Disconnect both leads of the outdoor fan run capacitor and measure capacitance with your multimeter in µF mode.",
        kn: "ಔಟ್‌ಡೋರ್ ಫ್ಯಾನ್ ಕೆಪಾಸಿಟರ್‌ನ ಎರಡೂ ವೈರ್ ತೆಗೆದು ಮಲ್ಟಿಮೀಟರ್‌ನಲ್ಲಿ µF ಅಳೆಯಿರಿ.",
        hi: "आउटडोर फैन कैपेसिटर के दोनों तार हटाकर मल्टीमीटर से µF मापें।",
      },
      manualRef: { manualTitle: "Kaveri Cool KC-18INV-R32 Service Manual", page: 34, excerpt: "Outdoor fan run capacitor nominal rating: 2.5 to 3.0 µF (450 V AC)." },
      expected: { min: 2.5, max: 3.0, unit: "µF", physicalMin: 0, physicalMax: 100 },
      branches: { in_range: "n3_winding", out_of_range: "n_fix_capacitor" },
    },
    {
      id: "n3_winding",
      type: "measure",
      title: { en: "Measure fan motor winding resistance", kn: "ಫ್ಯಾನ್ ಮೋಟರ್ ವೈಂಡಿಂಗ್ ರೆಸಿಸ್ಟೆನ್ಸ್ ಅಳೆಯಿರಿ", hi: "फैन मोटर वाइंडिंग रेजिस्टेंस मापें" },
      instruction: {
        en: "Disconnect the outdoor fan motor plug from the PCB and measure Main-to-Aux resistance in Ω.",
        kn: "PCB ಯಿಂದ ಫ್ಯಾನ್ ಮೋಟರ್ ಪ್ಲಗ್ ತೆಗೆದು Main-to-Aux ರೆಸಿಸ್ಟೆನ್ಸ್ (Ω) ಅಳೆಯಿರಿ.",
        hi: "PCB से फैन मोटर प्लग निकालें और Main-to-Aux रेजिस्टेंस (Ω) मापें।",
      },
      manualRef: { manualTitle: "Kaveri Cool KC-18INV-R32 Service Manual", page: 35, excerpt: "Main-to-Aux total winding resistance: 180 to 240 Ω at 25 °C." },
      expected: { min: 180, max: 240, unit: "Ω", physicalMin: 0, physicalMax: 5000 },
      branches: { in_range: "n_escalate_pcb", out_of_range: "n_fix_motor" },
    },
    {
      id: "n_fix_capacitor",
      type: "fix",
      title: { en: "Replace outdoor fan run capacitor (2.5 µF)", kn: "ಔಟ್‌ಡೋರ್ ಫ್ಯಾನ್ ಕೆಪಾಸಿಟರ್ ಬದಲಿಸಿ (2.5 µF)", hi: "आउटडोर फैन कैपेसिटर बदलें (2.5 µF)" },
      instruction: {
        en: "Replace the degraded capacitor with part KC-CAP-25UF (2.5 µF 450 V AC), log the part from van stock, restore power, and confirm E6 clears.",
        kn: "ಹಾಳಾದ ಕೆಪಾಸಿಟರ್ ತೆಗೆದು KC-CAP-25UF (2.5 µF 450 V AC) ಹಾಕಿ, ವ್ಯಾನ್ ಸ್ಟಾಕ್‌ನಿಂದ ನಮೂದಿಸಿ, ಪವರ್ ಆನ್ ಮಾಡಿ E6 ಹೋಗಿದೆಯೇ ಪರೀಕ್ಷಿಸಿ.",
        hi: "खराब कैपेसिटर को KC-CAP-25UF (2.5 µF 450 V AC) से बदलें, वैन स्टॉक में लॉग करें और E6 हटने की जांच करें।",
      },
      manualRef: { manualTitle: "Kaveri Cool KC-18INV-R32 Service Manual", page: 34, excerpt: "Replace capacitor below 2.5 µF. 82% of E6 cases resolve without replacing the PCB." },
      partNos: ["KC-CAP-25UF"],
      branches: {},
    },
    {
      id: "n_fix_motor",
      type: "fix",
      title: { en: "Replace outdoor fan motor assembly", kn: "ಔಟ್‌ಡೋರ್ ಫ್ಯಾನ್ ಮೋಟರ್ ಬದಲಿಸಿ", hi: "आउटडोर फैन मोटर बदलें" },
      instruction: {
        en: "Replace the seized or open-winding outdoor fan motor with KC-FAN-MTR-18 and verify smooth startup.",
        kn: "ಜಾಮ್ ಆದ ಅಥವಾ ವೈಂಡಿಂಗ್ ಹಾಳಾದ ಔಟ್‌ಡೋರ್ ಫ್ಯಾನ್ ಮೋಟರ್ ಅನ್ನು KC-FAN-MTR-18 ನಿಂದ ಬದಲಿಸಿ.",
        hi: "जाम या खराब वाइंडिंग वाली फैन मोटर को KC-FAN-MTR-18 से बदलें।",
      },
      manualRef: { manualTitle: "Kaveri Cool KC-18INV-R32 Service Manual", page: 35, excerpt: "Replace fan motor if shaft is seized or winding is out of 180–240 Ω." },
      partNos: ["KC-FAN-MTR-18"],
      branches: {},
    },
    {
      id: "n_escalate_pcb",
      type: "escalate",
      title: { en: "Escalate outdoor PCB relay check to senior", kn: "ಔಟ್‌ಡೋರ್ PCB ಪರಿಶೀಲನೆಗೆ ಸೀನಿಯರ್ ಕೇಳಿ", hi: "आउटडोर PCB जांच के लिए सीनियर से पूछें" },
      instruction: {
        en: "Both capacitor and motor windings are in range. Before replacing the ₹3,800 outdoor PCB, share readings with a senior technician.",
        kn: "ಕೆಪಾಸಿಟರ್ ಮತ್ತು ಮೋಟರ್ ಸರಿಯಾಗಿದೆ. ₹3,800 PCB ಬದಲಿಸುವ ಮೊದಲು ಸೀನಿಯರ್ ಟೆಕ್ನಿಷಿಯನ್ ಸಲಹೆ ಪಡೆಯಿರಿ.",
        hi: "कैपेसिटर और मोटर सही हैं। ₹3,800 का PCB बदलने से पहले सीनियर टेक्नीशियन से पुष्टि करें।",
      },
      manualRef: { manualTitle: "Kaveri Cool KC-18INV-R32 Service Manual", page: 36, excerpt: "Confirm fan relay drive voltage on PCB before PCB replacement." },
      branches: {},
    },
  ];

  const [e6TreeRes] = await db.insert(faultTrees).values({
    companyId: coolfixId,
    modelFamily: "KC-18INV",
    productType: "split_ac",
    symptomOrCode: "E6",
    title: "E6 — Outdoor fan not spinning / communication fault",
  });
  const e6TreeId = e6TreeRes.insertId;

  const [e6Ver1Res] = await db.insert(treeVersions).values({
    companyId: coolfixId,
    treeId: e6TreeId,
    version: 1,
    nodes: e6Nodes,
    authorId: seniorId,
    approverId: adminCoolfixId,
    status: "published",
    changeNote: "Initial published tree: check capacitor (2.5–3.0 µF) before condemning PCB.",
  });
  await db.update(faultTrees).set({ currentVersionId: e6Ver1Res.insertId }).where(eq(faultTrees.id, e6TreeId));

  // Draft v2 in review (authored by senior, ready for company_admin to approve — enforces second-person approval!)
  await db.insert(treeVersions).values({
    companyId: coolfixId,
    treeId: e6TreeId,
    version: 2,
    nodes: e6Nodes,
    authorId: seniorId,
    status: "in_review",
    changeNote: "Updated Kannada wording and added terminal corrosion visual check per 90-day fix insights.",
  });

  // Second tree: Frostline F4 Defrost Heater
  const f4Nodes: TreeNode[] = [
    {
      id: "f4_1",
      type: "measure",
      title: { en: "Measure defrost heater resistance", kn: "ಡಿಫ್ರಾಸ್ಟ್ ಹೀಟರ್ ರೆಸಿಸ್ಟೆನ್ಸ್ ಅಳೆಯಿರಿ", hi: "डिफ्रॉस्ट हीटर रेजिस्टेंस मापें" },
      instruction: {
        en: "Unplug CN3 on the main board and measure defrost heater resistance in Ω.",
        kn: "ಮೇನ್ ಬೋರ್ಡ್‌ನ CN3 ತೆಗೆದು ಡಿಫ್ರಾಸ್ಟ್ ಹೀಟರ್ ರೆಸಿಸ್ಟೆನ್ಸ್ (Ω) ಅಳೆಯಿರಿ.",
        hi: "मेन बोर्ड पर CN3 निकालें और डिफ्रॉस्ट हीटर रेजिस्टेंस (Ω) मापें।",
      },
      manualRef: { manualTitle: "Frostline FL-340NF Service Manual", page: 26, excerpt: "Defrost heater resistance: 280 to 340 Ω." },
      expected: { min: 280, max: 340, unit: "Ω", physicalMin: 0, physicalMax: 5000 },
      branches: { in_range: "f4_fuse", out_of_range: "f4_fix_heater" },
    },
    {
      id: "f4_fuse",
      type: "measure",
      title: { en: "Check bimetal thermal fuse continuity", kn: "ಥರ್ಮಲ್ ಫ್ಯೂಸ್ ಕಂಟಿನ್ಯುಯಿಟಿ ಪರೀಕ್ಷಿಸಿ", hi: "थर्मल फ्यूज कंटिन्यूटी जांचें" },
      instruction: {
        en: "Measure resistance across the evaporator thermal fuse leads in Ω.",
        kn: "ಇವಾಪೊರೇಟರ್ ಥರ್ಮಲ್ ಫ್ಯೂಸ್ ರೆಸಿಸ್ಟೆನ್ಸ್ (Ω) ಅಳೆಯಿರಿ.",
        hi: "इवेपोरेटर थर्मल फ्यूज के सिरों पर रेजिस्टेंस (Ω) मापें।",
      },
      manualRef: { manualTitle: "Frostline FL-340NF Service Manual", page: 27, excerpt: "Thermal fuse continuity must be 0.0 to 1.5 Ω." },
      expected: { min: 0, max: 1.5, unit: "Ω", physicalMin: 0, physicalMax: 1000 },
      branches: { in_range: "f4_fix_heater", out_of_range: "f4_fix_fuse" },
    },
    {
      id: "f4_fix_heater",
      type: "fix",
      title: { en: "Replace glass defrost heater", kn: "ಡಿಫ್ರಾಸ್ಟ್ ಹೀಟರ್ ಬದಲಿಸಿ", hi: "डिफ्रॉस्ट हीटर बदलें" },
      instruction: {
        en: "Replace open-circuit defrost heater with FL-HTR-340 and run forced defrost test.",
        kn: "FL-HTR-340 ಡಿಫ್ರಾಸ್ಟ್ ಹೀಟರ್ ಹಾಕಿ ಪರೀಕ್ಷಿಸಿ.",
        hi: "FL-HTR-340 डिफ्रॉस्ट हीटर बदलें और टेस्ट चलाएं।",
      },
      manualRef: { manualTitle: "Frostline FL-340NF Service Manual", page: 26, excerpt: "Replace heater when outside 280–340 Ω." },
      partNos: ["FL-HTR-340"],
      branches: {},
    },
    {
      id: "f4_fix_fuse",
      type: "fix",
      title: { en: "Replace 72 °C thermal fuse", kn: "72 °C ಥರ್ಮಲ್ ಫ್ಯೂಸ್ ಬದಲಿಸಿ", hi: "72 °C थर्मल फ्यूज बदलें" },
      instruction: {
        en: "Replace blown thermal fuse with FL-FUSE-72C and verify defrost cycle termination.",
        kn: "FL-FUSE-72C ಥರ್ಮಲ್ ಫ್ಯೂಸ್ ಬದಲಿಸಿ.",
        hi: "FL-FUSE-72C थर्मल फ्यूज बदलें।",
      },
      manualRef: { manualTitle: "Frostline FL-340NF Service Manual", page: 27, excerpt: "Replace thermal fuse if open circuit." },
      partNos: ["FL-FUSE-72C"],
      branches: {},
    },
  ];
  const [f4TreeRes] = await db.insert(faultTrees).values({
    companyId: coolfixId,
    modelFamily: "FL-340NF",
    productType: "refrigerator",
    symptomOrCode: "F4",
    title: "F4 — Freezer icing / defrost heater fault",
  });
  const [f4VerRes] = await db.insert(treeVersions).values({
    companyId: coolfixId,
    treeId: f4TreeRes.insertId,
    version: 1,
    nodes: f4Nodes,
    authorId: seniorId,
    approverId: adminCoolfixId,
    status: "published",
    changeNote: "Published Frostline F4 defrost diagnosis tree.",
  });
  await db.update(faultTrees).set({ currentVersionId: f4VerRes.insertId }).where(eq(faultTrees.id, f4TreeRes.insertId));

  // Third tree: SunBridge S08 Solar Grid Overvoltage
  const s08Nodes: TreeNode[] = [
    {
      id: "s08_1",
      type: "measure",
      title: { en: "Measure AC grid voltage at isolator", kn: "AC ಗ್ರಿಡ್ ವೋಲ್ಟೇಜ್ ಅಳೆಯಿರಿ", hi: "आइसोलेटर पर AC ग्रिड वोल्टेज मापें" },
      instruction: {
        en: "With PPE on, measure L-N voltage on the utility side of the AC isolator.",
        kn: "AC ಐಸೊಲೇಟರ್‌ನ ಗ್ರಿಡ್ ಬದಿಯಲ್ಲಿ L-N ವೋಲ್ಟೇಜ್ ಅಳೆಯಿರಿ.",
        hi: "AC आइसोलेटर के ग्रिड साइड पर L-N वोल्टेज मापें।",
      },
      manualRef: { manualTitle: "SunBridge SB-5KTL Manual", page: 22, excerpt: "Operating AC voltage window: 195 to 264 V AC." },
      expected: { min: 195, max: 264, unit: "V", physicalMin: 0, physicalMax: 500 },
      branches: { in_range: "s08_fix", out_of_range: "s08_esc" },
    },
    {
      id: "s08_fix",
      type: "fix",
      title: { en: "Tighten AC neutral lug & reset inverter", kn: "AC ನ್ಯೂಟ್ರಲ್ ಲಗ್ ಟೈಟ್ ಮಾಡಿ ರಿಸೆಟ್ ಮಾಡಿ", hi: "AC न्यूट्रल लग कसें और इन्वर्टर रीसेट करें" },
      instruction: {
        en: "Torque neutral terminal lug to manual spec and restart inverter.",
        kn: "ನ್ಯೂಟ್ರಲ್ ಟರ್ಮಿನಲ್ ಬಿಗಿಗೊಳಿಸಿ ಇನ್ವರ್ಟರ್ ಮರುಪ್ರಾರಂಭಿಸಿ.",
        hi: "न्यूट्रल टर्मिनल कसें और इन्वर्टर चालू करें।",
      },
      manualRef: { manualTitle: "SunBridge SB-5KTL Manual", page: 23, excerpt: "Loose neutral causes voltage rise under export." },
      branches: {},
    },
    {
      id: "s08_esc",
      type: "escalate",
      title: { en: "Log utility grid overvoltage with senior", kn: "ಗ್ರಿಡ್ ಓವರ್‌ವೋಲ್ಟೇಜ್ ಸೀನಿಯರ್‌ಗೆ ತಿಳಿಸಿ", hi: "ग्रिड ओवरवोल्टेज सीनियर को रिपोर्ट करें" },
      instruction: {
        en: "Grid voltage exceeds 264 V AC. Do not alter inverter safety limits; escalate to senior for DISCOM voltage log.",
        kn: "ಗ್ರಿಡ್ ವೋಲ್ಟೇಜ್ 264 V ಗಿಂತ ಹೆಚ್ಚಿದೆ. ಸೇಫ್ಟಿ ಲಿಮಿಟ್ ಬದಲಿಸಬೇಡಿ; ಸೀನಿಯರ್‌ಗೆ ತಿಳಿಸಿ.",
        hi: "ग्रिड वोल्टेज 264 V से अधिक है। सेफ्टी लिमिट न बदलें; सीनियर को सूचित करें।",
      },
      manualRef: { manualTitle: "SunBridge SB-5KTL Manual", page: 22, excerpt: "Never bypass grid overvoltage trip." },
      branches: {},
    },
  ];
  const [s08TreeRes] = await db.insert(faultTrees).values({
    companyId: coolfixId,
    modelFamily: "SB-5KTL",
    productType: "solar_inverter",
    symptomOrCode: "S08",
    title: "S08 — AC grid overvoltage trip",
  });
  const [s08VerRes] = await db.insert(treeVersions).values({
    companyId: coolfixId,
    treeId: s08TreeRes.insertId,
    version: 1,
    nodes: s08Nodes,
    authorId: seniorId,
    approverId: adminCoolfixId,
    status: "published",
    changeNote: "Published SunBridge S08 tree.",
  });
  await db.update(faultTrees).set({ currentVersionId: s08VerRes.insertId }).where(eq(faultTrees.id, s08TreeRes.insertId));

  // Fourth tree: Volta EV-04 (Restricted by ev_high_voltage cert!)
  const ev04Nodes: TreeNode[] = [
    {
      id: "ev04_1",
      type: "measure",
      title: { en: "Measure protective earth (PE) resistance", kn: "PE ಅರ್ಥಿಂಗ್ ರೆಸಿಸ್ಟೆನ್ಸ್ ಅಳೆಯಿರಿ", hi: "PE अर्थिंग रेजिस्टेंस मापें" },
      instruction: {
        en: "Measure protective earth loop resistance at the charger input terminal block in Ω.",
        kn: "ಚಾರ್ಜರ್ ಇನ್‌ಪುಟ್ ಟರ್ಮಿನಲ್‌ನಲ್ಲಿ ಅರ್ಥ್ ಲೂಪ್ ರೆಸಿಸ್ಟೆನ್ಸ್ (Ω) ಅಳೆಯಿರಿ.",
        hi: "चार्जर इनपुट टर्मिनल पर अर्थ लूप रेजिस्टेंस (Ω) मापें।",
      },
      manualRef: { manualTitle: "Volta VC-74AC Service Manual", page: 19, excerpt: "PE resistance must be <= 5.0 Ω." },
      requiredCertification: "ev_high_voltage",
      expected: { min: 0, max: 5, unit: "Ω", physicalMin: 0, physicalMax: 200 },
      branches: { in_range: "ev04_fix", out_of_range: "ev04_esc" },
    },
    {
      id: "ev04_fix",
      type: "fix",
      title: { en: "Replace Control Pilot interface relay", kn: "ಕಂಟ್ರೋಲ್ ಪೈಲಟ್ ರಿಲೇ ಬದಲಿಸಿ", hi: "कंट्रोल पायलट रिले बदलें" },
      instruction: {
        en: "Replace Volta CP interface board VC-CP-MOD and test charging handshake.",
        kn: "VC-CP-MOD ಬದಲಿಸಿ ಚಾರ್ಜಿಂಗ್ ಪರೀಕ್ಷಿಸಿ.",
        hi: "VC-CP-MOD बदलें और चार्जिंग जांचें।",
      },
      manualRef: { manualTitle: "Volta VC-74AC Service Manual", page: 20, excerpt: "CP idle voltage must sit between 11.4 and 12.6 V DC." },
      partNos: ["VC-CP-MOD"],
      branches: {},
    },
    {
      id: "ev04_esc",
      type: "escalate",
      title: { en: "Escalate earthing remediation", kn: "ಅರ್ಥಿಂಗ್ ದುರಸ್ತಿಗೆ ಸೀನಿಯರ್ ಕೇಳಿ", hi: "अर्थिंग सुधार के लिए सीनियर से पूछें" },
      instruction: {
        en: "Earth resistance exceeds 5.0 Ω. Do not bypass PE monitoring; escalate to licensed site electrician.",
        kn: "ಅರ್ಥಿಂಗ್ 5.0 Ω ಗಿಂತ ಹೆಚ್ಚಿದೆ. PE ಬೈಪಾಸ್ ಮಾಡಬೇಡಿ.",
        hi: "अर्थिंग 5.0 Ω से अधिक है। PE बाईपास न करें।",
      },
      manualRef: { manualTitle: "Volta VC-74AC Service Manual", page: 19, excerpt: "Earth fault prevents safe EV charging." },
      branches: {},
    },
  ];
  const [ev04TreeRes] = await db.insert(faultTrees).values({
    companyId: coolfixId,
    modelFamily: "VC-74AC",
    productType: "ev_charger",
    symptomOrCode: "EV04",
    title: "EV04 — Earth resistance / Control Pilot fault",
  });
  const [ev04VerRes] = await db.insert(treeVersions).values({
    companyId: coolfixId,
    treeId: ev04TreeRes.insertId,
    version: 1,
    nodes: ev04Nodes,
    authorId: seniorId,
    approverId: adminCoolfixId,
    status: "published",
    changeNote: "Published Volta EV04 tree with EV certification gate.",
  });
  await db.update(faultTrees).set({ currentVersionId: ev04VerRes.insertId }).where(eq(faultTrees.id, ev04TreeRes.insertId));

  // 8. Parts Catalogue & Van Stock
  const partDefs = [
    { partNo: "KC-CAP-25UF", name: "Outdoor Fan Run Capacitor 2.5 µF 450V", category: "Capacitor", compatibleFamilies: ["KC-18INV", "KC-24INV"], priceInr: 240 },
    { partNo: "KC-FAN-MTR-18", name: "Outdoor Fan Motor Assembly 35W", category: "Motor", compatibleFamilies: ["KC-18INV"], priceInr: 1850 },
    { partNo: "KC-PCB-OUT-18", name: "Inverter Outdoor Main PCB", category: "PCB", compatibleFamilies: ["KC-18INV"], priceInr: 3800 },
    { partNo: "KC-THM-10K", name: "Indoor Coil Thermistor 10 kΩ", category: "Sensor", compatibleFamilies: ["KC-18INV", "KC-24INV"], priceInr: 180 },
    { partNo: "FL-HTR-340", name: "Glass Defrost Heater 230V", category: "Heater", compatibleFamilies: ["FL-340NF"], priceInr: 620 },
    { partNo: "FL-FUSE-72C", name: "Bimetal Thermal Fuse 72 °C", category: "Safety", compatibleFamilies: ["FL-340NF", "FL-260NF"], priceInr: 190 },
    { partNo: "AP-PUMP-24V", name: "RO Booster Pump 24V DC 80GPD", category: "Pump", compatibleFamilies: ["AP-RO12"], priceInr: 1150 },
    { partNo: "SB-SPD-DC", name: "DC Surge Protection Module Type II", category: "Solar", compatibleFamilies: ["SB-5KTL"], priceInr: 1450 },
    { partNo: "VC-CP-MOD", name: "EV Control Pilot Interface Module", category: "EV", compatibleFamilies: ["VC-74AC"], priceInr: 2200 },
  ];

  const partIdMap: Record<string, number> = {};
  for (const p of partDefs) {
    const [r] = await db.insert(parts).values({ companyId: coolfixId, ...p });
    partIdMap[p.partNo] = r.insertId;
  }

  // Stock Ravi's van (vanIds[1]) and Salma's van (vanIds[2])
  for (const vid of [vanIds[0], vanIds[1], vanIds[2], vanIds[3]]) {
    for (const p of partDefs) {
      await db.insert(vanStock).values({
        companyId: coolfixId,
        vanId: vid,
        partId: partIdMap[p.partNo],
        quantity: p.partNo === "KC-FAN-MTR-18" && vid === vanIds[1] ? 1 : 6,
        reorderLevel: 2,
      });
    }
  }

  // 9. Customers & Active Today Jobs + Historical Jobs
  const customerDefs = [
    { name: "Srinivas Murthy", phone: "+91 98450 11223", address: "#42, 4th Cross, Vijayanagar 2nd Stage, Mysuru", area: "Vijayanagar" },
    { name: "Lakshmi Narayanan", phone: "+91 98451 22334", address: "#18, Temple Road, Gokulam, Mysuru", area: "Gokulam" },
    { name: "Anand Deshmukh", phone: "+91 98452 33445", address: "#105, Contour Road, Kuvempunagar, Mysuru", area: "Kuvempunagar" },
    { name: "Meenakshi Hegde", phone: "+91 98453 44556", address: "#7, Kalidasa Road, Jayalakshmipuram, Mysuru", area: "Jayalakshmipuram" },
    { name: "Prashanth Bhat", phone: "+91 98454 55667", address: "#214, Hebbal Ring Road, Mysuru", area: "Hebbal" },
  ];
  const custIds: number[] = [];
  for (const c of customerDefs) {
    const [r] = await db.insert(customers).values({
      companyId: coolfixId,
      name: c.name,
      phoneEnc: encryptPii(c.phone),
      addressEnc: encryptPii(c.address),
      area: c.area,
    });
    custIds.push(r.insertId);
  }

  const now = new Date();
  const hoursFromNow = (h: number) => new Date(now.getTime() + h * 3600 * 1000);
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400 * 1000);

  // Today's active job for Ravi (the flagship terrace E6 scenario!)
  const [raviJob1] = await db.insert(jobs).values({
    companyId: coolfixId,
    customerId: custIds[0],
    productType: "split_ac",
    modelId: modelIds["KC-18INV-R32"],
    serial: "SN-2025-KC8841",
    complaintText: "Indoor unit ON aagutte, outdoor fan thirugtilla, E6 bartide",
    complaintLanguage: "kn",
    errorCode: "E6",
    technicianId: raviId,
    scheduledAt: hoursFromNow(0),
    status: "on_site",
    activeTreeId: e6TreeId,
    activeTreeVersionId: e6Ver1Res.insertId,
    timeOnSiteMin: 14,
    chargesNote: "AMC visit — parts charged per tariff",
  });

  // Second job for Ravi today (unidentified model ready for PlateCamera)
  await db.insert(jobs).values({
    companyId: coolfixId,
    customerId: custIds[1],
    productType: "refrigerator",
    complaintText: "Freezer full of ice, lower compartment warm, F4 flashing",
    complaintLanguage: "en",
    errorCode: "F4",
    technicianId: raviId,
    scheduledAt: hoursFromNow(2),
    status: "assigned",
    timeOnSiteMin: 0,
  });

  // Third job for Ravi today (EV Charger — tests certification restriction since Ravi does NOT have ev_high_voltage!)
  await db.insert(jobs).values({
    companyId: coolfixId,
    customerId: custIds[2],
    productType: "ev_charger",
    modelId: modelIds["VC-74AC-HOME"],
    serial: "SN-2026-VC1102",
    complaintText: "Home EV charger showing EV04 red ring, car not charging",
    complaintLanguage: "en",
    errorCode: "EV04",
    technicianId: raviId,
    scheduledAt: hoursFromNow(4),
    status: "assigned",
    activeTreeId: ev04TreeRes.insertId,
    activeTreeVersionId: ev04VerRes.insertId,
    timeOnSiteMin: 0,
  });

  // Today's job for Salma (Hindi, Solar inverter S08)
  const [salmaJob1] = await db.insert(jobs).values({
    companyId: coolfixId,
    customerId: custIds[3],
    productType: "solar_inverter",
    modelId: modelIds["SB-5KTL-ON"],
    serial: "SN-2025-SB5019",
    complaintText: "Dopahar mein inverter trip ho raha hai, screen par S08 aa raha hai",
    complaintLanguage: "hi",
    errorCode: "S08",
    technicianId: salmaId,
    scheduledAt: hoursFromNow(1),
    status: "diagnosing",
    safetyGateCompletedAt: hoursFromNow(-0.2),
    activeTreeId: s08TreeRes.insertId,
    activeTreeVersionId: s08VerRes.insertId,
    timeOnSiteMin: 22,
  });

  // An open "Ask a senior" help request so the Help Queue is immediately rich
  await db.insert(helpRequests).values({
    companyId: coolfixId,
    jobId: salmaJob1.insertId,
    askedById: salmaId,
    urgent: false,
    question: "Measured 268 V AC at utility isolator L-N at 1:45 PM. Customer asks if we can raise inverter upper limit.",
    context: { modelNo: "SB-5KTL-ON", errorCode: "S08", lastReading: "268 V AC (manual max 264 V AC, p. 22)" },
    status: "open",
  });

  // Historical closed jobs over 90 days (showing ~79% first-time fix rate)
  const outcomes: Array<"fixed_first_time" | "fixed_after_revisit" | "not_fixed" | "replaced_unit"> = [
    "fixed_first_time",
    "fixed_first_time",
    "fixed_first_time",
    "fixed_first_time",
    "fixed_after_revisit",
  ];
  for (let i = 0; i < 40; i++) {
    const dayOffset = Math.floor((i * 88) / 40) + 1;
    const outcome = outcomes[i % outcomes.length];
    const isAc = i % 2 === 0;
    const [hj] = await db.insert(jobs).values({
      companyId: coolfixId,
      customerId: custIds[i % custIds.length],
      productType: isAc ? "split_ac" : "refrigerator",
      modelId: isAc ? modelIds["KC-18INV-R32"] : modelIds["FL-340NF-INV"],
      serial: `SN-2025-${isAc ? "KC" : "FL"}${1000 + i}`,
      complaintText: isAc ? "Outdoor fan stopped with E6 error" : "Cooling poor, F4 defrost code",
      complaintLanguage: i % 3 === 0 ? "kn" : i % 3 === 1 ? "hi" : "en",
      errorCode: isAc ? "E6" : "F4",
      technicianId: i % 2 === 0 ? raviId : salmaId,
      scheduledAt: daysAgo(dayOffset),
      status: "done",
      outcome,
      safetyGateCompletedAt: daysAgo(dayOffset),
      activeTreeId: isAc ? e6TreeId : f4TreeRes.insertId,
      activeTreeVersionId: isAc ? e6Ver1Res.insertId : f4VerRes.insertId,
      timeOnSiteMin: 32 + (i % 25),
      chargesNote: isAc ? "Service ₹450 + Capacitor ₹240" : "Service ₹450 + Heater ₹620",
      closedAt: daysAgo(dayOffset),
    });

    if (i < 6) {
      await db.insert(stepsTaken).values({
        companyId: coolfixId,
        jobId: hj.insertId,
        treeVersionId: isAc ? e6Ver1Res.insertId : f4VerRes.insertId,
        nodeId: isAc ? "n2_cap_measure" : "f4_1",
        nodeType: "measure",
        instruction: isAc ? "Measure outdoor fan run capacitor" : "Measure defrost heater resistance",
        readingValue: isAc ? 1.8 : 0,
        unit: isAc ? "µF" : "Ω",
        expectedRange: isAc ? "2.5 to 3.0 µF" : "280 to 340 Ω",
        manualPage: isAc ? 34 : 26,
        inRange: false,
      });
      await db.insert(partsUsed).values({
        companyId: coolfixId,
        jobId: hj.insertId,
        partId: isAc ? partIdMap["KC-CAP-25UF"] : partIdMap["FL-HTR-340"],
        vanId: vanIds[1],
        quantity: 1,
        serial: `PT-2026-${9000 + i}`,
      });
    }
  }

  // SunSure Solar Care job (to verify isolation)
  const [ssCust] = await db.insert(customers).values({
    companyId: sunsureId,
    name: "Raghavendra Solar Rooftop",
    phoneEnc: encryptPii("+91 99001 88776"),
    addressEnc: encryptPii("Whitefield Main Road, Bengaluru"),
    area: "Whitefield",
  });
  await db.insert(jobs).values({
    companyId: sunsureId,
    customerId: ssCust.insertId,
    productType: "solar_inverter",
    complaintText: "Inverter showing S14 low DC insulation after rain",
    complaintLanguage: "en",
    errorCode: "S14",
    technicianId: sunsureAdminId,
    scheduledAt: hoursFromNow(1),
    status: "assigned",
  });

  // 10. Fix Stats & Tree Suggestions (Learning from closed jobs)
  await db.insert(fixStats).values([
    {
      companyId: coolfixId,
      modelFamily: "KC-18INV",
      symptomOrCode: "E6",
      fixNodeId: "n_fix_capacitor",
      fixLabel: "Replace outdoor fan run capacitor (2.5 µF) — p. 34",
      attempts: 112,
      resolved: 92,
      revisits: 4,
    },
    {
      companyId: coolfixId,
      modelFamily: "KC-18INV",
      symptomOrCode: "E6",
      fixNodeId: "n_fix_motor",
      fixLabel: "Replace outdoor fan motor assembly — p. 35",
      attempts: 28,
      resolved: 23,
      revisits: 3,
    },
    {
      companyId: coolfixId,
      modelFamily: "KC-18INV",
      symptomOrCode: "E6",
      fixNodeId: "n_escalate_pcb",
      fixLabel: "Outdoor PCB replacement (historically over-replaced)",
      attempts: 34,
      resolved: 20,
      revisits: 14,
    },
    {
      companyId: coolfixId,
      modelFamily: "FL-340NF",
      symptomOrCode: "F4",
      fixNodeId: "f4_fix_heater",
      fixLabel: "Replace glass defrost heater (FL-HTR-340) — p. 26",
      attempts: 64,
      resolved: 54,
      revisits: 5,
    },
    {
      companyId: coolfixId,
      modelFamily: "SB-5KTL",
      symptomOrCode: "S08",
      fixNodeId: "s08_fix",
      fixLabel: "Torque loose AC neutral lug — p. 23",
      attempts: 41,
      resolved: 34,
      revisits: 2,
    },
  ]);

  await db.insert(treeSuggestions).values([
    {
      companyId: coolfixId,
      treeId: e6TreeId,
      nodeId: "n2_cap_measure",
      reason: "Revisits after replacing the outdoor PCB on E6 are 41%; checking and replacing the 2.5 µF capacitor first fixed 82% of cases on the first visit.",
      evidence: "112 closed KC-18INV E6 jobs over 90 days · avg saving ₹3,560 per call",
      status: "open",
    },
    {
      companyId: coolfixId,
      treeId: f4TreeRes.insertId,
      nodeId: "f4_fuse",
      reason: "When defrost heater measures in range (280–340 Ω), 78% of remaining F4 calls had an open 72 °C bimetal thermal fuse.",
      evidence: "64 closed FL-340NF F4 jobs over 90 days",
      status: "open",
    },
  ]);

  await db.insert(auditLog).values({
    companyId: coolfixId,
    userId: adminCoolfixId,
    action: "seed.completed",
    entityType: "company",
    entityId: String(coolfixId),
    meta: { note: "Deterministic demo seed initialized for CoolFix Services & SunSure Solar Care" },
  });

  console.log("[Seed] Completed successfully. Ravi flagship job ID:", raviJob1.insertId);
  return { seeded: true, coolfixId, sunsureId, raviJobId: raviJob1.insertId };
}

// Allow running directly via `tsx server/seed.ts`
const isDirectRun = process.argv[1]?.endsWith("seed.ts");
if (isDirectRun) {
  runSeed(process.argv.includes("--reset"))
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("[Seed] Error:", err);
      process.exit(1);
    });
}
