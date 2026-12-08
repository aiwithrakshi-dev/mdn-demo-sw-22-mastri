/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import fs from "fs";
import path from "path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import JSZip from "jszip";
import { CREDIT } from "../shared/credits";

export interface JobReportPayload {
  jobId: number;
  companyName: string;
  companyCity: string;
  customerName: string;
  customerArea: string;
  modelNo: string;
  brandName: string;
  serial: string;
  productType: string;
  complaintText: string;
  errorCode?: string | null;
  technicianName: string;
  timeOnSiteMin: number;
  chargesNote?: string | null;
  outcome?: string | null;
  steps: Array<{
    instruction: string;
    answer?: string | null;
    readingValue?: number | null;
    unit?: string | null;
    expectedRange?: string | null;
    manualPage?: number | null;
    inRange?: boolean | null;
  }>;
  parts: Array<{ partNo: string; name: string; quantity: number; serial?: string | null; priceInr: number }>;
  signedBy?: string | null;
  closedAt?: string;
}

export async function generateJobReportPdf(payload: JobReportPayload): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Mestri Job Report #${payload.jobId}`);
  doc.setAuthor(CREDIT.name);
  doc.setSubject(CREDIT.line);

  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await doc.embedFont(StandardFonts.Helvetica);

  let page = doc.addPage([595, 842]);
  const { width, height } = page.getSize();
  let y = height - 48;

  const drawText = (text: string, x: number, size: number, bold = false, color = rgb(0.05, 0.05, 0.06)) => {
    const safe = text.replace(/[^\x20-\x7E]/g, " ");
    page.drawText(safe.slice(0, 95), { x, y, size, font: bold ? fontBold : fontReg, color });
  };

  // Top hi-vis header bar
  page.drawRectangle({ x: 0, y: height - 76, width, height: 76, color: rgb(0.05, 0.055, 0.06) });
  page.drawRectangle({ x: 0, y: height - 82, width, height: 6, color: rgb(1, 0.76, 0.1) });

  y = height - 38;
  drawText(`MESTRI FIELD SERVICE REPORT  #${payload.jobId}`, 40, 18, true, rgb(1, 0.76, 0.1));
  y -= 20;
  drawText(`${payload.companyName} · ${payload.companyCity}`, 40, 11, false, rgb(0.95, 0.95, 0.93));

  y = height - 110;
  drawText("EQUIPMENT & CUSTOMER", 40, 11, true, rgb(0.3, 0.31, 0.33));
  y -= 18;
  drawText(`Customer: ${payload.customerName} (${payload.customerArea})`, 40, 11, true);
  drawText(`Technician: ${payload.technicianName}`, 320, 11, true);
  y -= 16;
  drawText(`Model: ${payload.brandName} ${payload.modelNo}`, 40, 11);
  drawText(`Serial: ${payload.serial || "Verified on site"}`, 320, 11);
  y -= 16;
  drawText(`Complaint: ${payload.complaintText}`, 40, 10);
  y -= 15;
  drawText(`Error Code: ${payload.errorCode || "None"}  |  Time on site: ${payload.timeOnSiteMin} min  |  Outcome: ${payload.outcome || "Completed"}`, 40, 10);

  y -= 24;
  page.drawLine({ start: { x: 40, y: y + 10 }, end: { x: width - 40, y: y + 10 }, thickness: 1, color: rgb(0.8, 0.8, 0.78) });
  drawText("DIAGNOSTIC STEPS & MANUAL READINGS", 40, 11, true, rgb(0.3, 0.31, 0.33));
  y -= 18;

  for (const [idx, s] of payload.steps.slice(0, 14).entries()) {
    if (y < 140) {
      page = doc.addPage([595, 842]);
      y = height - 56;
    }
    const status = s.inRange === false ? "[OUT OF RANGE]" : s.inRange === true ? "[IN RANGE]" : "[DONE]";
    const reading = s.readingValue != null ? `Reading ${s.readingValue} ${s.unit || ""} (range ${s.expectedRange || "-"}, p. ${s.manualPage || "-"})` : (s.answer || "Completed");
    drawText(`${idx + 1}. ${s.instruction}`, 40, 10, true);
    y -= 13;
    drawText(`   ${status} ${reading}`, 44, 9, false, s.inRange === false ? rgb(0.76, 0.25, 0.05) : rgb(0.09, 0.47, 0.29));
    y -= 16;
  }

  y -= 10;
  page.drawLine({ start: { x: 40, y: y + 8 }, end: { x: width - 40, y: y + 8 }, thickness: 1, color: rgb(0.8, 0.8, 0.78) });
  drawText("PARTS USED FROM VAN STOCK", 40, 11, true, rgb(0.3, 0.31, 0.33));
  y -= 18;

  if (payload.parts.length === 0) {
    drawText("No replacement parts consumed on this visit.", 40, 10);
    y -= 16;
  } else {
    for (const p of payload.parts) {
      drawText(`- ${p.partNo} · ${p.name} (Qty ${p.quantity}) · Serial: ${p.serial || "N/A"} · INR ${p.priceInr}`, 40, 10);
      y -= 15;
    }
  }

  y -= 12;
  drawText(`Company Charges Note (collected outside Mestri): ${payload.chargesNote || "Standard AMC / warranty visit"}`, 40, 10, true);
  y -= 24;
  drawText(`Customer Sign-off: ${payload.signedBy || payload.customerName}   Date: ${payload.closedAt || new Date().toISOString().slice(0, 10)}`, 40, 10);

  // Footer with mydesignnexus small credit
  const pages = doc.getPages();
  for (const p of pages) {
    p.drawLine({ start: { x: 40, y: 42 }, end: { x: width - 40, y: 42 }, thickness: 0.7, color: rgb(0.8, 0.8, 0.78) });
    p.drawText(`${CREDIT.shortLine}  |  Fictional Demo Report`, {
      x: 40,
      y: 26,
      size: 8.5,
      font: fontReg,
      color: rgb(0.3, 0.31, 0.33),
    });
  }

  return doc.save();
}

