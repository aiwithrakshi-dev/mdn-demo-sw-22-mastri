/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Briefcase,
  Cpu,
  BookOpen,
  GitBranch,
  Headphones,
  Package,
  BarChart3,
  Activity,
  Palette,
  Settings,
  Info,
  Shield,
  LogOut,
  CheckCircle2,
  Download,
  RefreshCw,
  Plus,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/api";
import { MestriLogo, Credit, WhatsAppButton, ThemeToggle } from "@/components/mestri/Brand";
import { ModelPlate } from "@/components/mestri/ModelPlate";
import { SafetyGate } from "@/components/mestri/SafetyGate";
import { ReadingInput } from "@/components/mestri/ReadingInput";
import { PhotoAnnotator, type PhotoAnnotation } from "@/components/mestri/PhotoAnnotator";
import { OfflineChip } from "@/components/mestri/OfflineChip";
import { toast } from "sonner";

export default function ConsoleApp() {
  const { user, company, loading, logout } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !user) setLocation("/login");
  }, [loading, user, setLocation]);

  if (loading || !user) {
    return <div className="min-h-screen bg-[var(--bg)] p-6">Loading Mestri Console...</div>;
  }

  const isAdminRoute = location.startsWith("/admin");

  const navItems = isAdminRoute
    ? [{ href: "/admin", label: "Platform Overview", icon: Shield }]
    : [
        { href: "/console", label: "Today", icon: LayoutDashboard },
        { href: "/console/jobs", label: "Jobs & Dispatch", icon: Briefcase },
        { href: "/console/models", label: "Models", icon: Cpu },
        { href: "/console/manuals", label: "Manuals", icon: BookOpen },
        { href: "/console/trees", label: "Fault Trees", icon: GitBranch },
        { href: "/console/help", label: "Ask a Senior", icon: Headphones },
        { href: "/console/parts", label: "Parts & Vans", icon: Package },
        { href: "/console/insights", label: "Insights", icon: BarChart3 },
        { href: "/console/activity", label: "Activity", icon: Activity },
        { href: "/console/design-system", label: "Style Guide", icon: Palette },
        { href: "/console/settings", label: "Settings", icon: Settings },
        { href: "/console/about", label: "About", icon: Info },
      ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 shrink-0 bg-[var(--surface)] border-b md:border-b-0 md:border-r border-[var(--line)] flex flex-col justify-between">
        <div>
          <div className="p-4 border-b border-[var(--line)] flex items-center justify-between">
            <Link href={isAdminRoute ? "/admin" : "/console"}>
              <MestriLogo size={28} />
            </Link>
            <ThemeToggle />
          </div>
          <div className="px-4 py-2.5 bg-[var(--surface-2)] border-b border-[var(--line)] text-label">
            <div className="font-bold truncate">{company?.name || "Platform Admin"}</div>
            <div className="text-[var(--ink-2)] truncate">
              {user.name} · {user.role.replace(/_/g, " ")}
            </div>
          </div>
          <nav className="p-2 flex md:flex-col gap-1 overflow-x-auto" aria-label="Console navigation">
            {navItems.map((item) => {
              const active = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--radius-sm)] text-body-sm font-semibold whitespace-nowrap ${
                    active
                      ? "bg-[var(--primary)] text-[var(--on-primary)] border border-[var(--ink)]"
                      : "text-[var(--ink-2)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {user.role !== "platform_admin" && (
              <Link
                href="/t"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--radius-sm)] text-body-sm font-semibold text-[var(--link)] hover:bg-[var(--surface-2)] whitespace-nowrap"
              >
                <Briefcase className="w-4 h-4 shrink-0" />
                <span>Open Tech PWA</span>
              </Link>
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-[var(--line)] space-y-3">
          <button
            type="button"
            onClick={async () => {
              await logout();
              setLocation("/login");
            }}
            className="w-full h-10 px-3 rounded-[var(--radius-sm)] border border-[var(--line)] text-body-sm font-semibold flex items-center justify-center gap-2 hover:bg-[var(--surface-2)]"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
          <Credit compact showContact={false} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full p-5 sm:p-8 space-y-6 overflow-x-hidden">
        {isAdminRoute ? (
          <PlatformAdminView />
        ) : location === "/console/jobs" || location === "/console/dispatch" ? (
          <ConsoleJobsView role={user.role} />
        ) : location === "/console/models" ? (
          <ConsoleModelsView />
        ) : location === "/console/manuals" ? (
          <ConsoleManualsView role={user.role} />
        ) : location === "/console/trees" ? (
          <ConsoleTreesView user={user} />
        ) : location === "/console/help" ? (
          <ConsoleHelpQueueView role={user.role} />
        ) : location === "/console/parts" || location === "/console/vans" ? (
          <ConsolePartsView />
        ) : location === "/console/insights" ? (
          <ConsoleInsightsView />
        ) : location === "/console/activity" ? (
          <ConsoleActivityView />
        ) : location === "/console/design-system" ? (
          <LivingStyleGuideView />
        ) : location === "/console/settings" ? (
          <ConsoleSettingsView role={user.role} company={company} />
        ) : location === "/console/about" ? (
          <ConsoleAboutView />
        ) : (
          <ConsoleTodayView />
        )}
      </main>
    </div>
  );
}

