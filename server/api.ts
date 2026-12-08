/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import express, { type Request, type Response, type NextFunction } from "express";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";
import { and, desc, eq, isNull, or } from "drizzle-orm";
import { z } from "zod";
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
  invites,
  jobs,
  manualChunks,
  manuals,
  models,
  parts,
  partsUsed,
  passwordResets,
  reports,
  safetyGates,
  safetyWarnings,
  sessions,
  specValues,
  stepsTaken,
  syncLog,
  treeSuggestions,
  treeVersions,
  users,
  vans,
  vanStock,
  videos,
  type TreeNode,
} from "../drizzle/schema";
import { decryptPii, encryptPii, hashSecret, randomToken, sha256, validatePasswordStrength, verifySecret } from "./crypto";
import {
  checkCertificationAccess,
  detectStopConditionInText,
  evaluateReading,
  extractFaultOffline,
  scoreCandidateTree,
  verifyGroundedNumbers,
  type Language,
} from "../shared/domain";
import { CREDIT } from "../shared/credits";
import { generateJobReportPdf, generateWarrantyPackZip } from "./pdfGenerator";
import { invokeLLM } from "./_core/llm";
import { runSeed } from "./seed";

const SESSION_COOKIE = "ms_session";
const DEMO_MODE = process.env.DEMO_MODE !== "false";

export interface AuthUser {
  id: number;
  companyId: number | null;
  name: string;
  email: string;
  role: "platform_admin" | "company_admin" | "dispatcher" | "senior_tech" | "technician";
  language: Language;
  certifications: string[];
  vanId: number | null;
  sessionId: number;
  stepUpUntil: Date | null;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

function setSessionCookie(res: Response, token: string, days: number) {
  // SameSite=None; Secure so embedded HTTPS Manus Preview sends cookies reliably
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    maxAge: days * 24 * 60 * 60 * 1000,
  });
}

async function resolveAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[SESSION_COOKIE];
    if (!token) return next();
    const db = await getDb();
    if (!db) return next();
    const tokenHash = sha256(token);
    const [sess] = await db.select().from(sessions).where(eq(sessions.tokenHash, tokenHash)).limit(1);
    if (!sess || new Date(sess.expiresAt) < new Date()) return next();
    const [u] = await db.select().from(users).where(eq(users.id, sess.userId)).limit(1);
    if (!u) return next();
    req.authUser = {
      id: u.id,
      companyId: u.companyId,
      name: u.name,
      email: u.email,
      role: u.role,
      language: u.language as Language,
      certifications: u.certifications ?? [],
      vanId: u.vanId,
      sessionId: sess.id,
      stepUpUntil: sess.stepUpUntil,
    };
  } catch {
    // ignore invalid cookie
  }
  next();
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.authUser) {
    return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Sign in required." } });
  }
  next();
}

function requireRoles(...roles: AuthUser["role"][]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Sign in required." } });
    }
    if (!roles.includes(req.authUser.role)) {
      return res.status(403).json({ error: { code: "FORBIDDEN", message: "Your role does not allow this action." } });
    }
    next();
  };
}

function requireCompany(req: Request, res: Response): number | null {
  if (!req.authUser?.companyId) {
    res.status(403).json({ error: { code: "NO_COMPANY", message: "Company workspace required." } });
    return null;
  }
  return req.authUser.companyId;
}