export async function generateWarrantyPackZip(payload: JobReportPayload): Promise<Buffer> {
  const zip = new JSZip();
  const pdfBytes = await generateJobReportPdf(payload);

  zip.file(`job-${payload.jobId}-report.pdf`, pdfBytes);
  zip.file(
    `warranty-claim-${payload.jobId}.json`,
    JSON.stringify(
      {
        claimId: `WCL-${payload.jobId}-${Date.now()}`,
        adapter: "simulated_brand_warranty_portal",
        company: payload.companyName,
        brand: payload.brandName,
        modelNo: payload.modelNo,
        serial: payload.serial,
        errorCode: payload.errorCode,
        outcome: payload.outcome,
        stepsCount: payload.steps.length,
        partsReplaced: payload.parts,
        note: "Submitted via simulated brand warranty adapter. Downloadable claim pack ready for brand portal.",
      },
      null,
      2
    )
  );
  zip.file(
    "CREDITS.txt",
    `${CREDIT.line}\n${CREDIT.contact.label}: ${CREDIT.contact.whatsapp}\nGenerated by Mestri Field Technician Copilot.\n`
  );

  return zip.generateAsync({ type: "nodebuffer" });
}

export async function ensureDemoManualPdfs(manualsDir: string): Promise<void> {
  if (!fs.existsSync(manualsDir)) {
    fs.mkdirSync(manualsDir, { recursive: true });
  }

  const specs = [
    {
      filename: "kaveri-cool-kc18inv-manual.pdf",
      title: "Kaveri Cool KC-18INV-R32 Inverter Split AC Service Manual",
      brand: "Kaveri Cool",
      family: "KC-18INV",
      codes: [
        ["E1", "Indoor ambient temperature thermistor open/short (10 kOhm @ 25C)", "14"],
        ["E6", "Outdoor fan motor fault / communication failure — inspect capacitor first", "34"],
        ["E9", "Compressor IPM over-current protection", "42"],
      ],
      specs: [
        ["Outdoor Fan Run Capacitor", "2.5 to 3.0 uF", "34"],
        ["Outdoor Fan Motor Winding (Main-Aux)", "180 to 240 Ohm", "35"],
        ["DC Bus Voltage (Outdoor PCB)", "305 to 335 V DC", "36"],
        ["Indoor Coil Thermistor @ 25C", "9.5 to 10.5 kOhm", "14"],
      ],
      warning: "DANGER: Isolate mains supply, lock & tag isolator, wait 5 minutes, and discharge DC bus capacitors before touching PCB or fan capacitor.",
    },
    {
      filename: "frostline-fl340-manual.pdf",
      title: "Frostline FL-340NF Inverter Frost-Free Refrigerator Service Manual",
      brand: "Frostline",
      family: "FL-340NF",
      codes: [
        ["F2", "Freezer evaporator sensor out of range", "18"],
        ["F4", "Defrost heater open circuit or bimetal thermal fuse blown", "26"],
      ],
      specs: [
        ["Defrost Heater Resistance", "280 to 340 Ohm", "26"],
        ["Thermal Fuse Continuity", "0.0 to 1.5 Ohm", "27"],
      ],
      warning: "WARNING: Unplug refrigerator before testing defrost heater. R600a is flammable — no open flames or sparks.",
    },
    {
      filename: "sunbridge-sb5k-manual.pdf",
      title: "SunBridge SB-5KTL On-Grid Solar Inverter Service Manual",
      brand: "SunBridge",
      family: "SB-5KTL",
      codes: [
        ["S08", "AC Grid overvoltage (> 264 V AC)", "22"],
        ["S14", "PV DC Insulation resistance low (< 1.0 MOhm)", "29"],
      ],
      specs: [
        ["AC Grid Voltage Window", "195 to 264 V AC", "22"],
        ["PV String Open-Circuit Voltage", "180 to 550 V DC", "29"],
      ],
      warning: "DANGER: Isolate BOTH AC grid breaker and DC PV isolator. Wait 10 minutes and verify 0 V on both AC and DC terminals before opening cover.",
    },
    {
      filename: "volta-vc74-manual.pdf",
      title: "Volta VC-74AC 7.4 kW Home EV Charger Service Manual",
      brand: "Volta",
      family: "VC-74AC",
      codes: [
        ["EV04", "Control Pilot (CP) signal fault or PE earth resistance high", "19"],
        ["EV11", "RCD Type-A / DC 6mA leakage trip", "24"],
      ],
      specs: [
        ["Earth Loop Resistance (PE)", "0.0 to 5.0 Ohm", "19"],
        ["Control Pilot Idle Voltage", "11.4 to 12.6 V DC", "20"],
      ],
      warning: "DANGER: Isolate upstream RCBO and verify zero voltage. Work inside vehicle HV battery or drive systems is outside Mestri guidance without EV HV certification.",
    },
  ];

  for (const m of specs) {
    const outPath = path.join(manualsDir, m.filename);
    if (fs.existsSync(outPath)) continue;

    const doc = await PDFDocument.create();
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const reg = await doc.embedFont(StandardFonts.Helvetica);

    const page = doc.addPage([595, 842]);
    let y = 790;
    page.drawText(m.title, { x: 40, y, size: 15, font: bold });
    y -= 24;
    page.drawText(`Brand: ${m.brand}  |  Model Family: ${m.family}  |  Fictional Demo Manual`, { x: 40, y, size: 10, font: reg });
    y -= 28;
    page.drawText(m.warning, { x: 40, y, size: 9.5, font: bold, color: rgb(0.7, 0.14, 0.09), maxWidth: 515 });
    y -= 42;
    page.drawText("ERROR CODE TABLE", { x: 40, y, size: 11, font: bold });
    y -= 18;
    for (const [code, meaning, pg] of m.codes) {
      page.drawText(`${code} — ${meaning} (p. ${pg})`, { x: 44, y, size: 10, font: reg });
      y -= 16;
    }
    y -= 16;
    page.drawText("SPECIFICATION TABLE", { x: 40, y, size: 11, font: bold });
    y -= 18;
    for (const [name, val, pg] of m.specs) {
      page.drawText(`${name}: ${val} (p. ${pg})`, { x: 44, y, size: 10, font: reg });
      y -= 16;
    }
    page.drawText(`Fictional demo manual · ${CREDIT.shortLine}`, { x: 40, y: 30, size: 8.5, font: reg });
    const bytes = await doc.save();
    fs.writeFileSync(outPath, bytes);
  }
}
