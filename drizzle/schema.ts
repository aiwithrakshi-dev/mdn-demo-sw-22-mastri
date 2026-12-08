/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import {
  boolean,
  double,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  city: varchar("city", { length: 80 }).notNull(),
  productTypes: json("productTypes").$type<string[]>().notNull(),
  planName: varchar("planName", { length: 80 }).default("Demo plan, no billing").notNull(),
  quotas: json("quotas").$type<{ maxTechs: number; maxManuals: number; maxJobsPerMonth: number }>().notNull(),
  settings: json("settings").$type<{ defaultLang: string; warrantyAdapter: string; messagingAdapter: string }>().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId"),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
    role: mysqlEnum("role", [
      "platform_admin",
      "company_admin",
      "dispatcher",
      "senior_tech",
      "technician",
    ]).notNull(),
    pinHash: varchar("pinHash", { length: 255 }),
    language: mysqlEnum("language", ["en", "kn", "hi"]).default("en").notNull(),
    certifications: json("certifications").$type<string[]>().notNull(),
    vanId: int("vanId"),
    failedLogins: int("failedLogins").default(0).notNull(),
    lockedUntil: timestamp("lockedUntil"),
    lastSignedIn: timestamp("lastSignedIn"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("users_company_idx").on(t.companyId)]
);

export const sessions = mysqlTable(
  "sessions",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
    deviceType: mysqlEnum("deviceType", ["phone", "console"]).default("console").notNull(),
    stepUpUntil: timestamp("stepUpUntil"),
    expiresAt: timestamp("expiresAt").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)]
);

export const invites = mysqlTable(
  "invites",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    role: mysqlEnum("role", ["company_admin", "dispatcher", "senior_tech", "technician"]).notNull(),
    tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
    invitedBy: int("invitedBy").notNull(),
    expiresAt: timestamp("expiresAt").notNull(),
    usedAt: timestamp("usedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("invites_company_idx").on(t.companyId)]
);

export const passwordResets = mysqlTable("passwordResets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const vans = mysqlTable(
  "vans",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    name: varchar("name", { length: 80 }).notNull(),
    plateNo: varchar("plateNo", { length: 32 }).notNull(),
    technicianId: int("technicianId"),
    area: varchar("area", { length: 80 }).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("vans_company_idx").on(t.companyId)]
);

export const brands = mysqlTable(
  "brands",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    name: varchar("name", { length: 100 }).notNull(),
    country: varchar("country", { length: 64 }).default("India (Fictional Demo)").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("brands_company_idx").on(t.companyId)]
);

export const models = mysqlTable(
  "models",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    brandId: int("brandId").notNull(),
    family: varchar("family", { length: 80 }).notNull(),
    productType: mysqlEnum("productType", [
      "split_ac",
      "window_ac",
      "refrigerator",
      "washing_machine",
      "ro_purifier",
      "solar_inverter",
      "ev_charger",
    ]).notNull(),
    modelNo: varchar("modelNo", { length: 80 }).notNull(),
    platePatterns: json("platePatterns").$type<{ modelRegex: string; serialRegex: string }>().notNull(),
    specs: json("specs").$type<Record<string, string>>().notNull(),
    imagePath: varchar("imagePath", { length: 255 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("models_company_idx").on(t.companyId), index("models_no_idx").on(t.modelNo)]
);

export const manuals = mysqlTable(
  "manuals",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    modelFamily: varchar("modelFamily", { length: 80 }).notNull(),
    productType: varchar("productType", { length: 40 }).notNull(),
    filePath: varchar("filePath", { length: 255 }).notNull(),
    pages: int("pages").default(12).notNull(),
    language: varchar("language", { length: 16 }).default("en").notNull(),
    rightsConfirmedBy: int("rightsConfirmedBy").notNull(),
    rightsNote: varchar("rightsNote", { length: 255 }).notNull(),
    status: mysqlEnum("status", ["ingesting", "review", "ready", "failed"]).default("ready").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("manuals_company_idx").on(t.companyId)]
);

