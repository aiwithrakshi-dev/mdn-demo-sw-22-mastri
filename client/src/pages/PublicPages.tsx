/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import { ShieldAlert, Lock, OctagonAlert, Play, CheckCircle2, FileText } from "lucide-react";
import { MestriLogo, Credit, WhatsAppButton, ThemeToggle } from "@/components/mestri/Brand";
import { ModelPlate } from "@/components/mestri/ModelPlate";
import { apiFetch } from "@/lib/api";

function PublicShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/">
            <MestriLogo size={32} />
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-body-sm font-medium hover:text-[var(--link)]">Home</Link>
            <Link href="/guides" className="text-body-sm font-medium hover:text-[var(--link)]">Guides</Link>
            <ThemeToggle />
            <Link href="/login" className="h-9 px-3.5 rounded-[var(--radius-sm)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-body-sm inline-flex items-center border border-[var(--ink)]">
              Sign in
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
        <h1 className="text-h1 text-[var(--ink)] m-0">{title}</h1>
        {children}
      </main>
      <footer className="border-t border-[var(--line)] bg-[var(--surface)] py-6">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6">
          <Credit />
        </div>
      </footer>
      <WhatsAppButton floating />
    </div>
  );
}

export function SafetyPage() {
  return (
    <PublicShell title="How Mestri handles safety and its limits">
      <div className="h-1.5 w-24 rounded-full bg-[var(--primary)]" aria-hidden="true" />
      <p className="text-lg text-[var(--ink-2)] max-w-3xl">
        Mestri is a field diagnosis guide grounded in your company&apos;s own service manuals — never a substitute for certified training, company safety procedures, or local electrical and refrigerant regulations.
      </p>
      <div className="grid md:grid-cols-3 gap-5">
        <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-2">
          <ShieldAlert className="w-6 h-6 text-[var(--stop)]" />
          <h2 className="text-h2 m-0">Non-skippable safety gates</h2>
          <p className="text-body-sm text-[var(--ink-2)] m-0">
            Every product type enforces isolation, lockout/tagout, zero-voltage verification, and capacitor discharge before any diagnostic step unlocks on the server.
          </p>
        </div>
        <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-2">
          <OctagonAlert className="w-6 h-6 text-[var(--stop)]" />
          <h2 className="text-h2 m-0">Instant stop conditions</h2>
          <p className="text-body-sm text-[var(--ink-2)] m-0">
            Burning smell, smoke, water inside the control box, swollen batteries, gas smell, or exposed live conductors halt the runner immediately and trigger an urgent senior escalation.
          </p>
        </div>
        <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-2">
          <Lock className="w-6 h-6 text-[var(--ink)]" />
          <h2 className="text-h2 m-0">EV &amp; Refrigerant certifications</h2>
          <p className="text-body-sm text-[var(--ink-2)] m-0">
            Work inside an EV&apos;s high-voltage battery or drive system is strictly outside Mestri&apos;s guidance unless the technician holds company-recorded certification and an approved manual covers it.
          </p>
        </div>
      </div>
      <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-2">
        <h2 className="text-h2 m-0">Manual grounding — zero invented values</h2>
        <p className="text-body-sm text-[var(--ink-2)] m-0">
          Every resistance, capacitance, pressure, and voltage range displayed in Mestri cites its exact manual page. Ask-the-Manual checks every number in its response against the retrieved manual chunk and refuses to guess when the manual is silent.
        </p>
      </div>
    </PublicShell>
  );
}

const GUIDE_CLIPS = [
  { num: "02", slug: "02-identify", title: "Point at the plate, know the model", desc: "OCR rating-plate capture, catalogue match, and offline manual caching." },
  { num: "03", slug: "03-fault", title: "Describe it in your language", desc: "Voice fault intake in Kannada, Hindi or English with ranked candidate fault trees." },
  { num: "04", slug: "04-diagnose", title: "Step by step, like a senior beside you", desc: "Guided diagnosis with multimeter range bar and manual page citations." },
  { num: "05", slug: "05-safety", title: "Safety checks you can't skip", desc: "Hazard-striped safety gates, certification checks, and danger-sign stop." },
  { num: "06", slug: "06-senior", title: "Stuck? Get an expert in minutes", desc: "One-tap Ask a senior with readings bundled and annotated photo replies." },
  { num: "07", slug: "07-parts-report", title: "Parts logged, report signed", desc: "Van stock deduction, customer signature pad, PDF report, and warranty pack." },
  { num: "08", slug: "08-offline-insights", title: "Fixes that work rise to the top", desc: "Fault-to-fix rankings, tree suggestions, and offline IndexedDB sync." },
];

