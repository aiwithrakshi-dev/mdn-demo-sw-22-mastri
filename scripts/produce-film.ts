/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { getDb } from "../server/db";
import { videos } from "../drizzle/schema";
import { CREDIT } from "../shared/credits";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "client/public/film-assets");
const CLIPS_DIR = path.join(OUT_DIR, "clips");
const FRAMES_DIR = path.join(ROOT, "film/frames");
const AUDIO_DIR = path.join(ROOT, "film/audio");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(CLIPS_DIR, { recursive: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });

interface ChapterSpec {
  num: string;
  slug: string;
  label: string;
  startSec: number;
  durationSec: number;
  theme: "light" | "dark";
  kicker: string;
  headline: string;
  subline: string;
  cardHtml: string;
}

// Total master timeline = 120.0s (aligned to vo_part1 40.32s + 0.6s + vo_part2 39.44s + 0.6s + vo_part3 37.24s + 1.8s)
const CHAPTERS: ChapterSpec[] = [
  {
    num: "01",
    slug: "01-intro",
    label: "Intro",
    startSec: 0,
    durationSec: 13.5,
    theme: "light",
    kicker: "FIELD TECHNICIAN COPILOT · AC · APPLIANCES · SOLAR · EV",
    headline: "Every technician, at senior level.",
    subline: "Offline-first diagnosis built for bright rooftops, dusty plant rooms, and zero-signal basements.",
    cardHtml: `
      <div class="plate">
        <div class="plate-row"><span>APP</span><strong>Mestri (ಮೇಸ್ತ್ರಿ)</strong></div>
        <div class="plate-row"><span>MODE</span><strong>100% Offline IndexedDB PWA</strong></div>
        <div class="plate-row"><span>LANGUAGES</span><strong>English · ಕನ್ನಡ · हिन्दी</strong></div>
        <div class="plate-row"><span>SAFETY</span><strong>Non-skippable Gates + Stop Escalation</strong></div>
      </div>`,
  },
  {
    num: "02",
    slug: "02-identify",
    label: "Point & Identify",
    startSec: 13.5,
    durationSec: 13.5,
    theme: "light",
    kicker: "CHAPTER 02 · RATING PLATE OCR & OFFLINE MANUALS",
    headline: "Point at the plate, know the model.",
    subline: "Scan or type the model code to pull the exact service manual and fault tree stored on the phone.",
    cardHtml: `
      <div class="plate">
        <div class="plate-title">KAVERI COOL · SPLIT INVERTER AC</div>
        <div class="mono-big">KC-18INV-R32</div>
        <div class="plate-row"><span>CAPACITY</span><strong>1.5 Ton · R32</strong></div>
        <div class="plate-row"><span>FAN CAP</span><strong>2.5 – 3.0 µF · 440 V AC</strong></div>
        <div class="badge-ok">Manual Cached Offline · 94 Pages</div>
      </div>`,
  },
  {
    num: "03",
    slug: "03-fault",
    label: "Safety Gate",
    startSec: 27.0,
    durationSec: 13.9,
    theme: "light",
    kicker: "CHAPTER 03 · NON-SKIPPABLE SAFETY GATE",
    headline: "Safety checks you can never skip.",
    subline: "Isolator off, verify 0 V AC, and discharge the capacitor before any diagnostic step unlocks.",
    cardHtml: `
      <div class="safety-box">
        <div class="hazard-bar"></div>
        <div class="safety-title">MANDATORY SAFETY GATE · SPLIT AC</div>
        <div class="check-item">✓ Switch off main isolator and lock out</div>
        <div class="check-item">✓ Verify 0 V AC across L–N and L–E</div>
        <div class="check-item">✓ Discharge capacitor via 20 kΩ resistor</div>
        <div class="safety-foot">Server-verified before diagnosis unlocks</div>
      </div>`,
  },
  {
    num: "04",
    slug: "04-diagnose",
    label: "Guided Diagnosis",
    startSec: 40.9,
    durationSec: 14.0,
    theme: "light",
    kicker: "CHAPTER 04 · MULTIMETER RANGE CHECKER",
    headline: "Step by step, like a senior beside you.",
    subline: "Enter a real multimeter reading and Mestri checks it straight against the manufacturer range.",
    cardHtml: `
      <div class="meter-box">
        <div class="meter-label">OUTDOOR FAN CAPACITOR · MANUAL PAGE 34</div>
        <div class="meter-val">0.85 µF</div>
        <div class="range-bar">
          <div class="range-out" style="width:28%">OUT OF RANGE</div>
          <div class="range-ok" style="width:44%">NORMAL: 2.5 – 3.0 µF</div>
          <div class="range-out" style="width:28%">HIGH</div>
        </div>
        <div class="badge-warn">Fault Isolated: Weak Run Capacitor → Replace 2.5 µF part</div>
      </div>`,
  },
  {
    num: "05",
    slug: "05-safety",
    label: "Ask the Manual",
    startSec: 54.9,
    durationSec: 13.5,
    theme: "light",
    kicker: "CHAPTER 05 · GROUNDED MANUAL Q&A",
    headline: "Ask the manual in your language.",
    subline: "Every answer cites the exact manual page number and refuses to invent any numeric value.",
    cardHtml: `
      <div class="qa-box">
        <div class="qa-q">Q: "What is the normal fan capacitor range for KC-18INV?"</div>
        <div class="qa-a">Rated <strong>2.5 to 3.0 µF</strong> at 440 V AC. Replace if measured below 2.2 µF.</div>
        <div class="qa-cite">Grounded Citation · Kaveri Cool Service Manual · Page 34 · 0 Invented Values</div>
      </div>`,
  },
  {
    num: "06",
    slug: "06-senior",
    label: "Ask a Senior",
    startSec: 68.4,
    durationSec: 12.6,
    theme: "light",
    kicker: "CHAPTER 06 · ONE-TAP ESCALATION & STOP CONDITIONS",
    headline: "Stuck? Get a senior in minutes.",
    subline: "Stop conditions like burnt wiring halt work immediately and bundle every reading for Mysuru HQ.",
    cardHtml: `
      <div class="esc-box">
        <div class="esc-urgent">URGENT ESCALATION · JOB #1042</div>
        <div class="esc-line">Tech: Ravi Kumar · Vijayanagar, Mysuru</div>
        <div class="esc-line">Attached: Safety Gate ✓ · 234 V AC · 0.85 µF · Annotated Photo</div>
        <div class="esc-reply">Senior Prakash: "Isolate compressor — swap 2.5 µF cap from van bin B2."</div>
      </div>`,
  },
  {
    num: "07",
    slug: "07-parts-report",
    label: "Service Console",
    startSec: 81.0,
    durationSec: 13.0,
    theme: "light",
    kicker: "CHAPTER 07 · DISPATCH, VAN STOCK & TWO-PERSON APPROVAL",
    headline: "Full control at the service console.",
    subline: "Track live jobs, manage van stock parts, and enforce two-person approval before publishing tree edits.",
    cardHtml: `
      <div class="console-box">
        <div class="kpi-grid">
          <div class="kpi"><span>ACTIVE JOBS</span><strong>12</strong></div>
          <div class="kpi"><span>FIRST-TIME FIX</span><strong>88%</strong></div>
          <div class="kpi"><span>VAN PARTS</span><strong>46 SKUs</strong></div>
        </div>
        <div class="approval-bar">Draft Tree v2 · Authored by Prakash · Pending 2nd Reviewer Approval</div>
      </div>`,
  },
  {
    num: "08",
    slug: "08-offline-insights",
    label: "Reports & Warranty",
    startSec: 94.0,
    durationSec: 13.0,
    theme: "light",
    kicker: "CHAPTER 08 · SIGNED PDF REPORTS & WARRANTY PACKS",
    headline: "Parts logged, report signed, offline.",
    subline: "Capture annotated photos, collect customer signature, and export a PDF report and ZIP warranty pack.",
    cardHtml: `
      <div class="report-box">
        <div class="rep-head">SIGNED JOB REPORT · COOLFIX SERVICES MYSURU</div>
        <div class="rep-row">✓ Before &amp; After Annotated Photos</div>
        <div class="rep-row">✓ Customer Digital Signature Captured</div>
        <div class="rep-row">✓ PDF Report + ZIP Warranty Claim Pack Ready</div>
        <div class="badge-ok">Auto-synced when back online</div>
      </div>`,
  },
  {
    num: "09",
    slug: "09-outro",
    label: "Contact Us",
    startSec: 107.0,
    durationSec: 13.0,
    theme: "dark",
    kicker: "EQUIP YOUR FIELD SERVICE TEAM TODAY",
    headline: "Start with Mestri.",
    subline: "Built for AC, appliance, solar, and EV service teams across India.",
    cardHtml: `
      <div class="outro-box">
        <div class="wa-pill">WhatsApp Contact · ${CREDIT.contact.whatsapp}</div>
        <div class="credit-big">${CREDIT.line}</div>
      </div>`,
  },
];

