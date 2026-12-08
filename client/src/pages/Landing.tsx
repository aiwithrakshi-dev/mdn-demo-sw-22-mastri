/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  Play,
  ShieldCheck,
  WifiOff,
  TrendingUp,
  Camera,
  Mic,
  BookOpen,
  OctagonAlert,
  Headphones,
  Wrench,
  FileCheck,
  Phone,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { MestriLogo, Credit, WhatsAppButton, ThemeToggle } from "@/components/mestri/Brand";
import { ExplodedUnit3D } from "@/components/mestri/ExplodedUnit3D";
import { ModelPlate } from "@/components/mestri/ModelPlate";
import { SafetyGate } from "@/components/mestri/SafetyGate";
import { ReadingInput } from "@/components/mestri/ReadingInput";
import { CREDIT } from "@shared/credits";
import { apiFetch } from "@/lib/api";

const FILM_CHAPTERS = [
  { num: "01", label: "Intro", time: 0 },
  { num: "02", label: "Point & Identify", time: 12 },
  { num: "03", label: "Say the Fault", time: 25 },
  { num: "04", label: "Guided Diagnosis", time: 39 },
  { num: "05", label: "Safety First", time: 54 },
  { num: "06", label: "Ask a Senior", time: 68 },
  { num: "07", label: "Parts & Report", time: 82 },
  { num: "08", label: "Learns & Offline", time: 96 },
];

