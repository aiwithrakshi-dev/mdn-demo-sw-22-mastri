/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { Lock, Mail, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { MestriLogo, Credit, ThemeToggle } from "@/components/mestri/Brand";
import { ExplodedUnit3D } from "@/components/mestri/ExplodedUnit3D";
import { apiFetch } from "@/lib/api";

const DEMO_ACCOUNTS = [
  { label: "Ravi (Tech · Kannada)", email: "ravi@coolfix.demo", dest: "/t", role: "Technician" },
  { label: "Salma (Tech · Hindi)", email: "salma@coolfix.demo", dest: "/t", role: "Technician" },
  { label: "Mahesh (Senior Tech)", email: "senior@coolfix.demo", dest: "/console/help", role: "Senior Tech" },
  { label: "Deepa (Dispatcher)", email: "dispatch@coolfix.demo", dest: "/console", role: "Dispatcher" },
  { label: "Nagaraj (CoolFix Admin)", email: "admin@coolfix.demo", dest: "/console", role: "Company Admin" },
  { label: "Vikram (SunSure Admin)", email: "admin@sunsure.demo", dest: "/console", role: "Tenant Isolation" },
  { label: "Platform Admin", email: "admin@mestri.demo", dest: "/admin", role: "Platform Admin" },
];

export default function Login() {
  const { login, demoMode } = useAuth();
  const [, setLocation] = useLocation();
  const [isForgot] = useRoute("/forgot-password");
  const [isReset, resetParams] = useRoute("/reset-password/:token");
  const [isInvite, inviteParams] = useRoute("/invite/:token");

  const [email, setEmail] = useState("ravi@coolfix.demo");
  const [password, setPassword] = useState("Demo@12345");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ msg: string; link?: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const u = await login(email, password);
      if (u.role === "technician") setLocation("/t");
      else if (u.role === "platform_admin") setLocation("/admin");
      else setLocation("/console");
    } catch (err: any) {
      setError(err.message || "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  const quickDemo = async (acc: (typeof DEMO_ACCOUNTS)[number]) => {
    setError(null);
    setBusy(true);
    try {
      await login(acc.email, "Demo@12345");
      setLocation(acc.dest);
    } catch (err: any) {
      setError(err.message || "Demo sign in failed");
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await apiFetch<{ message: string; demoLink?: string; demoNotice?: string }>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setNotice({ msg: res.demoNotice ? `${res.message} ${res.demoNotice}` : res.message, link: res.demoLink });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token: resetParams?.token, password }),
      });
      setNotice({ msg: "Password updated. You can now sign in." });
      setTimeout(() => setLocation("/login"), 1200);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch("/auth/accept-invite", {
        method: "POST",
        body: JSON.stringify({ token: inviteParams?.token, name, password }),
      });
      setNotice({ msg: "Account created! Redirecting to sign in..." });
      setTimeout(() => setLocation("/login"), 1200);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <MestriLogo size={32} />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 p-6 sm:p-8 rounded-[var(--radius-lg)] bg-[var(--surface)] border-2 border-[var(--ink)] shadow-[var(--shadow-1)] space-y-6">
          <div>
            <h1 className="text-h1 text-[var(--ink)] m-0">
              {isForgot
                ? "Reset your password"
                : isReset
                ? "Choose a new password"
                : isInvite
                ? "Accept workspace invite"
                : "Sign in to Mestri"}
            </h1>
            <p className="text-body-sm text-[var(--ink-2)] mt-1 m-0">
              {isForgot
                ? "Enter your account email. In demo mode the reset link appears directly on screen."
                : "Access your field technician app or service company console."}
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3.5 rounded-[var(--radius-md)] border-2 border-[var(--stop)] text-[var(--stop)] text-body-sm font-semibold flex items-start gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div role="status" className="p-3.5 rounded-[var(--radius-md)] border-2 border-[var(--pass)] text-[var(--pass)] text-body-sm font-semibold space-y-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{notice.msg}</span>
              </div>
              {notice.link && (
                <Link href={notice.link} className="block text-[var(--link)] underline font-mono-code">
                  Open demo reset link → {notice.link}
                </Link>
              )}
            </div>
          )}

          {isForgot ? (
            <form onSubmit={handleForgot} className="space-y-4">
              <div>
                <label htmlFor="forgot-email" className="text-label block mb-1.5">Email</label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 px-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[52px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
              >
                {busy ? "Sending..." : "Send reset link"}
              </button>
              <Link href="/login" className="block text-center text-body-sm text-[var(--link)] underline">
                Back to sign in
              </Link>
            </form>
          ) : isReset ? (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label htmlFor="new-pass" className="text-label block mb-1.5">New password (min 10 chars, letter + number)</label>
                <input
                  id="new-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 px-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[52px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
              >
                {busy ? "Updating..." : "Update password"}
              </button>
            </form>
          ) : isInvite ? (
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label htmlFor="inv-name" className="text-label block mb-1.5">Full name</label>
                <input
                  id="inv-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 px-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
                />
              </div>
              <div>
                <label htmlFor="inv-pass" className="text-label block mb-1.5">Choose password</label>
                <input
                  id="inv-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 px-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[52px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)]"
              >
                {busy ? "Creating..." : "Create account"}
              </button>
            </form>
          ) : (
            <>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="text-label block mb-1.5">Email address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[var(--ink-2)] absolute left-3.5 top-4" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-12 pl-10 pr-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="text-label">Password</label>
                    <Link href="/forgot-password" className="text-label text-[var(--link)] underline">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--ink-2)] absolute left-3.5 top-4" />
                    <input
                      id="login-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-12 pl-10 pr-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[54px] rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-base border-2 border-[var(--ink)] inline-flex items-center justify-center gap-2"
                >
                  {busy ? "Signing in..." : "Sign in"}
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>

              {demoMode && (
                <div className="pt-5 border-t border-[var(--line)] space-y-3">
                  <div className="text-label uppercase tracking-wider text-[var(--ink-2)]">
                    Try a demo account (Password: <span className="font-mono-code">Demo@12345</span> · Tech PIN: <span className="font-mono-code">2468</span>)
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.email}
                        type="button"
                        disabled={busy}
                        onClick={() => quickDemo(acc)}
                        className="p-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--ink)] hover:bg-[var(--surface-2)] text-left transition-colors"
                      >
                        <div className="font-semibold text-body-sm text-[var(--ink)]">{acc.label}</div>
                        <div className="text-label font-mono-code text-[var(--ink-2)] truncate">{acc.email}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="lg:col-span-6 space-y-5">
          <ExplodedUnit3D exploded={true} className="h-[340px]" />
          <div className="p-5 rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--line)] space-y-2 text-body-sm text-[var(--ink-2)]">
            <div className="font-bold text-[var(--ink)]">Multi-tenant isolation built in</div>
            <p className="m-0">
              Sign in as <strong>CoolFix Services (Mysuru)</strong> to test AC, refrigerator, solar and EV jobs, or sign in as <strong>SunSure Solar Care</strong> to verify strict workspace isolation.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-[var(--line)] bg-[var(--surface)] py-5">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <Credit />
        </div>
      </footer>
    </div>
  );
}
