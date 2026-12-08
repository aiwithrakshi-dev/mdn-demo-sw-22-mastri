/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React from "react";
import { CheckCircle2, HardDriveDownload } from "lucide-react";

export interface ModelPlateProps {
  brand: string;
  modelNo: string;
  serial?: string | null;
  productType: string;
  specs?: Record<string, string>;
  offlineReady?: boolean;
  compact?: boolean;
}

export function ModelPlate({
  brand,
  modelNo,
  serial,
  productType,
  specs = {},
  offlineReady = true,
  compact = false,
}: ModelPlateProps) {
  return (
    <div className={`rating-plate ${compact ? "p-4" : "p-5"}`}>
      {/* Four industrial corner rivets */}
      <span className="rating-plate-rivet top-2 left-2" aria-hidden="true" />
      <span className="rating-plate-rivet top-2 right-2" aria-hidden="true" />
      <span className="rating-plate-rivet bottom-2 left-2" aria-hidden="true" />
      <span className="rating-plate-rivet bottom-2 right-2" aria-hidden="true" />

      <div className="px-2">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 mb-3">
          <div>
            <div className="text-label uppercase tracking-wider text-[var(--ink-2)]">
              {brand} · {productType.replace(/_/g, " ")}
            </div>
            <div className="text-code text-lg font-bold text-[var(--ink)] mt-0.5">
              Model {modelNo}
            </div>
          </div>
          {offlineReady && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--surface-2)] text-[var(--pass)] text-label font-semibold">
              <HardDriveDownload className="w-3.5 h-3.5" aria-hidden="true" />
              Manual cached
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-body-sm">
          {serial && (
            <div>
              <div className="text-label text-[var(--ink-2)]">Serial</div>
              <div className="text-code text-[var(--ink)] truncate">{serial}</div>
            </div>
          )}
          {Object.entries(specs)
            .slice(0, compact ? 2 : 4)
            .map(([k, v]) => (
              <div key={k}>
                <div className="text-label text-[var(--ink-2)] capitalize">{k.replace(/([A-Z])/g, " $1")}</div>
                <div className="font-semibold text-[var(--ink)]">{v}</div>
              </div>
            ))}
        </div>

        {!compact && (
          <div className="mt-3 pt-2 border-t border-[var(--line)] flex items-center gap-1.5 text-label text-[var(--pass)]">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Catalogue matched · Fictional demo rating plate</span>
          </div>
        )}
      </div>
    </div>
  );
}
