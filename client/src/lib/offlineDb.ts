/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import Dexie, { type Table } from "dexie";
import { apiFetch } from "./api";

export interface CachedJob {
  jobId: number;
  updatedAt: number;
  payload: any;
}

export interface QueuedOp {
  id?: number;
  idempotencyKey: string;
  op: string;
  entity: string;
  endpoint: string;
  method: string;
  payload: Record<string, unknown>;
  createdAt: number;
  status: "pending" | "synced" | "conflict";
  conflictDetail?: string;
}

class MestriOfflineDb extends Dexie {
  jobsCache!: Table<CachedJob, number>;
  syncQueue!: Table<QueuedOp, number>;

  constructor() {
    super("mestri_offline_v1");
    this.version(1).stores({
      jobsCache: "jobId, updatedAt",
      syncQueue: "++id, idempotencyKey, status, createdAt",
    });
  }
}

export const offlineDb = new MestriOfflineDb();

export async function cacheJobBundle(jobId: number, payload: any) {
  await offlineDb.jobsCache.put({ jobId, updatedAt: Date.now(), payload });
}

export async function getCachedJobBundle(jobId: number) {
  const row = await offlineDb.jobsCache.get(jobId);
  return row?.payload ?? null;
}

export async function enqueueOfflineOp(op: Omit<QueuedOp, "id" | "createdAt" | "status">) {
  await offlineDb.syncQueue.add({
    ...op,
    createdAt: Date.now(),
    status: "pending",
  });
}

export async function getPendingSyncCount(): Promise<number> {
  return offlineDb.syncQueue.where("status").equals("pending").count();
}

export async function flushSyncQueue(): Promise<{ synced: number; failed: number }> {
  const pending = await offlineDb.syncQueue.where("status").equals("pending").toArray();
  if (pending.length === 0) return { synced: 0, failed: 0 };

  let synced = 0;
  let failed = 0;

  for (const item of pending) {
    try {
      await apiFetch(item.endpoint, {
        method: item.method,
        body: JSON.stringify({ ...item.payload, offlineCreated: true, idempotencyKey: item.idempotencyKey }),
      });
      await apiFetch("/sync", {
        method: "POST",
        body: JSON.stringify({
          deviceId: "pwa-tech-browser",
          ops: [{ idempotencyKey: item.idempotencyKey, op: item.op, entity: item.entity, payload: item.payload }],
        }),
      });
      if (item.id != null) {
        await offlineDb.syncQueue.update(item.id, { status: "synced" });
      }
      synced++;
    } catch {
      failed++;
    }
  }
  return { synced, failed };
}

export async function clearOfflineCacheOnLogout() {
  await offlineDb.jobsCache.clear();
  await offlineDb.syncQueue.clear();
}