export default function Landing() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [filmPlaying, setFilmPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [filmMeta, setFilmMeta] = useState<{
    durationSec: number;
    mp4Path: string;
    mp4720Path?: string | null;
    webmPath?: string | null;
    posterPath: string;
    captionsPath?: string | null;
    transcript?: string | null;
  } | null>(null);

  // Interactive Sample Job state
  const [sampleStep, setSampleStep] = useState<"plate" | "safety" | "measure" | "result">("plate");
  const [sampleReading, setSampleReading] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    apiFetch<{ videos: any[] }>("/videos")
      .then((res) => {
        const main = res.videos?.find((v) => v.slug === "product-film");
        if (main) setFilmMeta(main);
      })
      .catch(() => {});
  }, []);

  const scrollToFilm = () => {
    const el = document.getElementById("film");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        document.getElementById("film-play-btn")?.focus();
      }, 450);
    }
  };

  const playFilmAt = (seconds: number) => {
    setFilmPlaying(true);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = seconds;
        videoRef.current.play().catch(() => {});
      }
    }, 60);
  };

  const durationLabel = filmMeta ? `${Math.round(filmMeta.durationSec / 60)} minutes` : "2 minutes";

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[var(--bg)]/95 border-b border-[var(--line)]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" aria-label="Mestri home">
            <MestriLogo size={34} showKannada />
          </Link>
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6 text-body-sm font-medium">
            <a href="#film" className="hover:text-[var(--link)]">Product film</a>
            <a href="#sample-job" className="hover:text-[var(--link)]">Sample job</a>
            <Link href="/safety" className="hover:text-[var(--link)]">Safety</Link>
            <Link href="/guides" className="hover:text-[var(--link)]">Guides</Link>
            <a href="#contact" className="hover:text-[var(--link)]">Contact</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/login"
              className="inline-flex items-center justify-center h-10 px-4 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-body-sm border-2 border-[var(--ink)]"
            >
              Sign in / Demo
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 1. INTRODUCTION (HERO) */}
        <section id="hero" className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-[var(--line)] text-label uppercase tracking-wider text-[var(--ink)]">
                Field Technician Copilot · AC · Appliances · Solar · EV
              </div>
              <h1 className="text-display text-[var(--ink)] m-0">
                Every technician, at senior level.
              </h1>
              <p className="text-lg text-[var(--ink-2)] max-w-2xl m-0">
                Point your phone at the rating plate, describe the fault in Kannada, Hindi or English, and follow step-by-step diagnosis straight from your company&apos;s own service manuals — with non-skippable safety checks and full offline support.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#sample-job"
                  className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)] shadow-[var(--shadow-1)]"
                >
                  Try a sample job
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={scrollToFilm}
                  className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-[var(--radius-md)] bg-[var(--surface)] text-[var(--ink)] font-bold border-2 border-[var(--ink)] hover:bg-[var(--surface-2)]"
                >
                  <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                  Watch the product film
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <ExplodedUnit3D exploded={true} />
            </div>
          </div>
        </section>

        {/* 2. PRODUCT FILM — DIRECTLY AFTER THE INTRODUCTION (NOTHING BETWEEN THEM) */}
        <section id="film" className="bg-[var(--surface)] border-y border-[var(--line)] py-12 sm:py-16">
          <div className="max-w-[1120px] mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-label uppercase tracking-wider text-[var(--ink-2)]">Narrated Walkthrough</div>
                <h2 className="text-h1 text-[var(--ink)] mt-1 m-0">See Mestri in {durationLabel}</h2>
              </div>
              <div className="text-label text-[var(--ink-2)]">
                Voiceover generated with AI · Captions on by default
              </div>
            </div>

            <div className="relative aspect-video w-full rounded-[var(--radius-lg)] border-2 border-[var(--ink)] overflow-hidden shadow-[var(--shadow-2)] bg-[#0E0F10]">
              {!filmPlaying ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#F5F5F2] text-[#0D0E0F]">
                  {filmMeta?.posterPath && (
                    <img
                      src={filmMeta.posterPath}
                      alt="Mestri product film poster showing guided diagnosis"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
                  <div className="relative z-10 rating-plate p-5 sm:p-7 max-w-md bg-[var(--surface)]/95">
                    <span className="rating-plate-rivet top-2 left-2" aria-hidden="true" />
                    <span className="rating-plate-rivet top-2 right-2" aria-hidden="true" />
                    <span className="rating-plate-rivet bottom-2 left-2" aria-hidden="true" />
                    <span className="rating-plate-rivet bottom-2 right-2" aria-hidden="true" />
                    <div className="text-label font-mono-code text-[var(--ink-2)] mb-2">
                      1920 × 1080 · 8 CHAPTERS · INDIAN ENGLISH
                    </div>
                    <button
                      id="film-play-btn"
                      type="button"
                      onClick={() => playFilmAt(0)}
                      className="w-full min-h-[56px] px-6 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-lg border-2 border-[var(--ink)] inline-flex items-center justify-center gap-2.5 shadow-[var(--shadow-1)]"
                    >
                      <Play className="w-6 h-6 fill-current" aria-hidden="true" />
                      Play Product Film
                    </button>
                  </div>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  controls
                  playsInline
                  preload="none"
                  poster={filmMeta?.posterPath || "/film-assets/poster.webp"}
                  className="w-full h-full object-contain bg-black"
                >
                  {filmMeta?.webmPath && <source src={filmMeta.webmPath} type="video/webm" />}
                  <source src={filmMeta?.mp4Path || "/film-assets/mestri-product-film-1080p.mp4"} type="video/mp4" />
                  <track
                    kind="captions"
                    src={filmMeta?.captionsPath || "/film-assets/captions.en.vtt"}
                    srcLang="en"
                    label="English"
                    default
                  />
                </video>
              )}
            </div>

            {/* Chapter seek chips */}
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Film chapters">
              {FILM_CHAPTERS.map((ch) => (
                <button
                  key={ch.num}
                  type="button"
                  onClick={() => playFilmAt(ch.time)}
                  className="h-9 px-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--primary)] hover:text-[var(--on-primary)] text-label font-medium transition-colors"
                >
                  <span className="font-mono-code mr-1.5">{ch.num}</span>
                  {ch.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--line)]">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowTranscript((v) => !v)}
                  className="h-10 px-4 rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--bg)] text-body-sm font-semibold inline-flex items-center gap-1.5"
                >
                  {showTranscript ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  Read the transcript
                </button>
                <Link href="/guides" className="text-body-sm font-semibold text-[var(--link)] underline underline-offset-2">
                  Browse individual chapter clips
                </Link>
              </div>
              <WhatsAppButton label="Questions? Chat on WhatsApp" />
            </div>

            {showTranscript && (
              <div className="p-5 rounded-[var(--radius-md)] bg-[var(--bg)] border border-[var(--line)] text-body-sm text-[var(--ink-2)] space-y-2">
                <p className="font-semibold text-[var(--ink)] m-0">Product Film Transcript</p>
                <p className="m-0 whitespace-pre-line">
                  {filmMeta?.transcript ||
                    "Welcome to Mestri. Point your phone at any unit, say what's wrong, and fix it like a senior technician. Every step, measurement, and limit comes directly from your company's service manuals, with non-skippable safety gates, one-tap Ask a senior, van parts tracking, signed job reports, and full offline operation. Designed and developed by MyDesignNexus. Contact us on WhatsApp at +91 8861 241984 to get started free today."}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* 3. THREE SHORT PROBLEM STATEMENTS */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Unfamiliar models on every rooftop",
                body: "Technicians face dozens of inverter ACs, refrigerators, solar inverters and EV chargers they have never opened — while the 90-page service manual is missing.",
              },
              {
                title: "Scarce seniors tied up across town",
                body: "The one senior technician who knows error E6 on a Kaveri Cool split is on another site, leaving junior techs guessing in the midday heat.",
              },
              {
                title: "Parts replaced that weren't the fault",
                body: "Swapping a ₹3,800 outdoor PCB when the ₹240 run capacitor was at 1.8 µF triggers repeat calls, warranty disputes, and wasted van stock.",
              },
            ].map((item) => (
              <div key={item.title} className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)]">
                <h3 className="text-h2 text-[var(--ink)] mb-2">{item.title}</h3>
                <p className="text-body-sm text-[var(--ink-2)] m-0">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. FIELD WORKFLOW STORY */}
        <section className="bg-[var(--surface)] border-y border-[var(--line)] py-14">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <h2 className="text-h1 text-[var(--ink)] mb-8">From rating plate to signed report in seven clear steps</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { icon: Camera, title: "Point at the plate", desc: "OCR + barcode reads the model and caches the manual offline." },
                { icon: Mic, title: "Say the fault", desc: "Speak in Kannada, Hindi or English, or enter the error code." },
                { icon: ShieldCheck, title: "Stop for safety", desc: "Non-skippable isolation, discharge, and certification gates." },
                { icon: BookOpen, title: "Follow the manual", desc: "One step at a time with multimeter ranges and exact page numbers." },
                { icon: Headphones, title: "Ask a senior", desc: "Bundle readings and photos in one tap; seniors annotate back." },
                { icon: Wrench, title: "Log van parts", desc: "Pick compatible parts from your van and capture serial numbers." },
                { icon: FileCheck, title: "Hand over the report", desc: "Customer signature, PDF report, and downloadable warranty pack." },
                { icon: OctagonAlert, title: "Halt on danger signs", desc: "Burning smell, water in PCB, or HV faults stop the flow immediately." },
              ].map((s) => (
                <div key={s.title} className="p-5 rounded-[var(--radius-md)] bg-[var(--bg)] border border-[var(--line)] space-y-2">
                  <s.icon className="w-6 h-6 text-[var(--ink)]" strokeWidth={1.75} aria-hidden="true" />
                  <h3 className="font-bold text-base text-[var(--ink)] m-0">{s.title}</h3>
                  <p className="text-body-sm text-[var(--ink-2)] m-0">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. INTERACTIVE "TRY A SAMPLE JOB" */}
        <section id="sample-job" className="max-w-[1000px] mx-auto px-4 sm:px-6 py-14">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <span className="px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--primary)] text-[var(--on-primary)] text-label font-bold">
                Interactive Demo · Fictional Data
              </span>
              <h2 className="text-h1 text-[var(--ink)] mt-2 m-0">Try a sample job right here</h2>
            </div>
            {sampleStep !== "plate" && (
              <button
                type="button"
                onClick={() => {
                  setSampleStep("plate");
                  setSampleReading(null);
                }}
                className="text-body-sm font-semibold text-[var(--link)] underline"
              >
                Restart sample
              </button>
            )}
          </div>

          <div className="space-y-5">
            <ModelPlate
              brand="Kaveri Cool"
              modelNo="KC-18INV-R32"
              serial="SN-2025-KC8841"
              productType="split_ac"
              specs={{ capacity: "1.5 Ton", refrigerant: "R32", fanCap: "2.5–3.0 µF", voltage: "230 V AC" }}
            />

            {sampleStep === "plate" && (
              <div className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-4">
                <div className="text-label text-[var(--ink-2)]">Kannada voice complaint captured</div>
                <p className="text-lg font-semibold text-[var(--ink)] m-0">
                  &ldquo;Indoor unit ON aagutte, outdoor fan thirugtilla, E6 bartide.&rdquo;
                </p>
                <p className="text-body-sm text-[var(--ink-2)] m-0">
                  Top candidate fault tree: <strong>E6 — Outdoor fan not spinning</strong> (82% first-time fix rate in CoolFix history).
                </p>
                <button
                  type="button"
                  onClick={() => setSampleStep("safety")}
                  className="min-h-[56px] px-6 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
                >
                  Open Safety Gate &amp; Start Diagnosis
                </button>
              </div>
            )}

            {sampleStep === "safety" && (
              <SafetyGate
                title="Split AC Electrical & Capacitor Safety Gate"
                language="en"
                steps={[
                  { id: "1", en: "Switch off the AC isolator and lock/tag the breaker.", kn: "", hi: "" },
                  { id: "2", en: "Verify 0 V AC at outdoor terminal block L-N with a tester.", kn: "", hi: "" },
                  { id: "3", en: "Wait 5 minutes and discharge the outdoor fan capacitor (manual p. 4).", kn: "", hi: "" },
                ]}
                onComplete={() => setSampleStep("measure")}
              />
            )}

            {sampleStep === "measure" && (
              <div className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--ink)] space-y-4">
                <div className="text-label text-[var(--link)] font-bold">
                  STEP 2 OF 4 · Kaveri Cool KC-18INV-R32 Manual (p. 34)
                </div>
                <h3 className="text-step text-[var(--ink)] m-0">Measure outdoor fan run capacitor</h3>
                <p className="text-body-sm text-[var(--ink-2)] m-0">
                  Try entering <strong>2.1</strong> (degraded capacitor) or <strong>2.7</strong> (healthy capacitor) to see Mestri branch from the manual.
                </p>
                <ReadingInput
                  min={2.5}
                  max={3.0}
                  unit="µF"
                  manualPage={34}
                  onSubmit={(val) => {
                    setSampleReading(val);
                    setSampleStep("result");
                  }}
                />
              </div>
            )}

            {sampleStep === "result" && sampleReading !== null && (
              <div className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--pass)] space-y-4">
                <div className="flex items-center gap-2 text-[var(--pass)] font-bold">
                  <CheckCircle2 className="w-6 h-6" />
                  <span>
                    {sampleReading < 2.5 || sampleReading > 3.0
                      ? "Fault isolated: Degraded Run Capacitor (₹240) — PCB saved!"
                      : "Capacitor in range — branching to Fan Motor Winding check (180–240 Ω, p. 35)"}
                  </span>
                </div>
                <p className="text-body-sm text-[var(--ink-2)] m-0">
                  Reading {sampleReading} µF · manual range 2.5 to 3.0 µF (p. 34). Sign in with a demo account to run the full job, log van parts, capture a customer signature, and download the PDF report &amp; warranty pack.
                </p>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center min-h-[52px] px-6 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
                >
                  Open full technician &amp; console demo
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* 6, 7, 8. SAFETY, OFFLINE, LEARNING */}
        <section className="bg-[var(--surface)] border-y border-[var(--line)] py-14">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-[var(--radius-md)] bg-[var(--bg)] border border-[var(--line)] space-y-3">
              <ShieldCheck className="w-7 h-7 text-[var(--stop)]" aria-hidden="true" />
              <h2 className="text-h2 text-[var(--ink)] m-0">Safety gates that can&apos;t be skipped</h2>
              <p className="text-body-sm text-[var(--ink-2)] m-0">
                Isolation, capacitor discharge, stop conditions, and certification checks (such as EV high-voltage boundaries) are enforced on both client and server.
              </p>
              <Link href="/safety" className="text-body-sm font-semibold text-[var(--link)] underline inline-block">
                Read how Mestri handles safety
              </Link>
            </div>

            <div className="p-6 rounded-[var(--radius-md)] bg-[var(--bg)] border border-[var(--line)] space-y-3">
              <WifiOff className="w-7 h-7 text-[var(--ink)]" aria-hidden="true" />
              <h2 className="text-h2 text-[var(--ink)] m-0">Works offline on a terrace or basement</h2>
              <p className="text-body-sm text-[var(--ink-2)] m-0">
                Assigned jobs, manuals, error codes, specs, and published fault trees cache in IndexedDB. Complete the entire visit with zero signal and sync once back online.
              </p>
            </div>

            <div className="p-6 rounded-[var(--radius-md)] bg-[var(--bg)] border border-[var(--line)] space-y-3">
              <TrendingUp className="w-7 h-7 text-[var(--pass)]" aria-hidden="true" />
              <h2 className="text-h2 text-[var(--ink)] m-0">Learns from every closed job</h2>
              <p className="text-body-sm text-[var(--ink-2)] m-0">
                Confirmed job outcomes update fault-to-fix rankings and suggest tree improvements for seniors to edit and a second approver to publish.
              </p>
            </div>
          </div>
        </section>

        {/* 9. FAQ */}
        <section className="max-w-[900px] mx-auto px-4 sm:px-6 py-14 space-y-6">
          <h2 className="text-h1 text-[var(--ink)]">Frequently asked questions</h2>
          <div className="space-y-3">
            {[
              {
                q: "Do you supply appliance, solar or EV service manuals?",
                a: "No. Every service company uploads only the service manuals they have the legal right to use. Manuals stay private to your company workspace and are never shared across companies.",
              },
              {
                q: "Does Mestri guess voltages, pressures, or resistances?",
                a: "Never. Every diagnostic value and range shown in Mestri comes from an uploaded service manual or an approved fault tree with its exact page reference. If the manual is silent, Ask the manual says so and suggests asking a senior.",
              },
              {
                q: "Can a technician use Mestri without mobile signal?",
                a: "Yes. Assigned jobs and their model manuals, safety gates, and fault trees are cached on the phone as an installable PWA. Steps and readings save to IndexedDB and sync idempotently when connectivity returns.",
              },
              {
                q: "Are there payment gateways or per-job billing inside Mestri?",
                a: "No. Job reports record company charge notes for transparency, while payment collection stays outside Mestri.",
              },
            ].map((item, idx) => (
              <div key={item.q} className="rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  aria-expanded={openFaq === idx}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-[var(--ink)]"
                >
                  <span>{item.q}</span>
                  {openFaq === idx ? <ChevronUp className="w-5 h-5 shrink-0" /> : <ChevronDown className="w-5 h-5 shrink-0" />}
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-body-sm text-[var(--ink-2)] border-t border-[var(--line)] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 10. CONTACT US */}
        <section id="contact" className="bg-[var(--surface)] border-t border-[var(--line)] py-14">
          <div className="max-w-[900px] mx-auto px-4 sm:px-6 text-center space-y-5">
            <h2 className="text-h1 text-[var(--ink)] m-0">Contact us</h2>
            <p className="text-lg text-[var(--ink-2)] m-0">
              Want to deploy Mestri for your AC, appliance, solar or EV service team? Reach us directly on WhatsApp or phone.
            </p>
            <div className="text-code text-2xl font-bold text-[var(--ink)]">
              {CREDIT.contact.label}: {CREDIT.contact.whatsapp}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <WhatsAppButton label={`Chat on WhatsApp (${CREDIT.contact.whatsapp})`} />
              <a
                href={CREDIT.contact.tel}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-[var(--radius-md)] border-2 border-[var(--ink)] bg-[var(--bg)] font-semibold text-[var(--ink)]"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call {CREDIT.contact.whatsapp}
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* 11. FOOTER WITH MYDESIGNNEXUS CREDIT & CONTACT */}
      <footer className="bg-[var(--bg)] border-t border-[var(--line)] py-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <MestriLogo size={28} />
            <div className="flex flex-wrap gap-5 text-body-sm text-[var(--ink-2)]">
              <Link href="/safety" className="hover:text-[var(--link)]">Safety</Link>
              <Link href="/guides" className="hover:text-[var(--link)]">Guides</Link>
              <Link href="/privacy" className="hover:text-[var(--link)]">Privacy</Link>
              <Link href="/terms" className="hover:text-[var(--link)]">Terms</Link>
              <a href="/humans.txt" className="hover:text-[var(--link)]">humans.txt</a>
            </div>
          </div>
          <div className="pt-4 border-t border-[var(--line)]">
            <Credit />
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp button on public marketing pages only */}
      <WhatsAppButton floating />
    </div>
  );
}