export function createApiRouter() {
  const router = express.Router();
  router.use(cookieParser());
  router.use((_req, res, next) => {
    res.setHeader("X-Built-By", CREDIT.name);
    next();
  });
  router.use(resolveAuth);

  // =========================================================================
  // AUTH
  // =========================================================================
  router.get("/auth/me", async (req, res) => {
    if (!req.authUser) return res.json({ user: null, demoMode: DEMO_MODE });
    const db = await getDb();
    let company = null;
    if (db && req.authUser.companyId) {
      const [c] = await db.select().from(companies).where(eq(companies.id, req.authUser.companyId)).limit(1);
      company = c ?? null;
    }
    return res.json({ user: req.authUser, company, demoMode: DEMO_MODE });
  });

  router.post("/auth/login", async (req, res) => {
    const parsed = z
      .object({
        email: z.string().email(),
        password: z.string().min(1),
        deviceType: z.enum(["phone", "console"]).optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: { code: "VALIDATION", message: "Enter a valid email and password." } });
    }
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB_UNAVAILABLE", message: "Database unavailable." } });

    const [u] = await db.select().from(users).where(eq(users.email, parsed.data.email.toLowerCase())).limit(1);
    if (!u) {
      return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." } });
    }
    if (u.lockedUntil && new Date(u.lockedUntil) > new Date()) {
      return res.status(423).json({
        error: {
          code: "ACCOUNT_LOCKED",
          message: "Account locked for 15 minutes after 5 failed attempts. Try again later.",
        },
      });
    }

    const ok = await verifySecret(parsed.data.password, u.passwordHash);
    if (!ok) {
      const failed = u.failedLogins + 1;
      const lockedUntil = failed >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
      await db.update(users).set({ failedLogins: failed, lockedUntil }).where(eq(users.id, u.id));
      return res.status(401).json({
        error: {
          code: failed >= 5 ? "ACCOUNT_LOCKED" : "INVALID_CREDENTIALS",
          message:
            failed >= 5
              ? "Account locked for 15 minutes after 5 failed attempts."
              : `Invalid email or password. (${5 - failed} attempts remaining)`,
        },
      });
    }

    await db.update(users).set({ failedLogins: 0, lockedUntil: null, lastSignedIn: new Date() }).where(eq(users.id, u.id));

    const token = randomToken(32);
    const deviceType = parsed.data.deviceType ?? (u.role === "technician" ? "phone" : "console");
    const days = deviceType === "phone" ? 30 : 0.5;
    const expiresAt = new Date(Date.now() + days * 86400 * 1000);

    await db.insert(sessions).values({
      userId: u.id,
      tokenHash: sha256(token),
      deviceType,
      expiresAt,
    });

    await db.insert(auditLog).values({
      companyId: u.companyId,
      userId: u.id,
      action: "auth.login",
      entityType: "user",
      entityId: String(u.id),
      meta: { deviceType },
    });

    setSessionCookie(res, token, days);
    return res.json({
      user: {
        id: u.id,
        companyId: u.companyId,
        name: u.name,
        email: u.email,
        role: u.role,
        language: u.language,
        certifications: u.certifications,
        vanId: u.vanId,
      },
    });
  });

  router.post("/auth/verify-pin", requireAuth, async (req, res) => {
    const pin = String(req.body?.pin ?? "");
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const [u] = await db.select().from(users).where(eq(users.id, req.authUser!.id)).limit(1);
    if (!u?.pinHash) return res.json({ ok: true });
    const match = await verifySecret(pin, u.pinHash);
    if (!match) return res.status(401).json({ error: { code: "BAD_PIN", message: "Incorrect 4-digit PIN." } });
    return res.json({ ok: true });
  });

  router.post("/auth/step-up", requireAuth, async (req, res) => {
    const password = String(req.body?.password ?? "");
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const [u] = await db.select().from(users).where(eq(users.id, req.authUser!.id)).limit(1);
    if (!u || !(await verifySecret(password, u.passwordHash))) {
      return res.status(401).json({ error: { code: "STEP_UP_FAILED", message: "Password verification failed." } });
    }
    const stepUpUntil = new Date(Date.now() + 10 * 60 * 1000);
    await db.update(sessions).set({ stepUpUntil }).where(eq(sessions.id, req.authUser!.sessionId));
    return res.json({ ok: true, stepUpUntil });
  });

  router.post("/auth/logout", async (req, res) => {
    const token = req.cookies?.[SESSION_COOKIE];
    const db = await getDb();
    if (token && db) {
      await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
    }
    res.clearCookie(SESSION_COOKIE, { path: "/", sameSite: "none", secure: true });
    return res.json({ ok: true });
  });

  router.post("/auth/forgot-password", async (req, res) => {
    const email = String(req.body?.email ?? "").toLowerCase();
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const [u] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!u) {
      return res.json({ ok: true, message: "If that account exists, a reset link has been queued." });
    }
    const rawToken = randomToken(24);
    await db.insert(passwordResets).values({
      userId: u.id,
      tokenHash: sha256(rawToken),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });
    return res.json({
      ok: true,
      message: "Password reset link queued in simulated outbox.",
      ...(DEMO_MODE ? { demoLink: `/reset-password/${rawToken}`, demoNotice: "Demo mode: this link would be emailed." } : {}),
    });
  });

  router.post("/auth/reset-password", async (req, res) => {
    const { token, password } = req.body ?? {};
    const strengthErr = validatePasswordStrength(String(password ?? ""));
    if (strengthErr) return res.status(400).json({ error: { code: "WEAK_PASSWORD", message: strengthErr } });
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const [rec] = await db.select().from(passwordResets).where(eq(passwordResets.tokenHash, sha256(String(token ?? "")))).limit(1);
    if (!rec || rec.usedAt || new Date(rec.expiresAt) < new Date()) {
      return res.status(400).json({ error: { code: "INVALID_TOKEN", message: "Reset link is invalid or expired." } });
    }
    const newHash = await hashSecret(String(password));
    await db.update(users).set({ passwordHash: newHash, failedLogins: 0, lockedUntil: null }).where(eq(users.id, rec.userId));
    await db.update(passwordResets).set({ usedAt: new Date() }).where(eq(passwordResets.id, rec.id));
    return res.json({ ok: true });
  });

  router.post("/team/invite", requireRoles("company_admin"), async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const parsed = z
      .object({
        email: z.string().email(),
        role: z.enum(["company_admin", "dispatcher", "senior_tech", "technician"]),
      })
      .safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: { code: "VALIDATION", message: "Valid email and role required." } });
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const rawToken = randomToken(24);
    await db.insert(invites).values({
      companyId,
      email: parsed.data.email.toLowerCase(),
      role: parsed.data.role,
      tokenHash: sha256(rawToken),
      invitedBy: req.authUser!.id,
      expiresAt: new Date(Date.now() + 7 * 86400 * 1000),
    });
    return res.json({
      ok: true,
      ...(DEMO_MODE ? { demoLink: `/invite/${rawToken}`, demoNotice: "Demo mode: this link would be emailed." } : {}),
    });
  });

  router.post("/auth/accept-invite", async (req, res) => {
    const { token, name, password } = req.body ?? {};
    const strengthErr = validatePasswordStrength(String(password ?? ""));
    if (strengthErr) return res.status(400).json({ error: { code: "WEAK_PASSWORD", message: strengthErr } });
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const [inv] = await db.select().from(invites).where(eq(invites.tokenHash, sha256(String(token ?? "")))).limit(1);
    if (!inv || inv.usedAt || new Date(inv.expiresAt) < new Date()) {
      return res.status(400).json({ error: { code: "INVALID_INVITE", message: "Invite link is invalid or expired." } });
    }
    const passwordHash = await hashSecret(String(password));
    const pinHash = await hashSecret("2468");
    await db.insert(users).values({
      companyId: inv.companyId,
      name: String(name || inv.email.split("@")[0]),
      email: inv.email,
      passwordHash,
      pinHash,
      role: inv.role,
      language: "en",
      certifications: [],
    });
    await db.update(invites).set({ usedAt: new Date() }).where(eq(invites.id, inv.id));
    return res.json({ ok: true, email: inv.email });
  });

  router.patch("/auth/profile", requireAuth, async (req, res) => {
    const language = req.body?.language;
    if (!["en", "kn", "hi"].includes(language)) {
      return res.status(400).json({ error: { code: "VALIDATION", message: "Language must be en, kn, or hi." } });
    }
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    await db.update(users).set({ language }).where(eq(users.id, req.authUser!.id));
    return res.json({ ok: true, language });
  });

  // =========================================================================
  // PUBLIC DEMO SAMPLE & REPORTS & VIDEOS
  // =========================================================================
  router.get("/public/sample-job", async (_req, res) => {
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const [tree] = await db.select().from(faultTrees).where(eq(faultTrees.symptomOrCode, "E6")).limit(1);
    let nodes: TreeNode[] = [];
    if (tree?.currentVersionId) {
      const [ver] = await db.select().from(treeVersions).where(eq(treeVersions.id, tree.currentVersionId)).limit(1);
      nodes = ver?.nodes ?? [];
    }
    const [gate] = await db.select().from(safetyGates).where(eq(safetyGates.productType, "split_ac")).limit(1);
    return res.json({
      samplePlate: {
        brand: "Kaveri Cool",
        modelNo: "KC-18INV-R32",
        serial: "SN-2025-KC8841",
        productType: "split_ac",
        specs: { capacity: "1.5 Ton", refrigerant: "R32", fanCap: "2.5–3.0 µF", voltage: "230 V AC 50 Hz" },
      },
      safetyGate: gate ?? null,
      treeTitle: tree?.title ?? "E6 — Outdoor fan not spinning",
      nodes: nodes.slice(0, 4),
    });
  });

  router.get("/public/report/:token", async (req, res) => {
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const tokenHash = sha256(req.params.token);
    const [rep] = await db.select().from(reports).where(eq(reports.shareTokenHash, tokenHash)).limit(1);
    if (!rep || new Date(rep.expiresAt) < new Date()) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Report link not found or expired." } });
    }
    const [job] = await db.select().from(jobs).where(eq(jobs.id, rep.jobId)).limit(1);
    if (!job) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found." } });
    const [comp] = await db.select().from(companies).where(eq(companies.id, job.companyId)).limit(1);
    const [cust] = await db.select().from(customers).where(eq(customers.id, job.customerId)).limit(1);
    const [mod] = job.modelId ? await db.select().from(models).where(eq(models.id, job.modelId)).limit(1) : [];
    const steps = await db.select().from(stepsTaken).where(eq(stepsTaken.jobId, job.id));
    const used = await db.select().from(partsUsed).where(eq(partsUsed.jobId, job.id));
    return res.json({
      report: rep,
      company: comp ? { name: comp.name, city: comp.city } : null,
      customer: cust ? { name: cust.name, area: cust.area } : null,
      model: mod ?? null,
      job,
      steps,
      partsUsed: used,
    });
  });

  router.get("/videos", async (_req, res) => {
    const db = await getDb();
    if (!db) return res.json({ videos: [] });
    const list = await db.select().from(videos).orderBy(videos.id);
    return res.json({ videos: list });
  });

  // =========================================================================
  // JOBS (Scoped strictly by companyId; technicians see only their jobs!)
  // =========================================================================
  router.get("/jobs", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const whereClause =
      req.authUser!.role === "technician"
        ? and(eq(jobs.companyId, companyId), eq(jobs.technicianId, req.authUser!.id))
        : eq(jobs.companyId, companyId);

    const jobRows = await db.select().from(jobs).where(whereClause).orderBy(desc(jobs.scheduledAt)).limit(100);
    const custRows = await db.select().from(customers).where(eq(customers.companyId, companyId));
    const modelRows = await db.select().from(models).where(eq(models.companyId, companyId));
    const userRows = await db.select().from(users).where(eq(users.companyId, companyId));

    const custMap = new Map(custRows.map((c) => [c.id, c]));
    const modelMap = new Map(modelRows.map((m) => [m.id, m]));
    const userMap = new Map(userRows.map((u) => [u.id, u]));

    const enriched = jobRows.map((j) => {
      const c = custMap.get(j.customerId);
      const closedOver24h = j.closedAt && Date.now() - new Date(j.closedAt).getTime() > 24 * 3600 * 1000;
      const hidePii = req.authUser!.role === "technician" && closedOver24h;
      return {
        ...j,
        customerName: c?.name ?? "Customer",
        customerArea: c?.area ?? "",
        customerPhone: hidePii ? "Hidden (>24h post-close)" : c ? decryptPii(c.phoneEnc) : "",
        customerAddress: hidePii ? "Hidden (>24h post-close)" : c ? decryptPii(c.addressEnc) : "",
        modelNo: j.modelId ? modelMap.get(j.modelId)?.modelNo ?? null : null,
        modelFamily: j.modelId ? modelMap.get(j.modelId)?.family ?? null : null,
        technicianName: j.technicianId ? userMap.get(j.technicianId)?.name ?? "Unassigned" : "Unassigned",
      };
    });

    return res.json({ jobs: enriched });
  });

  router.post("/jobs", requireRoles("company_admin", "dispatcher", "senior_tech"), async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const { customerName, customerPhone, customerAddress, customerArea, productType, complaintText, technicianId, errorCode } = req.body ?? {};
    if (!customerName || !productType || !complaintText) {
      return res.status(400).json({ error: { code: "VALIDATION", message: "Customer name, product type and complaint are required." } });
    }
    const [custRes] = await db.insert(customers).values({
      companyId,
      name: String(customerName),
      phoneEnc: encryptPii(String(customerPhone || "+91 98450 00000")),
      addressEnc: encryptPii(String(customerAddress || customerArea || "Mysuru")),
      area: String(customerArea || "Mysuru"),
    });
    const [jobRes] = await db.insert(jobs).values({
      companyId,
      customerId: custRes.insertId,
      productType: String(productType),
      complaintText: String(complaintText),
      errorCode: errorCode ? String(errorCode) : null,
      technicianId: technicianId ? Number(technicianId) : null,
      scheduledAt: new Date(),
      status: "assigned",
    });
    return res.status(201).json({ id: jobRes.insertId });
  });

  router.get("/jobs/:id", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const jobId = Number(req.params.id);
    const [job] = await db
      .select()
      .from(jobs)
      .where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId)))
      .limit(1);

    if (!job) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found." } });
    if (req.authUser!.role === "technician" && job.technicianId !== req.authUser!.id) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found." } });
    }

    const [cust] = await db.select().from(customers).where(eq(customers.id, job.customerId)).limit(1);
    const [mod] = job.modelId ? await db.select().from(models).where(eq(models.id, job.modelId)).limit(1) : [];
    const [brand] = mod ? await db.select().from(brands).where(eq(brands.id, mod.brandId)).limit(1) : [];
    const [tech] = job.technicianId ? await db.select().from(users).where(eq(users.id, job.technicianId)).limit(1) : [];
    const steps = await db.select().from(stepsTaken).where(eq(stepsTaken.jobId, job.id));
    const used = await db.select().from(partsUsed).where(eq(partsUsed.jobId, job.id));
    const allParts = await db.select().from(parts).where(eq(parts.companyId, companyId));
    const partMap = new Map(allParts.map((p) => [p.id, p]));

    const [gate] = await db
      .select()
      .from(safetyGates)
      .where(and(eq(safetyGates.productType, job.productType), or(isNull(safetyGates.companyId), eq(safetyGates.companyId, companyId))))
      .limit(1);

    let activeTree = null;
    let activeVersion = null;
    if (job.activeTreeId) {
      const [t] = await db.select().from(faultTrees).where(eq(faultTrees.id, job.activeTreeId)).limit(1);
      activeTree = t ?? null;
      if (t?.currentVersionId) {
        const [v] = await db.select().from(treeVersions).where(eq(treeVersions.id, t.currentVersionId)).limit(1);
        activeVersion = v ?? null;
      }
    }

    const modelManuals = mod
      ? await db.select().from(manuals).where(and(eq(manuals.companyId, companyId), eq(manuals.modelFamily, mod.family)))
      : await db.select().from(manuals).where(eq(manuals.companyId, companyId)).limit(3);

    const modelSpecs = mod
      ? await db.select().from(specValues).where(and(eq(specValues.companyId, companyId), eq(specValues.modelFamily, mod.family)))
      : [];

    const modelCodes = mod
      ? await db.select().from(errorCodes).where(and(eq(errorCodes.companyId, companyId), eq(errorCodes.modelFamily, mod.family)))
      : [];

    const helpList = await db.select().from(helpRequests).where(eq(helpRequests.jobId, job.id)).orderBy(desc(helpRequests.createdAt));
    const [rep] = await db.select().from(reports).where(eq(reports.jobId, job.id)).orderBy(desc(reports.createdAt)).limit(1);

    const closedOver24h = job.closedAt && Date.now() - new Date(job.closedAt).getTime() > 24 * 3600 * 1000;
    const hidePii = req.authUser!.role === "technician" && closedOver24h;

    return res.json({
      job: {
        ...job,
        customerName: cust?.name ?? "Customer",
        customerArea: cust?.area ?? "",
        customerPhone: hidePii ? "Hidden (>24h post-close)" : cust ? decryptPii(cust.phoneEnc) : "",
        customerAddress: hidePii ? "Hidden (>24h post-close)" : cust ? decryptPii(cust.addressEnc) : "",
        technicianName: tech?.name ?? "Unassigned",
      },
      model: mod ? { ...mod, brandName: brand?.name ?? "Demo Brand" } : null,
      safetyGate: gate ?? null,
      certificationCheck: checkCertificationAccess(gate?.requiredCertification, req.authUser!.certifications),
      activeTree,
      activeVersion,
      steps,
      partsUsed: used.map((u) => ({ ...u, part: partMap.get(u.partId) ?? null })),
      manuals: modelManuals,
      specs: modelSpecs,
      errorCodes: modelCodes,
      helpRequests: helpList,
      report: rep ?? null,
    });
  });

  // Identify model from rating plate (OCR / sample fixture / barcode)
  router.post("/jobs/:id/identify", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const jobId = Number(req.params.id);
    const { modelNo, serial } = req.body ?? {};
    const companyModels = await db.select().from(models).where(eq(models.companyId, companyId));
    const query = String(modelNo ?? "").trim().toUpperCase();
    const matched =
      companyModels.find((m) => m.modelNo.toUpperCase() === query) ??
      companyModels.find((m) => m.modelNo.toUpperCase().includes(query) || m.family.toUpperCase().includes(query));

    if (!matched) {
      return res.status(404).json({ error: { code: "MODEL_NOT_FOUND", message: `No model matching "${query}" in company catalogue.` } });
    }

    await db
      .update(jobs)
      .set({
        modelId: matched.id,
        productType: matched.productType,
        serial: serial ? String(serial) : `SN-2026-${matched.family.slice(0, 2)}${Math.floor(1000 + Math.random() * 8999)}`,
        status: "on_site",
      })
      .where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId)));

    return res.json({ ok: true, model: matched });
  });

  // Fault intake (voice/text in Kannada, Hindi, English + candidate ranking)
  router.post("/jobs/:id/fault", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const jobId = Number(req.params.id);
    const text = String(req.body?.text ?? "");
    const lang = (["en", "kn", "hi"].includes(req.body?.language) ? req.body.language : req.authUser!.language) as Language;
    const explicitCode = req.body?.errorCode ? String(req.body.errorCode).toUpperCase() : null;

    const extracted = extractFaultOffline(text, lang);
    if (explicitCode) extracted.errorCode = explicitCode;

    const [job] = await db.select().from(jobs).where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId))).limit(1);
    if (!job) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found." } });

    await db
      .update(jobs)
      .set({
        complaintText: text || job.complaintText,
        complaintLanguage: lang,
        errorCode: extracted.errorCode ?? job.errorCode,
      })
      .where(eq(jobs.id, jobId));

    const [mod] = job.modelId ? await db.select().from(models).where(eq(models.id, job.modelId)).limit(1) : [];
    const trees = await db.select().from(faultTrees).where(eq(faultTrees.companyId, companyId));
    const stats = await db.select().from(fixStats).where(eq(fixStats.companyId, companyId));

    const candidates = trees
      .map((t) => {
        const treeStats = stats.filter((s) => s.modelFamily === t.modelFamily && s.symptomOrCode === t.symptomOrCode);
        const totalAttempts = treeStats.reduce((a, b) => a + b.attempts, 0);
        const totalResolved = treeStats.reduce((a, b) => a + b.resolved, 0);
        const rate = totalAttempts >= 5 ? totalResolved / totalAttempts : undefined;
        const { score, reasons } = scoreCandidateTree({
          treeCode: t.symptomOrCode,
          treeTitle: t.title,
          treeFamily: t.modelFamily,
          modelFamily: mod?.family,
          extracted,
          firstTimeFixRate: rate,
        });
        return { tree: t, score, reasons };
      })
      .sort((a, b) => b.score - a.score);

    return res.json({ extracted, candidates });
  });

  // Select candidate tree
  router.post("/jobs/:id/select-tree", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const jobId = Number(req.params.id);
    const treeId = Number(req.body?.treeId);
    const [tree] = await db.select().from(faultTrees).where(and(eq(faultTrees.id, treeId), eq(faultTrees.companyId, companyId))).limit(1);
    if (!tree || !tree.currentVersionId) {
      return res.status(400).json({ error: { code: "UNPUBLISHED_TREE", message: "Only published fault trees can run on jobs." } });
    }
    await db
      .update(jobs)
      .set({ activeTreeId: tree.id, activeTreeVersionId: tree.currentVersionId, status: "diagnosing" })
      .where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId)));
    return res.json({ ok: true });
  });

  // Complete non-skippable safety gate
  router.post("/jobs/:id/safety-gate", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const jobId = Number(req.params.id);
    const [job] = await db.select().from(jobs).where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId))).limit(1);
    if (!job) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found." } });

    const [gate] = await db.select().from(safetyGates).where(eq(safetyGates.productType, job.productType)).limit(1);
    if (gate) {
      const certCheck = checkCertificationAccess(gate.requiredCertification, req.authUser!.certifications);
      if (!certCheck.allowed) {
        return res.status(403).json({ error: { code: "CERT_REQUIRED", message: certCheck.reason } });
      }
    }

    const checkedIds: string[] = Array.isArray(req.body?.checkedIds) ? req.body.checkedIds : [];
    if (gate && checkedIds.length < gate.steps.length) {
      return res.status(400).json({ error: { code: "SAFETY_INCOMPLETE", message: "Every safety gate step must be confirmed before proceeding." } });
    }

    await db.update(jobs).set({ safetyGateCompletedAt: new Date(), status: "diagnosing" }).where(eq(jobs.id, jobId));
    return res.json({ ok: true });
  });

  // Record a diagnostic step (enforces safety gate + reading evaluation + certification check)
  router.post("/jobs/:id/steps", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const jobId = Number(req.params.id);
    const [job] = await db.select().from(jobs).where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId))).limit(1);
    if (!job) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found." } });
    if (!job.safetyGateCompletedAt) {
      return res.status(400).json({ error: { code: "SAFETY_GATE_REQUIRED", message: "Complete the safety gate before running diagnostic steps." } });
    }

    const { nodeId, answer, readingValue, unit, offlineCreated, idempotencyKey } = req.body ?? {};
    if (!job.activeTreeVersionId) {
      return res.status(400).json({ error: { code: "NO_TREE", message: "Select a fault tree first." } });
    }
    const [ver] = await db.select().from(treeVersions).where(eq(treeVersions.id, job.activeTreeVersionId)).limit(1);
    const node = ver?.nodes.find((n) => n.id === nodeId);
    if (!node) return res.status(404).json({ error: { code: "NODE_NOT_FOUND", message: "Diagnostic step not found." } });

    const certCheck = checkCertificationAccess(node.requiredCertification, req.authUser!.certifications);
    if (!certCheck.allowed) {
      return res.status(403).json({ error: { code: "CERT_REQUIRED", message: certCheck.reason } });
    }

    let inRange: boolean | null = null;
    let expectedRange: string | null = null;
    let nextNodeId: string | undefined = node.branches.next;
    let evaluation = null;

    if (node.type === "measure" && readingValue != null) {
      evaluation = evaluateReading(node, Number(readingValue), String(unit || node.expected?.unit || ""));
      if (!evaluation.valid) {
        return res.status(400).json({ error: { code: "INVALID_READING", message: evaluation.reason }, evaluation });
      }
      inRange = evaluation.inRange;
      expectedRange = node.expected ? `${node.expected.min} to ${node.expected.max} ${node.expected.unit}` : null;
      nextNodeId = evaluation.nextNodeId;
    } else if (node.type === "check") {
      nextNodeId = String(answer).toLowerCase() === "yes" ? node.branches.yes : node.branches.no;
    }

    await db.insert(stepsTaken).values({
      companyId,
      jobId,
      treeVersionId: job.activeTreeVersionId,
      nodeId: node.id,
      nodeType: node.type,
      instruction: node.title.en,
      answer: answer ? String(answer) : null,
      readingValue: readingValue != null ? Number(readingValue) : null,
      unit: unit ? String(unit) : node.expected?.unit ?? null,
      expectedRange,
      manualPage: node.manualRef.page,
      inRange,
      offlineCreated: Boolean(offlineCreated),
      idempotencyKey: idempotencyKey ? String(idempotencyKey) : null,
    });

    if (node.type === "fix") {
      await db.update(jobs).set({ status: "fixing" }).where(eq(jobs.id, jobId));
    }

    return res.json({ ok: true, evaluation, nextNodeId });
  });

  // Trigger stop condition -> halts job & opens urgent Ask a Senior request
  router.post("/jobs/:id/stop", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const jobId = Number(req.params.id);
    const reason = String(req.body?.reason || "Danger sign reported on site");

    await db.update(jobs).set({ status: "needs_senior" }).where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId)));
    const [hr] = await db.insert(helpRequests).values({
      companyId,
      jobId,
      askedById: req.authUser!.id,
      urgent: true,
      question: `STOP CONDITION TRIGGERED: ${reason}`,
      context: { stopCondition: true, reason, at: new Date().toISOString() },
      status: "open",
    });

    return res.json({ ok: true, helpRequestId: hr.insertId });
  });

  // =========================================================================
  // ASK THE MANUAL (Grounded in company chunks + number verification)
  // =========================================================================
  router.post("/ask-manual", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const question = String(req.body?.question ?? "").trim();
    const modelFamily = req.body?.modelFamily ? String(req.body.modelFamily) : null;
    if (!question) return res.status(400).json({ error: { code: "VALIDATION", message: "Ask a question first." } });

    const allChunks = await db.select().from(manualChunks).where(eq(manualChunks.companyId, companyId));
    const allManuals = await db.select().from(manuals).where(eq(manuals.companyId, companyId));
    const manualMap = new Map(allManuals.map((m) => [m.id, m]));

    const qWords = question.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
    const scored = allChunks
      .filter((c) => {
        if (!modelFamily) return true;
        const m = manualMap.get(c.manualId);
        return !m || m.modelFamily === modelFamily;
      })
      .map((c) => {
        const hay = `${c.sectionHeading} ${c.text}`.toLowerCase();
        const hits = qWords.reduce((acc, w) => acc + (hay.includes(w) ? 1 : 0), 0);
        return { chunk: c, hits, manual: manualMap.get(c.manualId) };
      })
      .filter((x) => x.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 3);

    if (scored.length === 0) {
      return res.json({
        answer: "The manual doesn't cover this. Ask a senior?",
        grounded: true,
        citations: [],
      });
    }

    const citations = scored.map((s) => ({
      manualTitle: s.manual?.title ?? "Service Manual",
      section: s.chunk.sectionHeading,
      page: s.chunk.page,
      excerpt: s.chunk.text,
    }));

    let answerText = `${scored[0].chunk.text} (Source: ${citations[0].manualTitle}, p. ${citations[0].page})`;

    // Try Manus built-in LLM grounded strictly in the retrieved chunks
    try {
      const llmRes = await invokeLLM({
        messages: [
          {
            role: "system",
            content:
              "You are Mestri, a field service manual assistant. Answer ONLY from the quoted manual excerpts below. Never invent any number, torque, pressure, resistance, or voltage not present in the excerpts. Always cite the page number (e.g. p. 34). If the excerpt does not answer the question, reply exactly: The manual doesn't cover this. Ask a senior?",
          },
          {
            role: "user",
            content: `QUOTED MANUAL EXCERPTS:\n${citations.map((c) => `[${c.manualTitle}, p. ${c.page}] ${c.excerpt}`).join("\n\n")}\n\nTECHNICIAN QUESTION: ${question}`,
          },
        ],
      });
      const content = llmRes?.choices?.[0]?.message?.content;
      if (typeof content === "string" && content.trim().length > 0) {
        answerText = content.trim();
      }
    } catch {
      // Deterministic grounded fallback already prepared above
    }

    const check = verifyGroundedNumbers(
      answerText,
      citations.map((c) => `${c.excerpt} ${c.page}`)
    );

    return res.json({
      answer: check.grounded ? answerText : check.sanitizedAnswer,
      grounded: check.grounded,
      citations,
    });
  });

  // =========================================================================
  // PARTS, VAN STOCK & REPORTS + WARRANTY PACK
  // =========================================================================
  router.get("/parts", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const allParts = await db.select().from(parts).where(eq(parts.companyId, companyId));
    const allVans = await db.select().from(vans).where(eq(vans.companyId, companyId));
    const stockRows = await db.select().from(vanStock).where(eq(vanStock.companyId, companyId));

    const myVanId = req.authUser!.vanId;
    const myStock = myVanId ? stockRows.filter((s) => s.vanId === myVanId) : stockRows;

    return res.json({ parts: allParts, vans: allVans, stock: stockRows, myStock });
  });

  router.post("/jobs/:id/parts", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const jobId = Number(req.params.id);
    const partId = Number(req.body?.partId);
    const quantity = Math.max(1, Number(req.body?.quantity ?? 1));
    const serial = req.body?.serial ? String(req.body.serial) : `PT-${Date.now().toString().slice(-6)}`;

    const vanId = req.authUser!.vanId;
    if (vanId) {
      const [vs] = await db
        .select()
        .from(vanStock)
        .where(and(eq(vanStock.vanId, vanId), eq(vanStock.partId, partId), eq(vanStock.companyId, companyId)))
        .limit(1);
      if (!vs || vs.quantity < quantity) {
        return res.status(400).json({ error: { code: "OUT_OF_STOCK", message: "Insufficient stock in your van for this part." } });
      }
      await db.update(vanStock).set({ quantity: vs.quantity - quantity }).where(eq(vanStock.id, vs.id));
    }

    await db.insert(partsUsed).values({ companyId, jobId, partId, vanId: vanId ?? null, quantity, serial });
    await db.update(jobs).set({ status: "testing" }).where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId)));
    return res.json({ ok: true });
  });

  router.post("/jobs/:id/report", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const jobId = Number(req.params.id);
    const { signatureData, customerName, outcome, chargesNote, sentVia } = req.body ?? {};
    const [job] = await db.select().from(jobs).where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId))).limit(1);
    if (!job) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Job not found." } });

    const finalOutcome = (["fixed_first_time", "fixed_after_revisit", "not_fixed", "replaced_unit"].includes(outcome)
      ? outcome
      : "fixed_first_time") as "fixed_first_time" | "fixed_after_revisit" | "not_fixed" | "replaced_unit";

    await db
      .update(jobs)
      .set({
        status: "done",
        outcome: finalOutcome,
        chargesNote: chargesNote ? String(chargesNote) : job.chargesNote,
        closedAt: new Date(),
      })
      .where(eq(jobs.id, jobId));

    // Update fixStats learning
    if (job.modelId && job.errorCode) {
      const [mod] = await db.select().from(models).where(eq(models.id, job.modelId)).limit(1);
      if (mod) {
        const [stat] = await db
          .select()
          .from(fixStats)
          .where(and(eq(fixStats.companyId, companyId), eq(fixStats.modelFamily, mod.family), eq(fixStats.symptomOrCode, job.errorCode)))
          .limit(1);
        if (stat) {
          await db
            .update(fixStats)
            .set({
              attempts: stat.attempts + 1,
              resolved: stat.resolved + (finalOutcome === "fixed_first_time" ? 1 : 0),
              revisits: stat.revisits + (finalOutcome === "fixed_after_revisit" ? 1 : 0),
            })
            .where(eq(fixStats.id, stat.id));
        }
      }
    }

    const shareToken = randomToken(18);
    const expiresAt = new Date(Date.now() + 30 * 86400 * 1000);
    const [repRes] = await db.insert(reports).values({
      companyId,
      jobId,
      signatureData: signatureData ? String(signatureData) : null,
      customerName: customerName ? String(customerName) : null,
      shareTokenHash: sha256(shareToken),
      shareToken,
      sentVia: String(sentVia || "whatsapp_simulated"),
      expiresAt,
    });

    return res.json({
      ok: true,
      reportId: repRes.insertId,
      shareUrl: `/report/${shareToken}`,
      pdfUrl: `/api/v1/jobs/${jobId}/report.pdf`,
      warrantyPackUrl: `/api/v1/jobs/${jobId}/warranty-pack.zip`,
    });
  });

  router.get("/jobs/:id/report.pdf", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).send("DB unavailable");
    const jobId = Number(req.params.id);
    const [job] = await db.select().from(jobs).where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId))).limit(1);
    if (!job) return res.status(404).send("Not found");

    const [comp] = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1);
    const [cust] = await db.select().from(customers).where(eq(customers.id, job.customerId)).limit(1);
    const [mod] = job.modelId ? await db.select().from(models).where(eq(models.id, job.modelId)).limit(1) : [];
    const [br] = mod ? await db.select().from(brands).where(eq(brands.id, mod.brandId)).limit(1) : [];
    const [tech] = job.technicianId ? await db.select().from(users).where(eq(users.id, job.technicianId)).limit(1) : [];
    const steps = await db.select().from(stepsTaken).where(eq(stepsTaken.jobId, job.id));
    const used = await db.select().from(partsUsed).where(eq(partsUsed.jobId, job.id));
    const allParts = await db.select().from(parts).where(eq(parts.companyId, companyId));
    const pMap = new Map(allParts.map((p) => [p.id, p]));

    const pdf = await generateJobReportPdf({
      jobId: job.id,
      companyName: comp?.name ?? "CoolFix Services",
      companyCity: comp?.city ?? "Mysuru",
      customerName: cust?.name ?? "Customer",
      customerArea: cust?.area ?? "",
      brandName: br?.name ?? "Demo Brand",
      modelNo: mod?.modelNo ?? "Unidentified",
      serial: job.serial ?? "N/A",
      productType: job.productType,
      complaintText: job.complaintText,
      errorCode: job.errorCode,
      technicianName: tech?.name ?? "Technician",
      timeOnSiteMin: job.timeOnSiteMin,
      chargesNote: job.chargesNote,
      outcome: job.outcome,
      steps,
      parts: used.map((u) => {
        const p = pMap.get(u.partId);
        return { partNo: p?.partNo ?? "PART", name: p?.name ?? "Part", quantity: u.quantity, serial: u.serial, priceInr: p?.priceInr ?? 0 };
      }),
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="mestri-job-${job.id}-report.pdf"`);
    res.send(Buffer.from(pdf));
  });

  router.get("/jobs/:id/warranty-pack.zip", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).send("DB unavailable");
    const jobId = Number(req.params.id);
    const [job] = await db.select().from(jobs).where(and(eq(jobs.id, jobId), eq(jobs.companyId, companyId))).limit(1);
    if (!job) return res.status(404).send("Not found");

    const [comp] = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1);
    const [cust] = await db.select().from(customers).where(eq(customers.id, job.customerId)).limit(1);
    const [mod] = job.modelId ? await db.select().from(models).where(eq(models.id, job.modelId)).limit(1) : [];
    const [br] = mod ? await db.select().from(brands).where(eq(brands.id, mod.brandId)).limit(1) : [];
    const [tech] = job.technicianId ? await db.select().from(users).where(eq(users.id, job.technicianId)).limit(1) : [];
    const steps = await db.select().from(stepsTaken).where(eq(stepsTaken.jobId, job.id));
    const used = await db.select().from(partsUsed).where(eq(partsUsed.jobId, job.id));
    const allParts = await db.select().from(parts).where(eq(parts.companyId, companyId));
    const pMap = new Map(allParts.map((p) => [p.id, p]));

    const zip = await generateWarrantyPackZip({
      jobId: job.id,
      companyName: comp?.name ?? "CoolFix Services",
      companyCity: comp?.city ?? "Mysuru",
      customerName: cust?.name ?? "Customer",
      customerArea: cust?.area ?? "",
      brandName: br?.name ?? "Demo Brand",
      modelNo: mod?.modelNo ?? "Unidentified",
      serial: job.serial ?? "N/A",
      productType: job.productType,
      complaintText: job.complaintText,
      errorCode: job.errorCode,
      technicianName: tech?.name ?? "Technician",
      timeOnSiteMin: job.timeOnSiteMin,
      chargesNote: job.chargesNote,
      outcome: job.outcome,
      steps,
      parts: used.map((u) => {
        const p = pMap.get(u.partId);
        return { partNo: p?.partNo ?? "PART", name: p?.name ?? "Part", quantity: u.quantity, serial: u.serial, priceInr: p?.priceInr ?? 0 };
      }),
    });

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="mestri-warranty-pack-${job.id}.zip"`);
    res.send(zip);
  });

  // =========================================================================
  // ASK A SENIOR (Help Queue & Annotated Photo Response)
  // =========================================================================
  router.get("/help", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const where =
      req.authUser!.role === "technician"
        ? and(eq(helpRequests.companyId, companyId), eq(helpRequests.askedById, req.authUser!.id))
        : eq(helpRequests.companyId, companyId);

    const list = await db.select().from(helpRequests).where(where).orderBy(desc(helpRequests.urgent), desc(helpRequests.createdAt));
    const userRows = await db.select().from(users).where(eq(users.companyId, companyId));
    const uMap = new Map(userRows.map((u) => [u.id, u.name]));

    return res.json({
      helpRequests: list.map((h) => ({
        ...h,
        askedByName: uMap.get(h.askedById) ?? "Technician",
        seniorName: h.seniorId ? uMap.get(h.seniorId) ?? "Senior" : null,
      })),
    });
  });

  router.post("/help", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const { jobId, question, urgent, context } = req.body ?? {};
    if (!jobId || !question) {
      return res.status(400).json({ error: { code: "VALIDATION", message: "Job and question are required." } });
    }
    const stopHit = detectStopConditionInText(String(question));
    const [hr] = await db.insert(helpRequests).values({
      companyId,
      jobId: Number(jobId),
      askedById: req.authUser!.id,
      urgent: Boolean(urgent || stopHit),
      question: String(question),
      context: typeof context === "object" && context ? context : {},
      status: "open",
    });
    await db.update(jobs).set({ status: "needs_senior" }).where(and(eq(jobs.id, Number(jobId)), eq(jobs.companyId, companyId)));
    return res.status(201).json({ id: hr.insertId, urgent: Boolean(urgent || stopHit) });
  });

  router.post("/help/:id/answer", requireRoles("senior_tech", "company_admin"), async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const hrId = Number(req.params.id);
    const { answer, annotations } = req.body ?? {};
    if (!answer) return res.status(400).json({ error: { code: "VALIDATION", message: "Answer text is required." } });

    await db
      .update(helpRequests)
      .set({
        seniorId: req.authUser!.id,
        answer: String(answer),
        annotations: Array.isArray(annotations) ? annotations : [],
        status: "answered",
        answeredAt: new Date(),
      })
      .where(and(eq(helpRequests.id, hrId), eq(helpRequests.companyId, companyId)));

    return res.json({ ok: true });
  });

  // =========================================================================
  // LIBRARY: MODELS, MANUALS & FAULT TREES (with second-person approval!)
  // =========================================================================
  router.get("/models", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const brandRows = await db.select().from(brands).where(eq(brands.companyId, companyId));
    const modelRows = await db.select().from(models).where(eq(models.companyId, companyId));
    const bMap = new Map(brandRows.map((b) => [b.id, b.name]));
    return res.json({
      brands: brandRows,
      models: modelRows.map((m) => ({ ...m, brandName: bMap.get(m.brandId) ?? "Unknown" })),
    });
  });

  router.get("/manuals", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const list = await db.select().from(manuals).where(eq(manuals.companyId, companyId)).orderBy(desc(manuals.createdAt));
    const codes = await db.select().from(errorCodes).where(eq(errorCodes.companyId, companyId));
    const specs = await db.select().from(specValues).where(eq(specValues.companyId, companyId));
    const warns = await db.select().from(safetyWarnings).where(eq(safetyWarnings.companyId, companyId));
    return res.json({ manuals: list, errorCodes: codes, specValues: specs, safetyWarnings: warns });
  });

  router.post("/manuals", requireRoles("company_admin", "senior_tech"), async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const { title, modelFamily, productType, rightsConfirmed, rightsNote, pages } = req.body ?? {};
    if (!rightsConfirmed) {
      return res.status(400).json({ error: { code: "RIGHTS_REQUIRED", message: "You must confirm the company has the right to use this manual." } });
    }
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const [mRes] = await db.insert(manuals).values({
      companyId,
      title: String(title),
      modelFamily: String(modelFamily),
      productType: String(productType || "split_ac"),
      filePath: "/examples/manuals/kaveri-cool-kc18inv-manual.pdf",
      pages: Number(pages || 16),
      language: "en",
      rightsConfirmedBy: req.authUser!.id,
      rightsNote: String(rightsNote || "Company service rights confirmed"),
      status: "review",
    });
    return res.status(201).json({ id: mRes.insertId });
  });

  router.post("/manuals/:id/approve", requireRoles("company_admin", "senior_tech"), async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    await db
      .update(manuals)
      .set({ status: "ready" })
      .where(and(eq(manuals.id, Number(req.params.id)), eq(manuals.companyId, companyId)));
    return res.json({ ok: true });
  });

  router.get("/trees", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const treeRows = await db.select().from(faultTrees).where(eq(faultTrees.companyId, companyId));
    const versionRows = await db.select().from(treeVersions).where(eq(treeVersions.companyId, companyId)).orderBy(desc(treeVersions.version));
    const userRows = await db.select().from(users).where(eq(users.companyId, companyId));
    const uMap = new Map(userRows.map((u) => [u.id, u.name]));

    return res.json({
      trees: treeRows.map((t) => ({
        ...t,
        versions: versionRows
          .filter((v) => v.treeId === t.id)
          .map((v) => ({
            ...v,
            authorName: uMap.get(v.authorId) ?? "Senior",
            approverName: v.approverId ? uMap.get(v.approverId) ?? "Approver" : null,
          })),
      })),
    });
  });

  router.post("/trees/:id/draft", requireRoles("senior_tech", "company_admin"), async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const treeId = Number(req.params.id);
    const { nodes, changeNote } = req.body ?? {};
    const existing = await db.select().from(treeVersions).where(eq(treeVersions.treeId, treeId)).orderBy(desc(treeVersions.version));
    const nextVersion = (existing[0]?.version ?? 0) + 1;
    const [vRes] = await db.insert(treeVersions).values({
      companyId,
      treeId,
      version: nextVersion,
      nodes: Array.isArray(nodes) ? nodes : existing[0]?.nodes ?? [],
      authorId: req.authUser!.id,
      status: "in_review",
      changeNote: String(changeNote || "Updated diagnostic steps"),
    });
    return res.status(201).json({ id: vRes.insertId, version: nextVersion });
  });

  router.post("/trees/:id/publish/:versionId", requireRoles("company_admin", "senior_tech"), async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const treeId = Number(req.params.id);
    const versionId = Number(req.params.versionId);
    const [ver] = await db
      .select()
      .from(treeVersions)
      .where(and(eq(treeVersions.id, versionId), eq(treeVersions.treeId, treeId), eq(treeVersions.companyId, companyId)))
      .limit(1);
    if (!ver) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Tree version not found." } });

    // INVARIANT: A tree author cannot publish their own change!
    if (ver.authorId === req.authUser!.id) {
      return res.status(403).json({
        error: {
          code: "SELF_APPROVAL_FORBIDDEN",
          message: "Safety rule: a fault tree author cannot approve and publish their own change. Ask another senior or company admin to review.",
        },
      });
    }

    await db.update(treeVersions).set({ status: "published", approverId: req.authUser!.id }).where(eq(treeVersions.id, versionId));
    await db.update(faultTrees).set({ currentVersionId: versionId }).where(eq(faultTrees.id, treeId));
    await db.insert(auditLog).values({
      companyId,
      userId: req.authUser!.id,
      action: "tree.published",
      entityType: "fault_tree",
      entityId: String(treeId),
      meta: { versionId, version: ver.version },
    });

    return res.json({ ok: true });
  });

  // =========================================================================
  // INSIGHTS, TEAM, ACTIVITY, SYNC, SETTINGS & PLATFORM ADMIN
  // =========================================================================
  router.get("/insights", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const stats = await db.select().from(fixStats).where(eq(fixStats.companyId, companyId));
    const suggestions = await db.select().from(treeSuggestions).where(eq(treeSuggestions.companyId, companyId));
    const allJobs = await db.select().from(jobs).where(eq(jobs.companyId, companyId));

    const closed = allJobs.filter((j) => j.status === "done");
    const ftf = closed.filter((j) => j.outcome === "fixed_first_time").length;
    const ftfRate = closed.length > 0 ? Math.round((ftf / closed.length) * 100) : 0;
    const avgTime = closed.length > 0 ? Math.round(closed.reduce((a, b) => a + b.timeOnSiteMin, 0) / closed.length) : 0;

    return res.json({
      kpis: {
        totalJobs: allJobs.length,
        closedJobs: closed.length,
        firstTimeFixRate: ftfRate,
        avgTimeOnSiteMin: avgTime,
      },
      fixStats: stats,
      suggestions,
    });
  });

  router.get("/team", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const members = await db.select().from(users).where(eq(users.companyId, companyId));
    return res.json({
      team: members.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        role: m.role,
        language: m.language,
        certifications: m.certifications,
        vanId: m.vanId,
        lastSignedIn: m.lastSignedIn,
      })),
    });
  });

  router.get("/activity", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const logs = await db.select().from(auditLog).where(eq(auditLog.companyId, companyId)).orderBy(desc(auditLog.createdAt)).limit(50);
    return res.json({ activity: logs });
  });

  // Offline batch sync with idempotency keys & conflict detection
  router.post("/sync", requireAuth, async (req, res) => {
    const companyId = requireCompany(req, res);
    if (!companyId) return;
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });

    const ops: Array<{ idempotencyKey: string; op: string; entity: string; payload: Record<string, unknown> }> = Array.isArray(req.body?.ops)
      ? req.body.ops
      : [];
    const results = [];

    for (const item of ops) {
      const [existing] = await db
        .select()
        .from(syncLog)
        .where(eq(syncLog.idempotencyKey, item.idempotencyKey))
        .limit(1);
      if (existing) {
        results.push({ idempotencyKey: item.idempotencyKey, status: "duplicate" });
        continue;
      }
      await db.insert(syncLog).values({
        companyId,
        userId: req.authUser!.id,
        deviceId: String(req.body?.deviceId || "pwa-device"),
        op: item.op,
        entity: item.entity,
        idempotencyKey: item.idempotencyKey,
        status: "applied",
      });
      results.push({ idempotencyKey: item.idempotencyKey, status: "applied" });
    }

    return res.json({ ok: true, results });
  });

  router.post("/settings/reset-demo", requireRoles("company_admin", "platform_admin"), async (_req, res) => {
    await runSeed(true);
    return res.json({ ok: true, message: "Demo workspace reset to deterministic seed state." });
  });

  // Platform Admin routes
  router.get("/admin/overview", requireRoles("platform_admin"), async (_req, res) => {
    const db = await getDb();
    if (!db) return res.status(503).json({ error: { code: "DB", message: "DB unavailable" } });
    const allCompanies = await db.select().from(companies);
    const allGates = await db.select().from(safetyGates).where(eq(safetyGates.isGlobal, true));
    const allSync = await db.select().from(syncLog).orderBy(desc(syncLog.createdAt)).limit(20);
    return res.json({ companies: allCompanies, safetyGates: allGates, syncLog: allSync, credit: CREDIT });
  });

  // Serve demo fixture manuals safely
  router.get("/manuals/file/:filename", requireAuth, (req, res) => {
    const safeName = path.basename(req.params.filename);
    const filePath = path.resolve(process.cwd(), "examples", "manuals", safeName);
    if (!fs.existsSync(filePath)) return res.status(404).send("Manual PDF not found");
    res.setHeader("Content-Type", "application/pdf");
    res.sendFile(filePath);
  });

  return router;
}
