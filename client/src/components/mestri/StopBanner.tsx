/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useState } from "react";
import { OctagonAlert, X } from "lucide-react";
import { STOP_CONDITIONS, type Language } from "@shared/domain";

export interface StopBannerProps {
  open: boolean;
  language: Language;
  onClose: () => void;
  onConfirmStop: (reason: string) => Promise<void> | void;
  submitting?: boolean;
}

export function StopBanner({ open, language, onClose, onConfirmStop, submitting = false }: StopBannerProps) {
  const [selected, setSelected] = useState<string>(STOP_CONDITIONS[0].en);

  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="stop-banner-title"
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-[var(--radius-lg)] border-2 border-[var(--stop)] bg-[var(--surface)] shadow-[var(--shadow-2)] overflow-hidden">
        <div className="bg-[var(--stop)] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <OctagonAlert className="w-6 h-6" aria-hidden="true" />
            <h2 id="stop-banner-title" className="text-h2 m-0 text-white">
              Stop work — Danger sign
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cancel stop dialog"
            className="w-10 h-10 rounded-[var(--radius-sm)] flex items-center justify-center hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-body-sm text-[var(--ink)] m-0 font-medium">
            Step back immediately, keep power isolated, and select what you observed. Mestri will halt the diagnostic flow and open an <strong>URGENT Ask a senior</strong> request.
          </p>

          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {STOP_CONDITIONS.map((c) => {
              const label = c[language] || c.en;
              const active = selected === c.en;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelected(c.en)}
                  className={`w-full min-h-[48px] px-4 py-2.5 rounded-[var(--radius-md)] border-2 text-left font-semibold text-body-sm ${
                    active
                      ? "border-[var(--stop)] bg-[var(--surface-2)] text-[var(--stop)]"
                      : "border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--line)] font-semibold text-[var(--ink)]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => onConfirmStop(selected)}
              className="flex-1 min-h-[52px] rounded-[var(--radius-md)] bg-[var(--stop)] text-white font-bold"
            >
              {submitting ? "Escalating..." : "Halt job & alert senior"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
