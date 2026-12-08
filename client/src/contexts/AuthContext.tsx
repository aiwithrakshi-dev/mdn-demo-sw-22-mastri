/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { clearOfflineCacheOnLogout } from "@/lib/offlineDb";
import type { Language } from "../../../shared/domain";

export interface SessionUser {
  id: number;
  companyId: number | null;
  name: string;
  email: string;
  role: "platform_admin" | "company_admin" | "dispatcher" | "senior_tech" | "technician";
  language: Language;
  certifications: string[];
  vanId: number | null;
}

export interface SessionCompany {
  id: number;
  name: string;
  slug: string;
  city: string;
  planName: string;
}

interface AuthContextValue {
  user: SessionUser | null;
  company: SessionCompany | null;
  demoMode: boolean;
  loading: boolean;
  login: (email: string, password: string, deviceType?: "phone" | "console") => Promise<SessionUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  updateLanguage: (lang: Language) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [company, setCompany] = useState<SessionCompany | null>(null);
  const [demoMode, setDemoMode] = useState(true);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: SessionUser | null; company?: SessionCompany | null; demoMode: boolean }>("/auth/me");
      setUser(data.user);
      setCompany(data.company ?? null);
      setDemoMode(Boolean(data.demoMode));
    } catch {
      setUser(null);
      setCompany(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string, deviceType?: "phone" | "console") => {
    const res = await apiFetch<{ user: SessionUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, deviceType }),
    });
    await refresh();
    return res.user;
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } finally {
      await clearOfflineCacheOnLogout();
      setUser(null);
      setCompany(null);
    }
  }, []);

  const updateLanguage = useCallback(async (lang: Language) => {
    await apiFetch("/auth/profile", { method: "PATCH", body: JSON.stringify({ language: lang }) });
    setUser((prev) => (prev ? { ...prev, language: lang } : prev));
  }, []);

  return (
    <AuthContext.Provider value={{ user, company, demoMode, loading, login, logout, refresh, updateLanguage }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