export const manualChunks = mysqlTable(
  "manualChunks",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    manualId: int("manualId").notNull(),
    sectionHeading: varchar("sectionHeading", { length: 160 }).notNull(),
    page: int("page").notNull(),
    text: text("text").notNull(),
    kind: mysqlEnum("kind", ["text", "table", "warning"]).default("text").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("chunks_manual_idx").on(t.manualId), index("chunks_company_idx").on(t.companyId)]
);

export const errorCodes = mysqlTable(
  "errorCodes",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    manualId: int("manualId").notNull(),
    modelFamily: varchar("modelFamily", { length: 80 }).notNull(),
    code: varchar("code", { length: 32 }).notNull(),
    meaning: text("meaning").notNull(),
    manualPage: int("manualPage").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("ec_company_idx").on(t.companyId), index("ec_code_idx").on(t.code)]
);

export const specValues = mysqlTable(
  "specValues",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    manualId: int("manualId").notNull(),
    modelFamily: varchar("modelFamily", { length: 80 }).notNull(),
    name: varchar("name", { length: 140 }).notNull(),
    valueText: varchar("valueText", { length: 80 }).notNull(),
    minVal: double("minVal"),
    maxVal: double("maxVal"),
    unit: varchar("unit", { length: 32 }).notNull(),
    conditions: varchar("conditions", { length: 160 }),
    manualPage: int("manualPage").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("spec_company_idx").on(t.companyId)]
);

export const safetyWarnings = mysqlTable(
  "safetyWarnings",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    manualId: int("manualId").notNull(),
    productType: varchar("productType", { length: 40 }).notNull(),
    manualPage: int("manualPage").notNull(),
    severity: mysqlEnum("severity", ["danger", "warning", "caution"]).default("warning").notNull(),
    text: text("text").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("warn_company_idx").on(t.companyId)]
);

