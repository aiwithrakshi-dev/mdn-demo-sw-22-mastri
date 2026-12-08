/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect, useState } from "react";
import { Wifi, WifiOff, RefreshCw } from "lucide-react";
import { flushSyncQueue, getPendingSyncCount } from "@/lib/offlineDb";
import { toast } from "sonner";

export function OfflineChip() {
  const [online, setOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const refreshCount = async () => {
    try {
      setPending(await getPendingSyncCount());
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshCount();
    const onUp = async () => {
      setOnline(true);
      const res = await flushSyncQueue();
      if (res.synced > 0) toast.success(`Synced ${res.synced} offline step(s) to server.`);
      refreshCount();
    };
    const onDown = () => setOnline(false);
    window.addEventListener("online", onUp);
    window.addEventListener("offline", onDown);
    const timer = setInterval(refreshCount, 4000);
    return () => {
      window.removeEventListener("online", onUp);
      window.removeEventListener("offline", onDown);
      clearInterval(timer);
    };
  }, []);

  const manualSync = async () => {
    if (!online) {
      toast.info("Working offline — changes are saved locally in IndexedDB and will sync automatically.");
      return;
    }
    setSyncing(true);
    try {
      const res = await flushSyncQueue();
      await refreshCount();
      toast.success(res.synced > 0 ? `Synced ${res.synced} item(s).` : "Everything is synced.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <button
      type="button"
      onClick={manualSync}
      aria-label={online ? `Online, ${pending} pending sync items` : `Offline mode, ${pending} queued`}
      className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-label font-semibold ${
        online
          ? "border-[var(--pass)] bg-[var(--surface)] text-[var(--pass)]"
          : "border-[var(--out)] bg-[var(--surface-2)] text-[var(--out)]"
      }`}
    >
      {online ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
      <span>{online ? (pending > 0 ? `Sync (${pending})` : "Online · Cached") : `Offline (${pending} queued)`}</span>
      {syncing && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
    </button>
  );
}