export function GuidesPage() {
  const [activeClip, setActiveClip] = useState<string | null>(null);
  return (
    <PublicShell title="Feature Guides & Chapter Clips">
      <p className="text-body-sm text-[var(--ink-2)] max-w-2xl">
        Short, narrated walkthroughs of each Mestri capability. Watch the full 2-minute product film on the{" "}
        <Link href="/#film" className="text-[var(--link)] underline">landing page</Link>.
      </p>
      {activeClip && (
        <div className="rounded-[var(--radius-lg)] border-2 border-[var(--ink)] overflow-hidden bg-black aspect-video max-w-3xl">
          <video key={activeClip} controls autoPlay playsInline className="w-full h-full">
            <source src={`/film-assets/clips/${activeClip}.mp4`} type="video/mp4" />
            <source src="/film-assets/mestri-product-film-1080p.mp4" type="video/mp4" />
          </video>
        </div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {GUIDE_CLIPS.map((c) => (
          <div key={c.slug} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-label font-mono-code text-[var(--ink-2)]">CHAPTER {c.num} / 08</div>
              <h2 className="text-h2 text-[var(--ink)] m-0">{c.title}</h2>
              <p className="text-body-sm text-[var(--ink-2)] m-0">{c.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveClip(c.slug)}
              className="min-h-[44px] px-4 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border border-[var(--ink)] inline-flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" /> Watch clip
            </button>
          </div>
        ))}
      </div>
    </PublicShell>
  );
}

export function CustomerReportPage() {
  const [, params] = useRoute("/report/:token");
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.token) return;
    apiFetch(`/public/report/${params.token}`)
      .then(setData)
      .catch((e) => setErr(e.message || "Report not found or expired."));
  }, [params?.token]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <header className="border-b border-[var(--line)] bg-[var(--surface)] py-4">
        <div className="max-w-[820px] mx-auto px-4 flex items-center justify-between">
          <MestriLogo size={28} />
          <span className="text-label text-[var(--ink-2)]">Customer Service Report</span>
        </div>
      </header>
      <main className="flex-1 max-w-[820px] w-full mx-auto px-4 py-8 space-y-5">
        {err ? (
          <div className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--stop)] text-[var(--stop)] font-semibold">
            {err}
          </div>
        ) : !data ? (
          <div className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)]">Loading report...</div>
        ) : (
          <>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h1 className="text-h1 m-0">Job #{data.job.id} Service Report</h1>
                <p className="text-body-sm text-[var(--ink-2)] m-0">
                  {data.company?.name} · {data.company?.city}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--pass)] text-white text-label font-bold">
                <CheckCircle2 className="w-4 h-4" /> Signed &amp; Completed
              </span>
            </div>

            {data.model && (
              <ModelPlate
                brand="Demo Brand"
                modelNo={data.model.modelNo}
                serial={data.job.serial}
                productType={data.job.productType}
                specs={data.model.specs}
                compact
              />
            )}

            <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
              <h2 className="text-h2 m-0 flex items-center gap-2"><FileText className="w-5 h-5" /> Diagnostic Steps &amp; Readings</h2>
              {data.steps.length === 0 ? (
                <p className="text-body-sm text-[var(--ink-2)] m-0">Standard service verification completed.</p>
              ) : (
                <ul className="space-y-2 list-none p-0 m-0">
                  {data.steps.map((s: any) => (
                    <li key={s.id} className="p-3 rounded-[var(--radius-sm)] bg-[var(--bg)] border border-[var(--line)] text-body-sm">
                      <div className="font-semibold">{s.instruction}</div>
                      <div className="text-[var(--ink-2)]">
                        {s.readingValue != null
                          ? `Reading ${s.readingValue} ${s.unit} · manual range ${s.expectedRange} (p. ${s.manualPage})`
                          : s.answer || "Completed"}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] text-body-sm space-y-1">
              <div><strong>Customer:</strong> {data.customer?.name} ({data.customer?.area})</div>
              <div><strong>Charges Note (collected outside Mestri):</strong> {data.job.chargesNote || "Standard AMC visit"}</div>
              <div><strong>Signed by:</strong> {data.report.customerName || data.customer?.name}</div>
            </div>
          </>
        )}
      </main>
      <footer className="border-t border-[var(--line)] bg-[var(--surface)] py-4">
        <div className="max-w-[820px] mx-auto px-4">
          <Credit compact showContact={false} />
        </div>
      </footer>
    </div>
  );
}

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  return (
    <PublicShell title={kind === "privacy" ? "Privacy Policy" : "Terms of Use"}>
      <div className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-4 text-body-sm text-[var(--ink-2)]">
        {kind === "privacy" ? (
          <>
            <p>Mestri encrypts customer phone numbers and street addresses using AES-256-GCM at rest and automatically hides customer contact details from field technicians 24 hours after a job closes.</p>
            <p>Uploaded service manuals are strictly isolated per company workspace (`company_id`), never shared across tenants, and never used to train external models.</p>
            <p>Signing out of the technician PWA clears all offline IndexedDB job caches immediately.</p>
          </>
        ) : (
          <>
            <p>Mestri provides manual-grounded diagnostic guidance for trained AC, appliance, solar and EV service personnel. Companies must only upload manuals they have the legal right to use.</p>
            <p>Technicians remain responsible for following local electrical codes, refrigerant handling laws, and company safety procedures. Mestri does not process payments or handle billing.</p>
          </>
        )}
      </div>
    </PublicShell>
  );
}