export const safetyGates = mysqlTable(
  "safetyGates",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId"),
    productType: varchar("productType", { length: 40 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    steps: json("steps").$type<Array<{ id: string; en: string; kn: string; hi: string }>>().notNull(),
    requiredCertification: varchar("requiredCertification", { length: 80 }),
    isGlobal: boolean("isGlobal").default(true).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("sg_product_idx").on(t.productType)]
);

export const faultTrees = mysqlTable(
  "faultTrees",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    modelFamily: varchar("modelFamily", { length: 80 }).notNull(),
    productType: varchar("productType", { length: 40 }).notNull(),
    symptomOrCode: varchar("symptomOrCode", { length: 120 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    currentVersionId: int("currentVersionId"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("ft_company_idx").on(t.companyId)]
);

export interface TreeNode {
  id: string;
  type: "safety_gate" | "check" | "measure" | "action" | "fix" | "wait" | "escalate";
  title: { en: string; kn: string; hi: string };
  instruction: { en: string; kn: string; hi: string };
  manualRef: { manualTitle: string; page: number; excerpt: string };
  warning?: string;
  requiredCertification?: string;
  expected?: { min: number; max: number; unit: string; physicalMin?: number; physicalMax?: number };
  waitSeconds?: number;
  partNos?: string[];
  branches: {
    yes?: string;
    no?: string;
    in_range?: string;
    out_of_range?: string;
    next?: string;
  };
}

export const treeVersions = mysqlTable(
  "treeVersions",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    treeId: int("treeId").notNull(),
    version: int("version").notNull(),
    nodes: json("nodes").$type<TreeNode[]>().notNull(),
    authorId: int("authorId").notNull(),
    approverId: int("approverId"),
    status: mysqlEnum("status", ["draft", "in_review", "published"]).default("draft").notNull(),
    changeNote: varchar("changeNote", { length: 255 }).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("tv_tree_idx").on(t.treeId), index("tv_company_idx").on(t.companyId)]
);

export const customers = mysqlTable(
  "customers",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    phoneEnc: text("phoneEnc").notNull(),
    addressEnc: text("addressEnc").notNull(),
    area: varchar("area", { length: 80 }).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("cust_company_idx").on(t.companyId)]
);

export const jobs = mysqlTable(
  "jobs",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    customerId: int("customerId").notNull(),
    productType: varchar("productType", { length: 40 }).notNull(),
    modelId: int("modelId"),
    serial: varchar("serial", { length: 80 }),
    complaintText: text("complaintText").notNull(),
    complaintLanguage: varchar("complaintLanguage", { length: 16 }).default("en").notNull(),
    errorCode: varchar("errorCode", { length: 32 }),
    technicianId: int("technicianId"),
    scheduledAt: timestamp("scheduledAt").notNull(),
    status: mysqlEnum("status", [
      "assigned",
      "on_the_way",
      "on_site",
      "diagnosing",
      "fixing",
      "testing",
      "done",
      "needs_senior",
      "parts_needed",
      "revisit",
      "cancelled",
    ])
      .default("assigned")
      .notNull(),
    outcome: mysqlEnum("outcome", [
      "fixed_first_time",
      "fixed_after_revisit",
      "not_fixed",
      "replaced_unit",
    ]),
    safetyGateCompletedAt: timestamp("safetyGateCompletedAt"),
    activeTreeId: int("activeTreeId"),
    activeTreeVersionId: int("activeTreeVersionId"),
    revisitOf: int("revisitOf"),
    timeOnSiteMin: int("timeOnSiteMin").default(0).notNull(),
    chargesNote: varchar("chargesNote", { length: 255 }),
    closedAt: timestamp("closedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("jobs_company_idx").on(t.companyId), index("jobs_tech_idx").on(t.technicianId)]
);

export const stepsTaken = mysqlTable(
  "stepsTaken",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    jobId: int("jobId").notNull(),
    treeVersionId: int("treeVersionId").notNull(),
    nodeId: varchar("nodeId", { length: 64 }).notNull(),
    nodeType: varchar("nodeType", { length: 32 }).notNull(),
    instruction: text("instruction").notNull(),
    answer: varchar("answer", { length: 160 }),
    readingValue: double("readingValue"),
    unit: varchar("unit", { length: 32 }),
    expectedRange: varchar("expectedRange", { length: 80 }),
    manualPage: int("manualPage"),
    inRange: boolean("inRange"),
    photoPath: varchar("photoPath", { length: 255 }),
    offlineCreated: boolean("offlineCreated").default(false).notNull(),
    idempotencyKey: varchar("idempotencyKey", { length: 128 }),
    at: timestamp("at").defaultNow().notNull(),
  },
  (t) => [index("st_job_idx").on(t.jobId), index("st_company_idx").on(t.companyId)]
);

export const parts = mysqlTable(
  "parts",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    partNo: varchar("partNo", { length: 64 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    category: varchar("category", { length: 64 }).notNull(),
    compatibleFamilies: json("compatibleFamilies").$type<string[]>().notNull(),
    priceInr: int("priceInr").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("parts_company_idx").on(t.companyId)]
);

export const vanStock = mysqlTable(
  "vanStock",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    vanId: int("vanId").notNull(),
    partId: int("partId").notNull(),
    quantity: int("quantity").default(0).notNull(),
    reorderLevel: int("reorderLevel").default(2).notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("vs_van_idx").on(t.vanId), index("vs_company_idx").on(t.companyId)]
);

export const partsUsed = mysqlTable(
  "partsUsed",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    jobId: int("jobId").notNull(),
    partId: int("partId").notNull(),
    vanId: int("vanId"),
    quantity: int("quantity").default(1).notNull(),
    serial: varchar("serial", { length: 80 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("pu_job_idx").on(t.jobId), index("pu_company_idx").on(t.companyId)]
);

export const helpRequests = mysqlTable(
  "helpRequests",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    jobId: int("jobId").notNull(),
    askedById: int("askedById").notNull(),
    urgent: boolean("urgent").default(false).notNull(),
    question: text("question").notNull(),
    context: json("context").$type<Record<string, unknown>>().notNull(),
    status: mysqlEnum("status", ["open", "answered", "resolved"]).default("open").notNull(),
    seniorId: int("seniorId"),
    answer: text("answer"),
    annotations: json("annotations").$type<Array<{ type: "circle" | "arrow" | "label"; x: number; y: number; text?: string }>>(),
    answeredAt: timestamp("answeredAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("hr_company_idx").on(t.companyId), index("hr_job_idx").on(t.jobId)]
);

export const reports = mysqlTable(
  "reports",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    jobId: int("jobId").notNull(),
    pdfPath: varchar("pdfPath", { length: 255 }),
    signatureData: text("signatureData"),
    customerName: varchar("customerName", { length: 120 }),
    shareTokenHash: varchar("shareTokenHash", { length: 128 }).notNull().unique(),
    shareToken: varchar("shareToken", { length: 128 }).notNull(),
    sentVia: varchar("sentVia", { length: 32 }).default("whatsapp_simulated").notNull(),
    warrantyPackPath: varchar("warrantyPackPath", { length: 255 }),
    expiresAt: timestamp("expiresAt").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("rep_company_idx").on(t.companyId), index("rep_job_idx").on(t.jobId)]
);

export const fixStats = mysqlTable(
  "fixStats",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    modelFamily: varchar("modelFamily", { length: 80 }).notNull(),
    symptomOrCode: varchar("symptomOrCode", { length: 120 }).notNull(),
    fixNodeId: varchar("fixNodeId", { length: 64 }).notNull(),
    fixLabel: varchar("fixLabel", { length: 200 }).notNull(),
    attempts: int("attempts").default(0).notNull(),
    resolved: int("resolved").default(0).notNull(),
    revisits: int("revisits").default(0).notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (t) => [index("fs_company_idx").on(t.companyId)]
);

export const treeSuggestions = mysqlTable(
  "treeSuggestions",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    treeId: int("treeId").notNull(),
    nodeId: varchar("nodeId", { length: 64 }).notNull(),
    reason: text("reason").notNull(),
    evidence: text("evidence").notNull(),
    status: mysqlEnum("status", ["open", "applied", "dismissed"]).default("open").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("ts_company_idx").on(t.companyId)]
);

export const syncLog = mysqlTable(
  "syncLog",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId").notNull(),
    userId: int("userId").notNull(),
    deviceId: varchar("deviceId", { length: 80 }).notNull(),
    op: varchar("op", { length: 64 }).notNull(),
    entity: varchar("entity", { length: 64 }).notNull(),
    idempotencyKey: varchar("idempotencyKey", { length: 128 }).notNull().unique(),
    status: mysqlEnum("status", ["applied", "conflict", "duplicate"]).notNull(),
    conflictDetail: text("conflictDetail"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("sync_company_idx").on(t.companyId)]
);

export const auditLog = mysqlTable(
  "auditLog",
  {
    id: int("id").autoincrement().primaryKey(),
    companyId: int("companyId"),
    userId: int("userId"),
    action: varchar("action", { length: 80 }).notNull(),
    entityType: varchar("entityType", { length: 64 }).notNull(),
    entityId: varchar("entityId", { length: 64 }),
    meta: json("meta").$type<Record<string, unknown>>(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (t) => [index("audit_company_idx").on(t.companyId)]
);

export const videos = mysqlTable("videos", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  title: varchar("title", { length: 160 }).notNull(),
  chapterNumber: varchar("chapterNumber", { length: 16 }),
  durationSec: int("durationSec").notNull(),
  mp4Path: varchar("mp4Path", { length: 255 }).notNull(),
  mp4720Path: varchar("mp4720Path", { length: 255 }),
  webmPath: varchar("webmPath", { length: 255 }),
  posterPath: varchar("posterPath", { length: 255 }).notNull(),
  captionsPath: varchar("captionsPath", { length: 255 }),
  chaptersPath: varchar("chaptersPath", { length: 255 }),
  transcript: text("transcript"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