function buildSlideHtml(ch: ChapterSpec): string {
  const isDark = ch.theme === "dark";
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1920px; height: 1080px; overflow: hidden;
    font-family: "DejaVu Sans", system-ui, -apple-system, sans-serif;
    background: ${isDark ? "#0E0F10" : "#F5F5F2"};
    color: ${isDark ? "#F5F5F2" : "#0D0E0F"};
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 64px 88px;
    position: relative;
  }
  .top-bar { display: flex; justify-content: space-between; align-items: center; }
  .logo { display: flex; align-items: center; gap: 16px; font-size: 32px; font-weight: 800; letter-spacing: -0.02em; }
  .hex { width: 46px; height: 46px; background: #FFC21A; border: 3px solid ${isDark ? "#F5F5F2" : "#0D0E0F"}; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: #0D0E0F; font-weight: 900; font-size: 26px; }
  .wm-badge {
    padding: 10px 18px; border-radius: 8px;
    background: ${isDark ? "rgba(255,255,255,0.10)" : "rgba(13,14,15,0.07)"};
    border: 1.5px solid ${isDark ? "rgba(255,255,255,0.24)" : "rgba(13,14,15,0.18)"};
    font-family: "DejaVu Sans Mono", monospace; font-size: 20px; font-weight: 700;
    color: ${isDark ? "#FFC21A" : "#0D0E0F"};
  }
  .main { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 64px; align-items: center; flex: 1; }
  .kicker { font-family: "DejaVu Sans Mono", monospace; font-size: 20px; font-weight: 700; letter-spacing: 0.08em; color: ${isDark ? "#FFC21A" : "#4A4D50"}; margin-bottom: 18px; }
  h1 { font-size: 72px; font-weight: 800; line-height: 1.06; letter-spacing: -0.025em; margin-bottom: 24px; }
  .sub { font-size: 30px; line-height: 1.45; color: ${isDark ? "#D2D4D8" : "#4A4D50"}; max-width: 780px; }
  .plate, .safety-box, .meter-box, .qa-box, .esc-box, .console-box, .report-box, .outro-box {
    background: ${isDark ? "#181A1D" : "#FFFFFF"};
    border: 3px solid ${isDark ? "#FFC21A" : "#0D0E0F"};
    border-radius: 18px; padding: 38px;
    box-shadow: 0 18px 40px rgba(0,0,0,${isDark ? "0.45" : "0.10"});
  }
  .plate-title, .meter-label, .rep-head { font-family: "DejaVu Sans Mono", monospace; font-size: 18px; font-weight: 700; color: #4A4D50; margin-bottom: 14px; }
  .mono-big { font-family: "DejaVu Sans Mono", monospace; font-size: 48px; font-weight: 800; margin-bottom: 18px; color: #0D0E0F; }
  .plate-row { display: flex; justify-content: space-between; padding: 14px 0; border-bottom: 1.5px solid #E5E5DF; font-size: 23px; }
  .plate-row span { font-family: "DejaVu Sans Mono", monospace; color: #4A4D50; font-size: 19px; }
  .badge-ok { margin-top: 22px; display: inline-block; padding: 12px 20px; border-radius: 10px; background: #16794A; color: #FFF; font-weight: 700; font-size: 22px; }
  .badge-warn { margin-top: 22px; padding: 14px 18px; border-radius: 10px; background: #FFF4E5; border: 2px solid #C2410C; color: #C2410C; font-weight: 700; font-size: 21px; }
  .hazard-bar { height: 22px; border-radius: 6px; margin-bottom: 22px; background: repeating-linear-gradient(-45deg, #FFC21A, #FFC21A 18px, #0D0E0F 18px, #0D0E0F 36px); }
  .safety-title { font-size: 26px; font-weight: 800; margin-bottom: 18px; }
  .check-item { font-size: 24px; font-weight: 600; padding: 14px 18px; background: #F5F5F2; border-radius: 10px; margin-bottom: 12px; border-left: 6px solid #16794A; }
  .safety-foot { margin-top: 14px; font-family: "DejaVu Sans Mono", monospace; font-size: 18px; color: #4A4D50; }
  .meter-val { font-family: "DejaVu Sans Mono", monospace; font-size: 76px; font-weight: 800; color: #C2410C; margin-bottom: 18px; }
  .range-bar { display: flex; height: 46px; border-radius: 10px; overflow: hidden; border: 2px solid #0D0E0F; font-size: 16px; font-weight: 800; }
  .range-out { background: #FDE8E8; color: #B42318; display: flex; align-items: center; justify-content: center; }
  .range-ok { background: #DCFCE7; color: #16794A; display: flex; align-items: center; justify-content: center; }
  .qa-q { font-size: 24px; font-weight: 700; color: #1F4FB8; margin-bottom: 18px; }
  .qa-a { font-size: 30px; line-height: 1.4; margin-bottom: 22px; }
  .qa-cite { padding: 12px 16px; border-radius: 8px; background: #F5F5F2; font-family: "DejaVu Sans Mono", monospace; font-size: 18px; color: #16794A; font-weight: 700; }
  .esc-urgent { display: inline-block; padding: 8px 16px; border-radius: 8px; background: #B42318; color: #FFF; font-weight: 800; font-size: 20px; margin-bottom: 18px; }
  .esc-line { font-size: 23px; margin-bottom: 12px; color: #26292D; }
  .esc-reply { margin-top: 16px; padding: 18px; border-radius: 12px; background: #FFF8DB; border: 2px solid #0D0E0F; font-size: 23px; font-weight: 700; }
  .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-bottom: 22px; }
  .kpi { background: #F5F5F2; border: 2px solid #CFCFC8; border-radius: 12px; padding: 20px; text-align: center; }
  .kpi span { display: block; font-family: "DejaVu Sans Mono", monospace; font-size: 16px; color: #4A4D50; margin-bottom: 8px; }
  .kpi strong { font-size: 46px; font-weight: 800; color: #0D0E0F; }
  .approval-bar { padding: 16px 20px; border-radius: 10px; background: #FFC21A; border: 2px solid #0D0E0F; font-size: 21px; font-weight: 800; }
  .rep-row { font-size: 25px; font-weight: 600; padding: 14px 0; border-bottom: 1.5px solid #E5E5DF; }
  .wa-pill { display: inline-block; padding: 20px 34px; border-radius: 999px; background: #25D366; color: #0D0E0F; font-size: 32px; font-weight: 900; margin-bottom: 26px; }
  .credit-big { font-size: 24px; color: #F5F5F2; font-weight: 600; line-height: 1.5; }
  .footer { display: flex; justify-content: space-between; align-items: center; font-family: "DejaVu Sans Mono", monospace; font-size: 19px; color: ${isDark ? "#A1A5AC" : "#4A4D50"}; border-top: 2px solid ${isDark ? "#2A2D32" : "#CFCFC8"}; padding-top: 20px; }
</style>
</head>
<body>
  <div class="top-bar">
    <div class="logo"><div class="hex">✓</div><span>Mestri · ಮೇಸ್ತ್ರಿ</span></div>
    <div class="wm-badge">${CREDIT.watermark}</div>
  </div>
  <div class="main">
    <div>
      <div class="kicker">${ch.kicker}</div>
      <h1>${ch.headline}</h1>
      <p class="sub">${ch.subline}</p>
    </div>
    <div>${ch.cardHtml}</div>
  </div>
  <div class="footer">
    <span>CHAPTER ${ch.num} / 09 · ${ch.label.toUpperCase()}</span>
    <span>${CREDIT.line}</span>
  </div>
</body>
</html>`;
}

async function run() {
  console.log("1. Rendering 9 high-contrast 1920x1080 workshop frames via Chromium...");
  for (const ch of CHAPTERS) {
    const htmlPath = path.join(FRAMES_DIR, `${ch.slug}.html`);
    const pngPath = path.join(FRAMES_DIR, `${ch.slug}.png`);
    fs.writeFileSync(htmlPath, buildSlideHtml(ch), "utf-8");
    execSync(
      `chromium --headless --no-sandbox --disable-gpu --window-size=1920,1080 --screenshot="${pngPath}" "file://${htmlPath}"`,
      { stdio: "pipe" }
    );
  }

  // Save poster from Chapter 01
  execSync(`ffmpeg -y -i "${path.join(FRAMES_DIR, "01-intro.png")}" -c:v libwebp -quality 88 "${path.join(OUT_DIR, "poster.webp")}"`, { stdio: "pipe" });
  fs.copyFileSync(path.join(FRAMES_DIR, "01-intro.png"), path.join(OUT_DIR, "poster.png"));

  console.log("2. Mixing master narrated audio (120.0s) with gentle ambient workshop bed...");
  const voMaster = path.join(AUDIO_DIR, "vo_master.wav");
  execSync(
    `ffmpeg -y -i "${path.join(AUDIO_DIR, "vo_part1.wav")}" -i "${path.join(AUDIO_DIR, "vo_part2.wav")}" -i "${path.join(AUDIO_DIR, "vo_part3.wav")}" ` +
      `-f lavfi -t 0.6 -i anullsrc=r=24000:cl=mono -f lavfi -t 1.8 -i anullsrc=r=24000:cl=mono ` +
      `-filter_complex "[0:a][3:a][1:a][3:a][2:a][4:a]concat=n=6:v=0:a=1,aresample=48000,aformat=channel_layouts=stereo[vo];` +
      `sine=frequency=196:sample_rate=48000:duration=120,volume=0.018[b1];` +
      `sine=frequency=293.66:sample_rate=48000:duration=120,volume=0.014[b2];` +
      `[b1][b2]amix=inputs=2:duration=first,lowpass=f=420,afade=t=in:st=0:d=2,afade=t=out:st=117:d=3[bed];` +
      `[vo][bed]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-16:TP=-1.5:LRA=11[out]" ` +
      `-map "[out]" -t 120 -c:a pcm_s16le "${voMaster}"`,
    { stdio: "pipe" }
  );

  console.log("3. Encoding individual chapter clips & assembling 1080p MP4, 720p MP4, and WebM...");
  const segList: string[] = [];
  for (const ch of CHAPTERS) {
    const segPath = path.join(FRAMES_DIR, `seg_${ch.slug}.mp4`);
    execSync(
      `ffmpeg -y -loop 1 -i "${path.join(FRAMES_DIR, `${ch.slug}.png`)}" -t ${ch.durationSec} ` +
        `-vf "scale=1920:1080,fps=30,fade=t=in:st=0:d=0.35,fade=t=out:st=${(ch.durationSec - 0.35).toFixed(2)}:d=0.35" ` +
        `-c:v libx264 -preset fast -crf 21 -pix_fmt yuv420p "${segPath}"`,
      { stdio: "pipe" }
    );
    segList.push(`file '${segPath}'`);
  }

  const concatFile = path.join(FRAMES_DIR, "concat.txt");
  fs.writeFileSync(concatFile, segList.join("\n") + "\n", "utf-8");

  const mp41080 = path.join(OUT_DIR, "mestri-product-film-1080p.mp4");
  const mp4720 = path.join(OUT_DIR, "mestri-product-film-720p.mp4");
  const webmPath = path.join(OUT_DIR, "mestri-product-film.webm");

  execSync(
    `ffmpeg -y -f concat -safe 0 -i "${concatFile}" -i "${voMaster}" ` +
      `-map 0:v -map 1:a -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest "${mp41080}"`,
    { stdio: "pipe" }
  );

  execSync(
    `ffmpeg -y -i "${mp41080}" -vf "scale=1280:720" -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "${mp4720}"`,
    { stdio: "pipe" }
  );

  execSync(
    `ffmpeg -y -i "${mp4720}" -c:v libvpx-vp9 -crf 34 -b:v 0 -deadline realtime -cpu-used 6 -c:a libopus -b:a 96k "${webmPath}"`,
    { stdio: "pipe" }
  );

  console.log("4. Slicing 7 narrated chapter clips for /guides...");
  for (const ch of CHAPTERS.filter((c) => c.num !== "01" && c.num !== "09")) {
    const clipOut = path.join(CLIPS_DIR, `${ch.slug}.mp4`);
    execSync(
      `ffmpeg -y -ss ${ch.startSec} -t ${ch.durationSec} -i "${mp4720}" -c:v libx264 -preset fast -crf 23 -c:a aac -b:a 128k -movflags +faststart "${clipOut}"`,
      { stdio: "pipe" }
    );
  }

  console.log("5. Writing WebVTT captions, chapters, and updating videos table...");
  const vtt = `WEBVTT

00:00:00.000 --> 00:00:13.500
Meet Mestri — the offline field technician copilot built for AC, appliance, solar, and EV service teams across India.

00:00:13.500 --> 00:00:27.000
Scan the machine rating plate or type the model code to pull the exact service manual and fault tree stored right on the device.

00:00:27.000 --> 00:00:40.900
Before touching a live wire, a mandatory safety gate locks the checklist: isolator off, verify zero volts, discharge the capacitor.

00:00:40.900 --> 00:00:54.900
Follow the guided fault tree step by step. Enter a real multimeter reading and Mestri checks it straight against the manufacturer range.

00:00:54.900 --> 00:01:08.400
Ask the Manual in English, Kannada, or Hindi. Every answer cites the exact page number and never invents a value.

00:01:08.400 --> 00:01:21.000
Hit a stop condition or need help? One tap sends the full reading timeline to a senior technician in Mysuru.

00:01:21.000 --> 00:01:34.000
At the service console, dispatchers track live jobs, manage van stock parts, and enforce two-person approval on fault-tree edits.

00:01:34.000 --> 00:01:47.000
Capture annotated before-and-after photos, collect customer signature, and generate a clean PDF report and ZIP warranty claim pack — even offline.

00:01:47.000 --> 00:02:00.000
Message us on WhatsApp at +91 8861 241984. Mestri — Design & developed by mydesignnexus (https://www.mydesignnexus.in/).
`;
  fs.writeFileSync(path.join(OUT_DIR, "captions.en.vtt"), vtt, "utf-8");

  const fullTranscript = [
    "Meet Mestri. The offline field technician copilot built for AC, appliance, solar, and EV service teams across India. Designed for bright rooftop sunlight, dusty plant rooms, and basements with zero signal.",
    "When a technician opens a job on their phone, they scan the machine rating plate or type the model code. Mestri pulls the exact service manual and fault tree stored right on the device.",
    "Before anyone touches a live wire, a mandatory safety gate locks the checklist. Isolator off. Verify zero volts. Discharge the capacitor. No shortcuts, ever.",
    "Next, Mestri walks the technician through the guided fault tree one step at a time. Type a real multimeter reading, like 42 µF or 234 V, and Mestri checks it straight against the manufacturer range.",
    "Need a spec from a 300-page manual? Ask the Manual in English, Kannada, or Hindi. Every answer cites the exact page number and never invents a value.",
    "If a job needs a senior technician or hits a stop condition like burnt wiring, one tap sends the full reading timeline to the team lead in Mysuru.",
    "Back at the service console, dispatchers track live jobs, manage van stock parts, and review every fault tree edit with mandatory two-person approval before publishing.",
    "On site, the technician captures annotated before-and-after photos, collects the customer signature, and generates a clean PDF job report and ZIP warranty claim pack automatically, even offline.",
    "Ready to equip your service team? Message us on WhatsApp at +91 8861 241984. Mestri — Design & developed by mydesignnexus (https://www.mydesignnexus.in/).",
  ].join("\n\n");

  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(videos).where(eq(videos.slug, "product-film")).limit(1);
  if (existing.length > 0) {
    await db
      .update(videos)
      .set({
        durationSec: 120,
        mp4Path: "/film-assets/mestri-product-film-1080p.mp4",
        mp4720Path: "/film-assets/mestri-product-film-720p.mp4",
        webmPath: "/film-assets/mestri-product-film.webm",
        posterPath: "/film-assets/poster.webp",
        captionsPath: "/film-assets/captions.en.vtt",
        transcript: fullTranscript,
      })
      .where(eq(videos.slug, "product-film"));
  } else {
    await db.insert(videos).values({
      slug: "product-film",
      title: "See Mestri in 2 minutes",
      durationSec: 120,
      mp4Path: "/film-assets/mestri-product-film-1080p.mp4",
      mp4720Path: "/film-assets/mestri-product-film-720p.mp4",
      webmPath: "/film-assets/mestri-product-film.webm",
      posterPath: "/film-assets/poster.webp",
      captionsPath: "/film-assets/captions.en.vtt",
      transcript: fullTranscript,
    });
  }

  console.log("Product film production complete!");
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
