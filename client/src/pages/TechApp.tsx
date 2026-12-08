/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import {
  Briefcase,
  Camera,
  Mic,
  Wrench,
  BookOpen,
  FileCheck,
  Headphones,
  Package,
  User as UserIcon,
  OctagonAlert,
  CheckCircle2,
  AlertTriangle,
  Send,
  Download,
  ExternalLink,
  LogOut,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/api";
import { cacheJobBundle, enqueueOfflineOp, getCachedJobBundle } from "@/lib/offlineDb";
import { MestriLogo, Credit, ThemeToggle } from "@/components/mestri/Brand";
import { OfflineChip } from "@/components/mestri/OfflineChip";
import { ModelPlate } from "@/components/mestri/ModelPlate";
import { SafetyGate } from "@/components/mestri/SafetyGate";
import { ReadingInput } from "@/components/mestri/ReadingInput";
import { StopBanner } from "@/components/mestri/StopBanner";
import { SignaturePad } from "@/components/mestri/SignaturePad";
import { PhotoAnnotator } from "@/components/mestri/PhotoAnnotator";
import { evaluateReading, getNextNodeId, type Language } from "@shared/domain";
import { toast } from "sonner";

const SAMPLE_PLATES = [
  { label: "Kaveri Cool Split AC (KC-18INV-R32)", modelNo: "KC-18INV-R32", serial: "SN-2025-KC8841" },
  { label: "Frostline Fridge (FL-340NF-INV)", modelNo: "FL-340NF-INV", serial: "SN-2025-FL4402" },
  { label: "SunBridge Solar (SB-5KTL-ON)", modelNo: "SB-5KTL-ON", serial: "SN-2025-SB5019" },
  { label: "Volta EV Charger (VC-74AC-HOME)", modelNo: "VC-74AC-HOME", serial: "SN-2026-VC1102" },
];

const SAMPLE_VOICES: Array<{ label: string; lang: Language; text: string; code: string }> = [
  {
    label: "Kannada: E6 outdoor fan",
    lang: "kn",
    text: "Indoor unit ON aagutte, outdoor fan thirugtilla, E6 bartide",
    code: "E6",
  },
  {
    label: "Hindi: S08 solar grid trip",
    lang: "hi",
    text: "Dopahar mein inverter trip ho raha hai, screen par S08 aa raha hai",
    code: "S08",
  },
  {
    label: "English: F4 freezer icing",
    lang: "en",
    text: "Freezer full of ice, lower compartment warm, F4 flashing",
    code: "F4",
  },
];

export default function TechApp() {
  const { user, loading, logout, updateLanguage } = useAuth();
  const [location, setLocation] = useLocation();
  const [isJobRoute, jobParams] = useRoute("/t/jobs/:id");
  const [pinLocked, setPinLocked] = useState(false);
  const [pinInput, setPinInput] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      setLocation("/login");
    }
  }, [loading, user, setLocation]);

  if (loading || !user) {
    return <div className="min-h-screen bg-[var(--bg)] p-6 text-[var(--ink)]">Loading Mestri Technician...</div>;
  }

  const unlockPin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/auth/verify-pin", { method: "POST", body: JSON.stringify({ pin: pinInput }) });
      setPinLocked(false);
      setPinInput("");
      toast.success("Unlocked with technician PIN.");
    } catch (err: any) {
      toast.error(err.message || "Incorrect PIN (demo PIN: 2468)");
    }
  };

  if (pinLocked) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center p-4">
        <form
          onSubmit={unlockPin}
          className="w-full max-w-sm p-6 rounded-[var(--radius-lg)] bg-[var(--surface)] border-2 border-[var(--ink)] space-y-4 text-center"
        >
          <Lock className="w-10 h-10 mx-auto text-[var(--ink)]" />
          <h1 className="text-h1 m-0">Enter 4-digit PIN</h1>
          <p className="text-body-sm text-[var(--ink-2)] m-0">
            Reopen Mestri as {user.name} (demo PIN: <span className="font-mono-code font-bold">2468</span>)
          </p>
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="••••"
            className="w-full h-14 text-center text-2xl tracking-[0.6em] font-mono-code rounded-[var(--radius-md)] border-2 border-[var(--ink)] bg-[var(--bg)]"
          />
          <button
            type="submit"
            className="w-full min-h-[56px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
          >
            Unlock
          </button>
        </form>
      </div>
    );
  }

  const isVan = location === "/t/van";
  const isHelp = location.startsWith("/t/help");
  const isProfile = location === "/t/profile";

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] pb-24 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[var(--surface)] border-b border-[var(--line)]">
        <div className="max-w-[760px] mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <Link href="/t">
            <MestriLogo size={28} />
          </Link>
          <div className="flex items-center gap-2">
            <OfflineChip />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[760px] w-full mx-auto px-4 py-5">
        {isJobRoute && jobParams?.id ? (
          <TechJobWorkspace jobId={Number(jobParams.id)} language={user.language} />
        ) : isVan ? (
          <TechVanView />
        ) : isHelp ? (
          <TechHelpView />
        ) : isProfile ? (
          <TechProfileView
            user={user}
            onChangeLang={updateLanguage}
            onLockPin={() => setPinLocked(true)}
            onLogout={async () => {
              await logout();
              setLocation("/login");
            }}
          />
        ) : (
          <TechTodayView />
        )}
      </main>

      {/* Bottom Navigation Bar — Glove-friendly 56px targets */}
      <nav
        aria-label="Technician navigation"
        className="fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)] border-t-2 border-[var(--ink)]"
      >
        <div className="max-w-[760px] mx-auto grid grid-cols-4 h-16">
          {[
            { href: "/t", label: "Today", icon: Briefcase, active: location === "/t" || isJobRoute },
            { href: "/t/van", label: "Van", icon: Package, active: isVan },
            { href: "/t/help", label: "Help", icon: Headphones, active: isHelp },
            { href: "/t/profile", label: "Profile", icon: UserIcon, active: isProfile },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 text-label font-semibold ${
                item.active ? "bg-[var(--primary)] text-[var(--on-primary)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]"
              }`}
            >
              <item.icon className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

function TechTodayView() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ jobs: any[] }>("/jobs");
      setJobs(res.jobs || []);
    } catch (e: any) {
      setError(e.message || "Failed to load today's route.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activeJobs = jobs.filter((j) => j.status !== "done" && j.status !== "cancelled");
  const recentDone = jobs.filter((j) => j.status === "done").slice(0, 4);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-h1 m-0">Today&apos;s Route</h1>
          <p className="text-body-sm text-[var(--ink-2)] m-0">
            {activeJobs.length} active job(s) assigned to you · cached for offline use
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 rounded-[var(--radius-md)] bg-[var(--surface-2)] animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="p-5 rounded-[var(--radius-md)] border-2 border-[var(--stop)] bg-[var(--surface)] space-y-3">
          <p className="text-[var(--stop)] font-semibold m-0">{error}</p>
          <button type="button" onClick={load} className="h-11 px-4 rounded-[var(--radius-md)] bg-[var(--primary)] font-bold border border-[var(--ink)]">
            Retry
          </button>
        </div>
      ) : activeJobs.length === 0 ? (
        <div className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-[var(--pass)] mx-auto" />
          <div className="font-bold">All assigned jobs completed</div>
          <p className="text-body-sm text-[var(--ink-2)] m-0">Check with dispatch for new calls.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeJobs.map((job) => (
            <div
              key={job.id}
              className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--ink)] shadow-[var(--shadow-1)] space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-label font-mono-code px-2 py-0.5 rounded-[var(--radius-sm)] bg-[var(--surface-2)] text-[var(--ink)]">
                    JOB #{job.id} · {job.productType.replace(/_/g, " ").toUpperCase()}
                  </span>
                  <h2 className="text-h2 mt-1.5 m-0">{job.customerName}</h2>
                  <div className="text-body-sm text-[var(--ink-2)]">{job.customerArea}</div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-label font-bold uppercase ${
                    job.status === "needs_senior"
                      ? "bg-[var(--stop)] text-white"
                      : "bg-[var(--primary)] text-[var(--on-primary)]"
                  }`}
                >
                  {job.status.replace(/_/g, " ")}
                </span>
              </div>

              <p className="text-body-sm text-[var(--ink)] m-0 bg-[var(--bg)] p-3 rounded-[var(--radius-sm)] border border-[var(--line)]">
                {job.errorCode && <span className="font-mono-code font-bold text-[var(--out)] mr-2">[{job.errorCode}]</span>}
                {job.complaintText}
              </p>

              <Link
                href={`/t/jobs/${job.id}`}
                className="w-full min-h-[56px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-base border-2 border-[var(--ink)] flex items-center justify-center"
              >
                {job.status === "assigned" ? "Start job" : "Continue job"}
              </Link>
            </div>
          ))}
        </div>
      )}

      {recentDone.length > 0 && (
        <div className="space-y-2.5 pt-4 border-t border-[var(--line)]">
          <h2 className="text-h2 m-0 text-[var(--ink-2)]">Recently Closed</h2>
          {recentDone.map((j) => (
            <Link
              key={j.id}
              href={`/t/jobs/${j.id}`}
              className="block p-4 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--ink)]"
            >
              <div className="flex items-center justify-between text-body-sm">
                <span className="font-semibold">
                  #{j.id} · {j.customerName} ({j.modelNo || j.productType})
                </span>
                <span className="text-[var(--pass)] font-semibold">{j.outcome?.replace(/_/g, " ") || "Done"}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function TechJobWorkspace({ jobId, language }: { jobId: number; language: Language }) {
  const [tab, setTab] = useState<"identify" | "fault" | "diagnose" | "manual" | "parts" | "report">("diagnose");
  const [bundle, setBundle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stopOpen, setStopOpen] = useState(false);
  const [askSeniorOpen, setAskSeniorOpen] = useState(false);
  const [seniorQuestion, setSeniorQuestion] = useState("");
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);

  // Sub-tab states
  const [plateModel, setPlateModel] = useState("KC-18INV-R32");
  const [plateSerial, setPlateSerial] = useState("SN-2025-KC8841");
  const [faultText, setFaultText] = useState("");
  const [faultCode, setFaultCode] = useState("");
  const [candidates, setCandidates] = useState<any[]>([]);
  const [manualQ, setManualQ] = useState("What is the outdoor fan motor winding resistance?");
  const [manualAns, setManualAns] = useState<any>(null);
  const [vanParts, setVanParts] = useState<any[]>([]);
  const [vanStockRows, setVanStockRows] = useState<any[]>([]);
  const [sigData, setSigData] = useState<string | null>(null);
  const [sigName, setSigName] = useState("");
  const [outcome, setOutcome] = useState("fixed_first_time");
  const [chargesNote, setChargesNote] = useState("AMC visit — capacitor replaced");
  const [reportLinks, setReportLinks] = useState<any>(null);

  const loadJob = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<any>(`/jobs/${jobId}`);
      setBundle(data);
      await cacheJobBundle(jobId, data);
      setFaultText(data.job.complaintText || "");
      setFaultCode(data.job.errorCode || "");
      setSigName(data.job.customerName || "");
      if (!data.model) setTab("identify");
      if (data.activeVersion?.nodes?.length > 0 && !currentNodeId) {
        const doneIds = new Set((data.steps || []).map((s: any) => s.nodeId));
        const nextPending = data.activeVersion.nodes.find((n: any) => !doneIds.has(n.id));
        setCurrentNodeId((nextPending ?? data.activeVersion.nodes[0]).id);
      }
    } catch {
      const cached = await getCachedJobBundle(jobId);
      if (cached) {
        setBundle(cached);
        toast.info("Loaded job from offline IndexedDB cache.");
      }
    } finally {
      setLoading(false);
    }
  }, [jobId, currentNodeId]);

  useEffect(() => {
    loadJob();
    apiFetch<{ parts: any[]; myStock: any[] }>("/parts")
      .then((res) => {
        setVanParts(res.parts || []);
        setVanStockRows(res.myStock || []);
      })
      .catch(() => {});
  }, [loadJob]);

  if (loading || !bundle) {
    return <div className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)]">Loading job workspace...</div>;
  }

  const { job, model, safetyGate, certificationCheck, activeVersion, steps = [], partsUsed = [], manuals = [] } = bundle;
  const nodes: any[] = activeVersion?.nodes ?? [];
  const activeNode = nodes.find((n) => n.id === currentNodeId) ?? nodes[0] ?? null;

  const handleIdentify = async (mNo: string, ser: string) => {
    try {
      await apiFetch(`/jobs/${jobId}/identify`, { method: "POST", body: JSON.stringify({ modelNo: mNo, serial: ser }) });
      toast.success(`Identified ${mNo} and cached manual offline.`);
      await loadJob();
      setTab("fault");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleFaultAnalyze = async (textOverride?: string, codeOverride?: string, langOverride?: Language) => {
    const t = textOverride ?? faultText;
    const c = codeOverride ?? faultCode;
    try {
      const res = await apiFetch<{ extracted: any; candidates: any[] }>(`/jobs/${jobId}/fault`, {
        method: "POST",
        body: JSON.stringify({ text: t, errorCode: c || undefined, language: langOverride || language }),
      });
      setCandidates(res.candidates || []);
      if (res.extracted?.stopWarning) {
        toast.error(res.extracted.stopWarning);
        setStopOpen(true);
      } else {
        toast.success(`Found ${res.candidates.length} ranked fault tree(s).`);
      }
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleSelectTree = async (treeId: number) => {
    await apiFetch(`/jobs/${jobId}/select-tree`, { method: "POST", body: JSON.stringify({ treeId }) });
    setCurrentNodeId(null);
    await loadJob();
    setTab("diagnose");
    toast.success("Fault tree loaded.");
  };

  const handleSafetyComplete = async (checkedIds: string[]) => {
    try {
      await apiFetch(`/jobs/${jobId}/safety-gate`, { method: "POST", body: JSON.stringify({ checkedIds }) });
      toast.success("Safety gate recorded. Diagnosis unlocked.");
      await loadJob();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleStepSubmit = async (payload: { answer?: string; readingValue?: number; unit?: string }) => {
    if (!activeNode) return;
    const idempotencyKey = `job-${jobId}-${activeNode.id}-${Date.now()}`;

    if (!navigator.onLine) {
      // Offline execution using shared deterministic runner!
      let nextId: string | undefined;
      if (activeNode.type === "measure" && payload.readingValue != null) {
        const ev = evaluateReading(activeNode, payload.readingValue, payload.unit || activeNode.expected?.unit || "");
        if (!ev.valid) {
          toast.error(ev.reason);
          return;
        }
        nextId = ev.nextNodeId;
      } else {
        nextId = getNextNodeId(activeNode, payload.answer || "done");
      }
      await enqueueOfflineOp({
        idempotencyKey,
        op: "step.record",
        entity: `job:${jobId}`,
        endpoint: `/jobs/${jobId}/steps`,
        method: "POST",
        payload: { nodeId: activeNode.id, ...payload },
      });
      toast.info("Saved offline to IndexedDB queue. Advancing locally.");
      if (nextId) setCurrentNodeId(nextId);
      return;
    }

    try {
      const res = await apiFetch<{ nextNodeId?: string; evaluation?: any }>(`/jobs/${jobId}/steps`, {
        method: "POST",
        body: JSON.stringify({ nodeId: activeNode.id, ...payload, idempotencyKey }),
      });
      if (res.evaluation) {
        toast.info(res.evaluation.reason);
      } else {
        toast.success("Step recorded.");
      }
      if (res.nextNodeId) setCurrentNodeId(res.nextNodeId);
      await loadJob();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleStopConfirm = async (reason: string) => {
    await apiFetch(`/jobs/${jobId}/stop`, { method: "POST", body: JSON.stringify({ reason }) });
    setStopOpen(false);
    toast.error("Job halted. Urgent Ask-a-Senior ticket opened.");
    await loadJob();
  };

  const handleAskSeniorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seniorQuestion.trim()) return;
    await apiFetch("/help", {
      method: "POST",
      body: JSON.stringify({
        jobId,
        question: seniorQuestion,
        context: { modelNo: model?.modelNo, errorCode: job.errorCode, stepsCount: steps.length },
      }),
    });
    setAskSeniorOpen(false);
    setSeniorQuestion("");
    toast.success("Sent to senior technician queue with readings & model context.");
    await loadJob();
  };

  const handleAskManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch("/ask-manual", {
      method: "POST",
      body: JSON.stringify({ question: manualQ, modelFamily: model?.family }),
    });
    setManualAns(res);
  };

  const handleUsePart = async (partId: number) => {
    try {
      await apiFetch(`/jobs/${jobId}/parts`, { method: "POST", body: JSON.stringify({ partId, quantity: 1 }) });
      toast.success("Part logged & deducted from your van stock.");
      await loadJob();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleCloseReport = async () => {
    if (!sigName.trim()) {
      toast.error("Enter customer printed name for sign-off.");
      return;
    }
    const res = await apiFetch(`/jobs/${jobId}/report`, {
      method: "POST",
      body: JSON.stringify({ signatureData: sigData, customerName: sigName, outcome, chargesNote }),
    });
    setReportLinks(res);
    toast.success("Job report signed, closed, and sent via simulated WhatsApp.");
    await loadJob();
  };

  return (
    <div className="space-y-4">
      {/* Job Banner + Permanent One-Tap Ask a Senior & Stop Controls */}
      <div className="p-4 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--ink)] space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-label font-mono-code text-[var(--ink-2)]">
              JOB #{job.id} · {job.customerName} ({job.customerArea})
            </div>
            <div className="font-bold text-lg">{model ? `${model.brandName} ${model.modelNo}` : "Unidentified model"}</div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[var(--surface-2)] text-label font-bold uppercase">
            {job.status.replace(/_/g, " ")}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setAskSeniorOpen(true)}
            className="min-h-[48px] px-3 rounded-[var(--radius-md)] bg-[var(--surface-2)] border-2 border-[var(--ink)] font-bold text-body-sm inline-flex items-center justify-center gap-1.5"
          >
            <Headphones className="w-4 h-4" /> Ask a senior
          </button>
          <button
            type="button"
            onClick={() => setStopOpen(true)}
            className="min-h-[48px] px-3 rounded-[var(--radius-md)] bg-[var(--stop)] text-white font-bold text-body-sm inline-flex items-center justify-center gap-1.5"
          >
            <OctagonAlert className="w-4 h-4" /> Stop · Danger
          </button>
        </div>
      </div>

      {/* Stepper Tabs */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5" role="tablist">
        {[
          { id: "identify", label: "Identify", icon: Camera },
          { id: "fault", label: "Fault", icon: Mic },
          { id: "diagnose", label: "Diagnose", icon: ShieldCheck },
          { id: "manual", label: "Manual", icon: BookOpen },
          { id: "parts", label: "Parts", icon: Wrench },
          { id: "report", label: "Report", icon: FileCheck },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id as any)}
            className={`min-h-[48px] px-2 rounded-[var(--radius-sm)] border text-label font-bold flex items-center justify-center gap-1 ${
              tab === t.id
                ? "bg-[var(--primary)] text-[var(--on-primary)] border-[var(--ink)]"
                : "bg-[var(--surface)] text-[var(--ink-2)] border-[var(--line)]"
            }`}
          >
            <t.icon className="w-4 h-4 shrink-0" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: IDENTIFY */}
      {tab === "identify" && (
        <div className="space-y-4">
          {model && (
            <ModelPlate
              brand={model.brandName}
              modelNo={model.modelNo}
              serial={job.serial}
              productType={model.productType}
              specs={model.specs}
            />
          )}
          <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-4">
            <h2 className="text-h2 m-0">Scan rating plate or choose demo fixture</h2>
            <div className="grid sm:grid-cols-2 gap-2">
              {SAMPLE_PLATES.map((sp) => (
                <button
                  key={sp.modelNo}
                  type="button"
                  onClick={() => {
                    setPlateModel(sp.modelNo);
                    setPlateSerial(sp.serial);
                    handleIdentify(sp.modelNo, sp.serial);
                  }}
                  className="min-h-[52px] p-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)] text-left"
                >
                  <div className="font-semibold text-body-sm">{sp.label}</div>
                  <div className="text-label font-mono-code text-[var(--ink-2)]">{sp.serial}</div>
                </button>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--line)]">
              <input
                value={plateModel}
                onChange={(e) => setPlateModel(e.target.value)}
                placeholder="Model number"
                className="h-12 px-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)] font-mono-code"
              />
              <input
                value={plateSerial}
                onChange={(e) => setPlateSerial(e.target.value)}
                placeholder="Serial number"
                className="h-12 px-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)] font-mono-code"
              />
            </div>
            <button
              type="button"
              onClick={() => handleIdentify(plateModel, plateSerial)}
              className="w-full min-h-[56px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
            >
              Confirm model &amp; cache manual offline
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: FAULT INTAKE */}
      {tab === "fault" && (
        <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-4">
          <h2 className="text-h2 m-0">Describe the fault (Kannada, Hindi or English)</h2>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_VOICES.map((sv) => (
              <button
                key={sv.label}
                type="button"
                onClick={() => {
                  setFaultText(sv.text);
                  setFaultCode(sv.code);
                  handleFaultAnalyze(sv.text, sv.code, sv.lang);
                }}
                className="h-10 px-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)] text-label font-semibold"
              >
                Use sample voice: {sv.label}
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={faultText}
            onChange={(e) => setFaultText(e.target.value)}
            placeholder="Speak or type what the customer reported..."
            className="w-full p-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
          />
          <div className="flex gap-2">
            <input
              value={faultCode}
              onChange={(e) => setFaultCode(e.target.value)}
              placeholder="Error code (e.g. E6)"
              className="w-40 h-12 px-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)] font-mono-code uppercase"
            />
            <button
              type="button"
              onClick={() => handleFaultAnalyze()}
              className="flex-1 min-h-[48px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
            >
              Match candidate fault trees
            </button>
          </div>

          {candidates.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-[var(--line)]">
              <div className="text-label uppercase text-[var(--ink-2)]">Ranked Candidate Trees</div>
              {candidates.map((c) => (
                <div key={c.tree.id} className="p-4 rounded-[var(--radius-md)] bg-[var(--bg)] border border-[var(--line)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{c.tree.title}</span>
                    <span className="px-2 py-0.5 rounded bg-[var(--primary)] text-[var(--on-primary)] text-label font-mono-code font-bold">
                      {c.score}% match
                    </span>
                  </div>
                  <div className="text-body-sm text-[var(--ink-2)]">{c.reasons.join(" · ")}</div>
                  <button
                    type="button"
                    onClick={() => handleSelectTree(c.tree.id)}
                    className="min-h-[44px] px-4 rounded-[var(--radius-sm)] bg-[var(--surface)] border-2 border-[var(--ink)] font-bold text-body-sm"
                  >
                    Run this fault tree
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GUIDED DIAGNOSIS */}
      {tab === "diagnose" && (
        <div className="space-y-4">
          {!job.safetyGateCompletedAt && safetyGate ? (
            <SafetyGate
              title={safetyGate.title}
              steps={safetyGate.steps}
              language={language}
              certificationBlocked={certificationCheck && !certificationCheck.allowed ? certificationCheck.reason : null}
              onComplete={handleSafetyComplete}
              onEscalate={() => setAskSeniorOpen(true)}
            />
          ) : !activeNode ? (
            <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
              <p className="m-0">No fault tree selected yet. Describe the fault to pick a candidate tree.</p>
              <button
                type="button"
                onClick={() => setTab("fault")}
                className="min-h-[52px] px-5 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
              >
                Go to Fault Intake
              </button>
            </div>
          ) : (
            <div className="p-5 sm:p-6 rounded-[var(--radius-lg)] bg-[var(--surface)] border-2 border-[var(--ink)] shadow-[var(--shadow-1)] space-y-4">
              {activeNode.warning && (
                <div className="p-3.5 rounded-[var(--radius-sm)] border-2 border-[var(--stop)] text-[var(--stop)] text-body-sm font-bold flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{activeNode.warning}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-label uppercase font-mono-code text-[var(--ink-2)]">
                  {activeNode.type.toUpperCase()} STEP
                </span>
                <button
                  type="button"
                  onClick={() => setTab("manual")}
                  className="text-label text-[var(--link)] underline font-semibold"
                >
                  {activeNode.manualRef.manualTitle} · p. {activeNode.manualRef.page}
                </button>
              </div>

              <h2 className="text-step text-[var(--ink)] m-0">
                {activeNode.title[language] || activeNode.title.en}
              </h2>
              <p className="text-base text-[var(--ink)] m-0">
                {activeNode.instruction[language] || activeNode.instruction.en}
              </p>

              <div className="p-3.5 rounded-[var(--radius-sm)] bg-[var(--surface-2)] border-l-4 border-[var(--link)] text-body-sm text-[var(--ink-2)]">
                <strong>Manual excerpt (p. {activeNode.manualRef.page}):</strong> {activeNode.manualRef.excerpt}
              </div>

              {activeNode.type === "check" && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleStepSubmit({ answer: "yes" })}
                    className="min-h-[64px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-lg border-2 border-[var(--ink)]"
                  >
                    Yes — Spins freely
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepSubmit({ answer: "no" })}
                    className="min-h-[64px] rounded-[var(--radius-md)] bg-[var(--surface)] text-[var(--ink)] font-bold text-lg border-2 border-[var(--ink)]"
                  >
                    No — Seized / Jammed
                  </button>
                </div>
              )}

              {activeNode.type === "measure" && activeNode.expected && (
                <ReadingInput
                  min={activeNode.expected.min}
                  max={activeNode.expected.max}
                  unit={activeNode.expected.unit}
                  manualPage={activeNode.manualRef.page}
                  onSubmit={(val, unit) => handleStepSubmit({ readingValue: val, unit })}
                />
              )}

              {activeNode.type === "fix" && (
                <div className="space-y-3 pt-2">
                  <div className="p-3.5 rounded-[var(--radius-md)] border-2 border-[var(--pass)] text-[var(--pass)] font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Root cause isolated! Recommended part: {activeNode.partNos?.join(", ") || "Adjustment"}</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await handleStepSubmit({ answer: "fix_confirmed" });
                      setTab("parts");
                    }}
                    className="w-full min-h-[64px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-lg border-2 border-[var(--ink)]"
                  >
                    Log replacement part from van stock
                  </button>
                </div>
              )}

              {activeNode.type === "escalate" && (
                <button
                  type="button"
                  onClick={() => setAskSeniorOpen(true)}
                  className="w-full min-h-[64px] rounded-[var(--radius-md)] bg-[var(--out)] text-white font-bold text-lg border-2 border-[var(--ink)]"
                >
                  Open Ask a Senior with readings
                </button>
              )}
            </div>
          )}

          {/* Completed steps timeline */}
          {steps.length > 0 && (
            <div className="p-4 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-2">
              <div className="text-label uppercase text-[var(--ink-2)]">Steps Completed ({steps.length})</div>
              {steps.map((s: any) => (
                <div key={s.id} className="text-body-sm flex items-center justify-between gap-2 py-1.5 border-b border-[var(--line)] last:border-0">
                  <span className="font-medium">{s.instruction}</span>
                  <span className={s.inRange === false ? "text-[var(--out)] font-bold" : "text-[var(--pass)] font-bold"}>
                    {s.readingValue != null ? `${s.readingValue} ${s.unit}` : s.answer || "Done"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: MANUAL & ASK THE MANUAL */}
      {tab === "manual" && (
        <div className="space-y-4">
          <form onSubmit={handleAskManual} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--ink)] space-y-3">
            <h2 className="text-h2 m-0">Ask the manual (grounded — zero guessing)</h2>
            <div className="flex gap-2">
              <input
                value={manualQ}
                onChange={(e) => setManualQ(e.target.value)}
                placeholder="e.g. What is the fan motor winding resistance?"
                className="flex-1 min-h-[48px] px-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
              />
              <button
                type="submit"
                className="min-h-[48px] px-5 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
              >
                Ask
              </button>
            </div>
            {manualAns && (
              <div className="p-4 rounded-[var(--radius-sm)] bg-[var(--bg)] border border-[var(--line)] space-y-2">
                <p className="font-semibold text-[var(--ink)] m-0">{manualAns.answer}</p>
                {manualAns.citations?.map((c: any, idx: number) => (
                  <div key={idx} className="text-label text-[var(--link)]">
                    Source: {c.manualTitle} · {c.section} (p. {c.page})
                  </div>
                ))}
              </div>
            )}
          </form>

          <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
            <h3 className="text-h2 m-0">Cached Manuals for this Model</h3>
            {manuals.map((m: any) => (
              <div key={m.id} className="flex items-center justify-between gap-2 p-3 rounded-[var(--radius-sm)] bg-[var(--bg)] border border-[var(--line)]">
                <div>
                  <div className="font-semibold text-body-sm">{m.title}</div>
                  <div className="text-label text-[var(--ink-2)]">{m.pages} pages · {m.rightsNote}</div>
                </div>
                <a
                  href={m.filePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-3 rounded-[var(--radius-sm)] border border-[var(--ink)] bg-[var(--surface)] font-semibold text-label inline-flex items-center gap-1"
                >
                  Open PDF <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: PARTS FROM VAN */}
      {tab === "parts" && (
        <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-4">
          <h2 className="text-h2 m-0">Pick replacement part from your van</h2>
          {partsUsed.length > 0 && (
            <div className="p-3.5 rounded-[var(--radius-sm)] bg-[var(--bg)] border border-[var(--pass)] space-y-1">
              <div className="text-label font-bold text-[var(--pass)]">Parts logged on this job</div>
              {partsUsed.map((u: any) => (
                <div key={u.id} className="text-body-sm">
                  {u.part?.partNo} — {u.part?.name} (Qty {u.quantity}, Serial {u.serial})
                </div>
              ))}
            </div>
          )}
          <div className="space-y-2.5">
            {vanParts.map((p) => {
              const st = vanStockRows.find((s) => s.partId === p.id);
              const qty = st?.quantity ?? 0;
              return (
                <div key={p.id} className="p-3.5 rounded-[var(--radius-sm)] bg-[var(--bg)] border border-[var(--line)] flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-body-sm">{p.name}</div>
                    <div className="text-label font-mono-code text-[var(--ink-2)]">
                      {p.partNo} · ₹{p.priceInr} · In van: <strong>{qty}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={qty <= 0}
                    onClick={() => handleUsePart(p.id)}
                    className="min-h-[44px] px-4 rounded-[var(--radius-sm)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border border-[var(--ink)] disabled:opacity-40"
                  >
                    Use 1
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: REPORT & CUSTOMER SIGNATURE */}
      {tab === "report" && (
        <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--ink)] space-y-4">
          <h2 className="text-h2 m-0">Close job &amp; generate signed report</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-label block mb-1">Job outcome</label>
              <select
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                className="w-full h-12 px-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
              >
                <option value="fixed_first_time">Fixed first time</option>
                <option value="fixed_after_revisit">Fixed after revisit</option>
                <option value="not_fixed">Not fixed</option>
                <option value="replaced_unit">Replaced unit</option>
              </select>
            </div>
            <div>
              <label className="text-label block mb-1">Company charges note (collected outside Mestri)</label>
              <input
                value={chargesNote}
                onChange={(e) => setChargesNote(e.target.value)}
                className="w-full h-12 px-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
              />
            </div>
          </div>

          <SignaturePad
            defaultName={sigName}
            onChange={(data, n) => {
              setSigData(data);
              setSigName(n);
            }}
          />

          <button
            type="button"
            onClick={handleCloseReport}
            className="w-full min-h-[64px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-lg border-2 border-[var(--ink)] inline-flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" /> Sign, close job &amp; send report
          </button>

          {(reportLinks || bundle.report) && (
            <div className="p-4 rounded-[var(--radius-md)] bg-[var(--bg)] border-2 border-[var(--pass)] space-y-2.5">
              <div className="font-bold text-[var(--pass)]">Report &amp; Warranty Pack Ready</div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`/api/v1/jobs/${jobId}/report.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 rounded-[var(--radius-sm)] bg-[var(--surface)] border-2 border-[var(--ink)] font-bold text-body-sm inline-flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Download PDF Report
                </a>
                <a
                  href={`/api/v1/jobs/${jobId}/warranty-pack.zip`}
                  className="min-h-[44px] px-4 rounded-[var(--radius-sm)] bg-[var(--surface)] border-2 border-[var(--ink)] font-bold text-body-sm inline-flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Download Warranty Pack (.zip)
                </a>
                {(reportLinks?.shareUrl || bundle.report?.shareToken) && (
                  <Link
                    href={reportLinks?.shareUrl || `/report/${bundle.report.shareToken}`}
                    className="min-h-[44px] px-4 rounded-[var(--radius-sm)] bg-[var(--primary)] text-[var(--on-primary)] border-2 border-[var(--ink)] font-bold text-body-sm inline-flex items-center gap-1.5"
                  >
                    Open Customer Link <ExternalLink className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Ask a Senior Modal */}
      {askSeniorOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleAskSeniorSubmit}
            className="w-full max-w-md p-5 rounded-[var(--radius-lg)] bg-[var(--surface)] border-2 border-[var(--ink)] space-y-4"
          >
            <h2 className="text-h2 m-0">Ask a senior technician</h2>
            <p className="text-body-sm text-[var(--ink-2)] m-0">
              Mestri automatically attaches model <strong>{model?.modelNo || "current unit"}</strong>, error code <strong>{job.errorCode || "N/A"}</strong>, and your {steps.length} recorded step(s).
            </p>
            <textarea
              rows={3}
              required
              value={seniorQuestion}
              onChange={(e) => setSeniorQuestion(e.target.value)}
              placeholder="What do you need the senior to check?"
              className="w-full p-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setAskSeniorOpen(false)} className="flex-1 h-12 rounded-[var(--radius-md)] border border-[var(--line)] font-semibold">
                Cancel
              </button>
              <button type="submit" className="flex-1 h-12 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]">
                Send request
              </button>
            </div>
          </form>
        </div>
      )}

      <StopBanner open={stopOpen} language={language} onClose={() => setStopOpen(false)} onConfirmStop={handleStopConfirm} />
    </div>
  );
}

function TechVanView() {
  const [data, setData] = useState<{ parts: any[]; myStock: any[] }>({ parts: [], myStock: [] });
  useEffect(() => {
    apiFetch<{ parts: any[]; myStock: any[] }>("/parts").then(setData).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-h1 m-0">My Van Stock</h1>
      <div className="space-y-2.5">
        {data.myStock.map((s) => {
          const p = data.parts.find((x) => x.id === s.partId);
          if (!p) return null;
          const low = s.quantity <= s.reorderLevel;
          return (
            <div key={s.id} className="p-4 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between">
              <div>
                <div className="font-bold">{p.name}</div>
                <div className="text-label font-mono-code text-[var(--ink-2)]">{p.partNo} · ₹{p.priceInr}</div>
              </div>
              <div className={`px-3 py-1 rounded-full text-label font-bold ${low ? "bg-[var(--out)] text-white" : "bg-[var(--surface-2)] text-[var(--ink)]"}`}>
                Qty: {s.quantity} {low ? "· Low" : ""}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TechHelpView() {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => {
    apiFetch<{ helpRequests: any[] }>("/help").then((r) => setList(r.helpRequests || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-h1 m-0">Ask a Senior Threads</h1>
      {list.length === 0 ? (
        <div className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] text-body-sm text-[var(--ink-2)]">
          No active help requests. Tap &ldquo;Ask a senior&rdquo; on any job screen if you need backup.
        </div>
      ) : (
        list.map((hr) => (
          <div key={hr.id} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--ink)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label font-mono-code">JOB #{hr.jobId}</span>
              <span className={`px-2.5 py-0.5 rounded-full text-label font-bold ${hr.urgent ? "bg-[var(--stop)] text-white" : "bg-[var(--surface-2)]"}`}>
                {hr.urgent ? "URGENT · " : ""}{hr.status}
              </span>
            </div>
            <p className="font-semibold m-0">{hr.question}</p>
            {hr.answer && (
              <div className="p-3.5 rounded-[var(--radius-sm)] bg-[var(--bg)] border-l-4 border-[var(--pass)] space-y-2">
                <div className="text-label font-bold text-[var(--pass)]">Reply from {hr.seniorName || "Senior"}</div>
                <p className="text-body-sm m-0">{hr.answer}</p>
                {Array.isArray(hr.annotations) && hr.annotations.length > 0 && (
                  <PhotoAnnotator annotations={hr.annotations} readOnly />
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

function TechProfileView({
  user,
  onChangeLang,
  onLockPin,
  onLogout,
}: {
  user: any;
  onChangeLang: (l: Language) => Promise<void>;
  onLockPin: () => void;
  onLogout: () => Promise<void>;
}) {
  return (
    <div className="space-y-5">
      <h1 className="text-h1 m-0">Technician Profile</h1>
      <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <div className="font-bold text-lg">{user.name}</div>
        <div className="text-body-sm text-[var(--ink-2)] font-mono-code">{user.email}</div>
        <div>
          <div className="text-label text-[var(--ink-2)] mb-1">Recorded Certifications</div>
          <div className="flex flex-wrap gap-2">
            {user.certifications?.length > 0 ? (
              user.certifications.map((c: string) => (
                <span key={c} className="px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--pass)] text-white text-label font-bold">
                  {c.replace(/_/g, " ")}
                </span>
              ))
            ) : (
              <span className="text-body-sm text-[var(--ink-2)]">Standard electrical safety only</span>
            )}
          </div>
        </div>
      </div>

      <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
        <div className="text-label font-bold">Guidance Language</div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { code: "en", label: "English" },
            { code: "kn", label: "ಕನ್ನಡ" },
            { code: "hi", label: "हिन्दी" },
          ].map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => onChangeLang(l.code as Language).then(() => toast.success(`Language set to ${l.label}`))}
              className={`min-h-[48px] rounded-[var(--radius-sm)] border-2 font-bold ${
                user.language === l.code
                  ? "bg-[var(--primary)] text-[var(--on-primary)] border-[var(--ink)]"
                  : "bg-[var(--bg)] border-[var(--line)]"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onLockPin}
          className="min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--ink)] bg-[var(--surface)] font-bold inline-flex items-center justify-center gap-2"
        >
          <Lock className="w-4 h-4" /> Lock with PIN
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--stop)] text-[var(--stop)] bg-[var(--surface)] font-bold inline-flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>

      {/* Section 14.3: Credit allowed ONLY on Profile/About in Technician App, never on job screens */}
      <div className="pt-4 border-t border-[var(--line)]">
        <Credit compact />
      </div>
    </div>
  );
}