function ConsoleTodayView() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [help, setHelp] = useState<any[]>([]);
  const [insights, setInsights] = useState<any>(null);

  useEffect(() => {
    apiFetch<{ jobs: any[] }>("/jobs").then((r) => setJobs(r.jobs || [])).catch(() => {});
    apiFetch<{ helpRequests: any[] }>("/help").then((r) => setHelp(r.helpRequests || [])).catch(() => {});
    apiFetch("/insights").then(setInsights).catch(() => {});
  }, []);

  const openHelp = help.filter((h) => h.status === "open");
  const active = jobs.filter((j) => j.status !== "done");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 m-0">Operations Today</h1>
          <p className="text-body-sm text-[var(--ink-2)] m-0">Live job board, senior help queue, and first-time-fix metrics</p>
        </div>
        <Link
          href="/console/jobs"
          className="h-10 px-4 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-body-sm border-2 border-[var(--ink)] inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Dispatch job
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Jobs Today", val: active.length, accent: "text-[var(--ink)]" },
          { label: "Needs Senior Queue", val: openHelp.length, accent: openHelp.length > 0 ? "text-[var(--stop)]" : "text-[var(--pass)]" },
          { label: "First-Time Fix Rate", val: `${insights?.kpis?.firstTimeFixRate ?? 79}%`, accent: "text-[var(--pass)]" },
          { label: "Avg Time on Site", val: `${insights?.kpis?.avgTimeOnSiteMin ?? 41} min`, accent: "text-[var(--ink)]" },
        ].map((k) => (
          <div key={k.label} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)]">
            <div className="text-label text-[var(--ink-2)]">{k.label}</div>
            <div className={`text-reading mt-1 ${k.accent}`}>{k.val}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
          <h2 className="text-h2 m-0">Active Field Jobs</h2>
          <div className="space-y-2.5">
            {active.slice(0, 8).map((j) => (
              <div key={j.id} className="p-3.5 rounded-[var(--radius-sm)] bg-[var(--bg)] border border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-body-sm">
                    #{j.id} · {j.customerName} ({j.customerArea})
                  </div>
                  <div className="text-label text-[var(--ink-2)]">
                    {j.modelNo || j.productType} · Tech: <strong>{j.technicianName}</strong>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--line)] text-label font-bold uppercase">
                  {j.status.replace(/_/g, " ")}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-h2 m-0">Needs Senior</h2>
            <Link href="/console/help" className="text-label text-[var(--link)] underline">Open queue</Link>
          </div>
          {openHelp.length === 0 ? (
            <p className="text-body-sm text-[var(--ink-2)]">No waiting escalations.</p>
          ) : (
            openHelp.map((h) => (
              <div key={h.id} className="p-3.5 rounded-[var(--radius-sm)] bg-[var(--bg)] border-l-4 border-[var(--stop)] space-y-1">
                <div className="text-label font-bold">{h.askedByName} · Job #{h.jobId}</div>
                <p className="text-body-sm m-0">{h.question}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ConsoleJobsView({ role }: { role: string }) {
  const [jobs, setJobs] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ customerName: "", customerArea: "Vijayanagar", productType: "split_ac", complaintText: "", technicianId: "" });

  const load = useCallback(() => {
    apiFetch<{ jobs: any[] }>("/jobs").then((r) => setJobs(r.jobs || [])).catch(() => {});
    apiFetch<{ team: any[] }>("/team").then((r) => setTeam(r.team || [])).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch("/jobs", { method: "POST", body: JSON.stringify(form) });
    toast.success("Job created and assigned.");
    setCreating(false);
    setForm({ customerName: "", customerArea: "Vijayanagar", productType: "split_ac", complaintText: "", technicianId: "" });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-h1 m-0">Jobs &amp; Dispatch</h1>
        {["company_admin", "dispatcher", "senior_tech"].includes(role) && (
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="h-10 px-4 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
          >
            {creating ? "Close form" : "New job"}
          </button>
        )}
      </div>

      {creating && (
        <form onSubmit={handleCreate} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--ink)] grid sm:grid-cols-2 gap-3">
          <input required placeholder="Customer name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="h-10 px-3 rounded border border-[var(--line)] bg-[var(--bg)]" />
          <input required placeholder="Area" value={form.customerArea} onChange={(e) => setForm({ ...form, customerArea: e.target.value })} className="h-10 px-3 rounded border border-[var(--line)] bg-[var(--bg)]" />
          <select value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })} className="h-10 px-3 rounded border border-[var(--line)] bg-[var(--bg)]">
            <option value="split_ac">Split AC</option>
            <option value="refrigerator">Refrigerator</option>
            <option value="solar_inverter">Solar Inverter</option>
            <option value="ev_charger">EV Charger</option>
          </select>
          <select value={form.technicianId} onChange={(e) => setForm({ ...form, technicianId: e.target.value })} className="h-10 px-3 rounded border border-[var(--line)] bg-[var(--bg)]">
            <option value="">Select technician...</option>
            {team.filter((t) => t.role === "technician" || t.role === "senior_tech").map((t) => (
              <option key={t.id} value={t.id}>{t.name} ({t.language})</option>
            ))}
          </select>
          <input required placeholder="Complaint description" value={form.complaintText} onChange={(e) => setForm({ ...form, complaintText: e.target.value })} className="sm:col-span-2 h-10 px-3 rounded border border-[var(--line)] bg-[var(--bg)]" />
          <button type="submit" className="sm:col-span-2 h-11 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]">
            Create &amp; assign job
          </button>
        </form>
      )}

      <div className="rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] overflow-x-auto">
        <table className="w-full text-left border-collapse text-body-sm">
          <thead>
            <tr className="border-b border-[var(--line)] bg-[var(--surface-2)]">
              <th className="p-3">ID</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Model / Type</th>
              <th className="p-3">Technician</th>
              <th className="p-3">Status</th>
              <th className="p-3">Report / Pack</th>
            </tr>
          </thead>
          <tbody>
            {jobs.slice(0, 25).map((j) => (
              <tr key={j.id} className="border-b border-[var(--line)] last:border-0">
                <td className="p-3 font-mono-code font-bold">#{j.id}</td>
                <td className="p-3">
                  <div className="font-semibold">{j.customerName}</div>
                  <div className="text-label text-[var(--ink-2)]">{j.customerArea}</div>
                </td>
                <td className="p-3 font-mono-code">{j.modelNo || j.productType}</td>
                <td className="p-3">{j.technicianName}</td>
                <td className="p-3 font-semibold uppercase text-label">{j.status.replace(/_/g, " ")}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <a href={`/api/v1/jobs/${j.id}/report.pdf`} target="_blank" rel="noopener noreferrer" className="text-[var(--link)] underline inline-flex items-center gap-1">
                      <Download className="w-3.5 h-3.5" /> PDF
                    </a>
                    <a href={`/api/v1/jobs/${j.id}/warranty-pack.zip`} className="text-[var(--link)] underline">
                      ZIP
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ConsoleModelsView() {
  const [data, setData] = useState<{ models: any[] }>({ models: [] });
  useEffect(() => {
    apiFetch<{ models: any[] }>("/models").then(setData).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <h1 className="text-h1 m-0">Product Models ({data.models.length})</h1>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {data.models.slice(0, 18).map((m) => (
          <ModelPlate
            key={m.id}
            brand={m.brandName}
            modelNo={m.modelNo}
            productType={m.productType}
            specs={m.specs}
            compact
          />
        ))}
      </div>
    </div>
  );
}

function ConsoleManualsView({ role }: { role: string }) {
  const [data, setData] = useState<{ manuals: any[]; errorCodes: any[]; specValues: any[] }>({ manuals: [], errorCodes: [], specValues: [] });
  const [title, setTitle] = useState("");
  const [family, setFamily] = useState("KC-18INV");
  const [rights, setRights] = useState(false);

  const load = useCallback(() => {
    apiFetch<any>("/manuals").then(setData).catch(() => {});
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/manuals", {
        method: "POST",
        body: JSON.stringify({ title, modelFamily: family, productType: "split_ac", rightsConfirmed: rights }),
      });
      toast.success("Manual queued for ingestion review.");
      setTitle("");
      setRights(false);
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const approve = async (id: number) => {
    await apiFetch(`/manuals/${id}/approve`, { method: "POST" });
    toast.success("Manual approved and marked ready for field caching.");
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-h1 m-0">Service Manuals Library</h1>

      {["company_admin", "senior_tech"].includes(role) && (
        <form onSubmit={upload} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
          <h2 className="text-h2 m-0">Upload company service manual</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Manual title (e.g. Kaveri Cool KC-24INV Rev 2)" className="h-10 px-3 rounded border border-[var(--line)] bg-[var(--bg)]" />
            <input required value={family} onChange={(e) => setFamily(e.target.value)} placeholder="Model family" className="h-10 px-3 rounded border border-[var(--line)] bg-[var(--bg)] font-mono-code" />
          </div>
          <label className="flex items-center gap-2 text-body-sm font-medium">
            <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} />
            I confirm our company has the legal right to use this service manual privately in Mestri.
          </label>
          <button type="submit" className="h-10 px-5 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]">
            Ingest manual
          </button>
        </form>
      )}

      <div className="space-y-3">
        {data.manuals.map((m) => (
          <div key={m.id} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-bold">{m.title}</div>
              <div className="text-body-sm text-[var(--ink-2)]">
                Family: <span className="font-mono-code">{m.modelFamily}</span> · {m.pages} pages · {m.rightsNote}
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className={`px-2.5 py-1 rounded-full text-label font-bold uppercase ${m.status === "ready" ? "bg-[var(--pass)] text-white" : "bg-[var(--out)] text-white"}`}>
                {m.status}
              </span>
              {m.status === "review" && ["company_admin", "senior_tech"].includes(role) && (
                <button
                  type="button"
                  onClick={() => approve(m.id)}
                  className="h-9 px-3.5 rounded-[var(--radius-sm)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border border-[var(--ink)] text-label"
                >
                  Approve extracted tables
                </button>
              )}
              <a href={m.filePath} target="_blank" rel="noopener noreferrer" className="h-9 px-3 rounded-[var(--radius-sm)] border border-[var(--line)] text-label font-semibold inline-flex items-center">
                PDF
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConsoleTreesView({ user }: { user: any }) {
  const [trees, setTrees] = useState<any[]>([]);
  const load = useCallback(() => {
    apiFetch<{ trees: any[] }>("/trees").then((r) => setTrees(r.trees || [])).catch(() => {});
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const publishVersion = async (treeId: number, versionId: number) => {
    try {
      await apiFetch(`/trees/${treeId}/publish/${versionId}`, { method: "POST" });
      toast.success("Tree version approved and published to technicians!");
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-h1 m-0">Fault Trees &amp; Second-Person Approval</h1>
        <p className="text-body-sm text-[var(--ink-2)] m-0">
          Every node cites its manual page. Authors cannot approve their own edits — a second senior or company admin must publish.
        </p>
      </div>
      <div className="space-y-4">
        {trees.map((t) => (
          <div key={t.id} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-label font-mono-code text-[var(--ink-2)]">
                  {t.modelFamily} · {t.symptomOrCode}
                </span>
                <h2 className="text-h2 m-0">{t.title}</h2>
              </div>
            </div>
            <div className="space-y-2">
              {t.versions.map((v: any) => (
                <div key={v.id} className="p-3.5 rounded-[var(--radius-sm)] bg-[var(--bg)] border border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-body-sm">
                      v{v.version} · {v.status.toUpperCase()} ({v.nodes.length} nodes)
                    </div>
                    <div className="text-label text-[var(--ink-2)]">
                      {v.changeNote} · Author: {v.authorName} {v.approverName ? `· Approved by ${v.approverName}` : ""}
                    </div>
                  </div>
                  {v.status === "in_review" && ["company_admin", "senior_tech"].includes(user.role) && (
                    <button
                      type="button"
                      onClick={() => publishVersion(t.id, v.id)}
                      className="h-9 px-4 rounded-[var(--radius-sm)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border border-[var(--ink)] text-label"
                    >
                      Approve &amp; Publish
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConsoleHelpQueueView({ role }: { role: string }) {
  const [list, setList] = useState<any[]>([]);
  const [replyText, setReplyText] = useState<Record<number, string>>({});
  const [annotations, setAnnotations] = useState<Record<number, PhotoAnnotation[]>>({});

  const load = useCallback(() => {
    apiFetch<{ helpRequests: any[] }>("/help").then((r) => setList(r.helpRequests || [])).catch(() => {});
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const sendReply = async (id: number) => {
    const answer = replyText[id];
    if (!answer?.trim()) return;
    await apiFetch(`/help/${id}/answer`, {
      method: "POST",
      body: JSON.stringify({ answer, annotations: annotations[id] || [] }),
    });
    toast.success("Annotated reply sent to technician.");
    load();
  };

  return (
    <div className="space-y-5">
      <h1 className="text-h1 m-0">Ask a Senior Queue</h1>
      {list.map((hr) => (
        <div key={hr.id} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--ink)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="font-bold">
              Job #{hr.jobId} · Asked by {hr.askedByName}
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-label font-bold uppercase ${hr.urgent ? "bg-[var(--stop)] text-white" : "bg-[var(--surface-2)]"}`}>
              {hr.urgent ? "URGENT · " : ""}{hr.status}
            </span>
          </div>
          <p className="m-0 font-medium">{hr.question}</p>

          {hr.status === "open" && ["senior_tech", "company_admin"].includes(role) ? (
            <div className="space-y-3 pt-2 border-t border-[var(--line)]">
              <PhotoAnnotator
                annotations={annotations[hr.id] || [{ type: "circle", x: 290, y: 90 }]}
                onChange={(next) => setAnnotations((p) => ({ ...p, [hr.id]: next }))}
              />
              <textarea
                rows={2}
                value={replyText[hr.id] || ""}
                onChange={(e) => setReplyText((p) => ({ ...p, [hr.id]: e.target.value }))}
                placeholder="Write guidance for the field technician..."
                className="w-full p-3 rounded border border-[var(--line)] bg-[var(--bg)]"
              />
              <button
                type="button"
                onClick={() => sendReply(hr.id)}
                className="h-11 px-5 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
              >
                Send annotated guidance
              </button>
            </div>
          ) : hr.answer ? (
            <div className="p-3.5 rounded bg-[var(--bg)] border-l-4 border-[var(--pass)]">
              <div className="text-label font-bold text-[var(--pass)]">Answered by {hr.seniorName}</div>
              <p className="text-body-sm m-0">{hr.answer}</p>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function ConsolePartsView() {
  const [data, setData] = useState<{ parts: any[]; vans: any[]; stock: any[] }>({ parts: [], vans: [], stock: [] });
  useEffect(() => {
    apiFetch<any>("/parts").then(setData).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <h1 className="text-h1 m-0">Parts Catalogue &amp; Van Stock</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.parts.map((p) => {
          const totalQty = data.stock.filter((s) => s.partId === p.id).reduce((a, b) => a + b.quantity, 0);
          return (
            <div key={p.id} className="p-4 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-1">
              <div className="text-label font-mono-code text-[var(--ink-2)]">{p.partNo} · {p.category}</div>
              <div className="font-bold">{p.name}</div>
              <div className="text-body-sm text-[var(--ink-2)]">₹{p.priceInr} · Across vans: <strong>{totalQty}</strong></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ConsoleInsightsView() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    apiFetch("/insights").then(setData).catch(() => {});
  }, []);

  const chartData = (data?.fixStats || []).map((f: any) => ({
    name: `${f.symptomOrCode} (${f.fixNodeId.replace("n_fix_", "").replace("n_", "")})`,
    ftfPct: f.attempts > 0 ? Math.round((f.resolved / f.attempts) * 100) : 0,
    revisitPct: f.attempts > 0 ? Math.round((f.revisits / f.attempts) * 100) : 0,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-h1 m-0">Fault-to-Fix Insights &amp; Learning</h1>
      <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)]">
        <h2 className="text-h2 mb-4">First-Time Fix % vs Revisit % by Fix Path</h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis unit="%" />
              <Tooltip />
              <Bar dataKey="ftfPct" name="First-Time Fix %" fill="#16794A" radius={[4, 4, 0, 0]} />
              <Bar dataKey="revisitPct" name="Revisit %" fill="#C2410C" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-h2 m-0">Tree Improvement Suggestions</h2>
        {(data?.suggestions || []).map((s: any) => (
          <div key={s.id} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--primary)] space-y-1.5">
            <div className="font-bold text-[var(--ink)]">{s.reason}</div>
            <div className="text-body-sm text-[var(--ink-2)]">Evidence: {s.evidence}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConsoleActivityView() {
  const [logs, setLogs] = useState<any[]>([]);
  useEffect(() => {
    apiFetch<{ activity: any[] }>("/activity").then((r) => setLogs(r.activity || [])).catch(() => {});
  }, []);
  return (
    <div className="space-y-4">
      <h1 className="text-h1 m-0">Audit &amp; Activity Log</h1>
      <div className="p-4 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-2">
        {logs.map((l) => (
          <div key={l.id} className="py-2 border-b border-[var(--line)] last:border-0 text-body-sm flex justify-between gap-4">
            <span className="font-mono-code font-semibold">{l.action}</span>
            <span className="text-[var(--ink-2)]">{new Date(l.createdAt).toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LivingStyleGuideView() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-h1 m-0">Living Style Guide — Hi-Vis Workshop</h1>
        <p className="text-body-sm text-[var(--ink-2)] m-0">Single-source design tokens, components, and mydesignnexus credits in both Light (Sunlight) and Dark (Basement) themes.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {["--bg", "--surface", "--surface-2", "--line", "--ink", "--ink-2", "--primary", "--link", "--pass", "--out", "--stop"].map((tok) => (
          <div key={tok} className="p-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] space-y-2">
            <div className="h-12 rounded border border-[var(--line)]" style={{ backgroundColor: `var(${tok})` }} />
            <div className="text-label font-mono-code">{tok}</div>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <ModelPlate brand="Kaveri Cool" modelNo="KC-18INV-R32" serial="SN-2025-KC8841" productType="split_ac" specs={{ capacity: "1.5 Ton", fanCap: "2.5–3.0 µF" }} />
        <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-4">
          <div className="text-label font-bold">Offline &amp; Credit Components</div>
          <OfflineChip />
          <Credit />
          <WhatsAppButton />
        </div>
      </div>
      <SafetyGate
        title="Sample Split AC Safety Gate"
        language="en"
        steps={[{ id: "s1", en: "Switch off isolator and verify 0 V AC.", kn: "", hi: "" }]}
        onComplete={() => {
          toast.success("Style guide safety gate confirmed");
        }}
      />
      <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] max-w-xl">
        <ReadingInput min={2.5} max={3.0} unit="µF" manualPage={34} onSubmit={(v) => toast.info(`Entered ${v} µF`)} />
      </div>
    </div>
  );
}

function ConsoleSettingsView({ role, company }: { role: string; company: any }) {
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("technician");
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  const sendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<{ demoLink?: string }>("/team/invite", {
      method: "POST",
      body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
    });
    setInviteLink(res.demoLink || null);
    setInviteEmail("");
    toast.success("Team invite created.");
  };

  const resetDemo = async () => {
    await apiFetch("/settings/reset-demo", { method: "POST" });
    toast.success("Demo workspace reset to deterministic seed state.");
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-h1 m-0">Workspace Settings</h1>
      <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-2 text-body-sm">
        <div><strong>Company:</strong> {company?.name} ({company?.city})</div>
        <div><strong>Plan:</strong> {company?.planName || "Demo plan, no billing"}</div>
        <div><strong>Warranty &amp; Messaging Adapters:</strong> Simulated demo adapters (no external keys required)</div>
      </div>

      {role === "company_admin" && (
        <>
          <form onSubmit={sendInvite} className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
            <h2 className="text-h2 m-0">Invite team member</h2>
            <div className="flex flex-wrap gap-2">
              <input required type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="tech@coolfix.demo" className="flex-1 h-10 px-3 rounded border border-[var(--line)] bg-[var(--bg)]" />
              <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="h-10 px-3 rounded border border-[var(--line)] bg-[var(--bg)]">
                <option value="technician">Technician</option>
                <option value="senior_tech">Senior Technician</option>
                <option value="dispatcher">Dispatcher</option>
              </select>
              <button type="submit" className="h-10 px-4 rounded-[var(--radius-sm)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border border-[var(--ink)]">
                Create invite
              </button>
            </div>
            {inviteLink && (
              <div className="text-body-sm text-[var(--pass)]">
                Demo mode: this link would be emailed → <Link href={inviteLink} className="underline font-mono-code">{inviteLink}</Link>
              </div>
            )}
          </form>

          <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--out)] space-y-3">
            <h2 className="text-h2 m-0">Reset Demo Data</h2>
            <p className="text-body-sm text-[var(--ink-2)] m-0">Re-run the deterministic seed for CoolFix Services and SunSure Solar Care.</p>
            <button
              type="button"
              onClick={resetDemo}
              className="h-10 px-4 rounded-[var(--radius-sm)] bg-[var(--out)] text-white font-bold inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Reset demo workspace
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function ConsoleAboutView() {
  return (
    <div className="space-y-5 max-w-2xl">
      <h1 className="text-h1 m-0">About Mestri</h1>
      <div className="p-6 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--ink)] space-y-4">
        <MestriLogo size={40} showKannada />
        <p className="text-body-sm text-[var(--ink-2)] m-0">
          Mestri (ಮೇಸ್ತ್ರಿ) is an offline-capable field technician copilot for AC, appliance, solar, and EV service teams.
        </p>
        <Credit />
        <WhatsAppButton />
      </div>
    </div>
  );
}

function PlatformAdminView() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    apiFetch("/admin/overview").then(setData).catch(() => {});
  }, []);

  if (!data) return <div>Loading Platform Admin...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-h1 m-0">Platform Admin Console</h1>
      <div className="grid md:grid-cols-2 gap-5">
        <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
          <h2 className="text-h2 m-0">Tenant Companies ({data.companies.length})</h2>
          {data.companies.map((c: any) => (
            <div key={c.id} className="p-3 rounded bg-[var(--bg)] border border-[var(--line)] text-body-sm">
              <div className="font-bold">{c.name} ({c.city})</div>
              <div className="text-[var(--ink-2)]">{c.planName} · Products: {c.productTypes.join(", ")}</div>
            </div>
          ))}
        </div>
        <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-3">
          <h2 className="text-h2 m-0">Global Safety Gates ({data.safetyGates.length})</h2>
          {data.safetyGates.map((g: any) => (
            <div key={g.id} className="p-3 rounded bg-[var(--bg)] border border-[var(--line)] text-body-sm">
              <div className="font-bold">{g.title}</div>
              <div className="text-[var(--ink-2)]">
                Type: {g.productType} · {g.steps.length} steps {g.requiredCertification ? `· Requires ${g.requiredCertification}` : ""}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)]">
        <h2 className="text-h2 mb-2">Watermark &amp; Attribution</h2>
        <Credit />
      </div>
    </div>
  );
}
