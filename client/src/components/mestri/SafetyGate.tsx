/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useState } from "react";
import { ShieldAlert, CheckSquare, Square, Lock } from "lucide-react";
import type { Language } from "@shared/domain";

export interface SafetyGateStep {
  id: string;
  en: string;
  kn: string;
  hi: string;
}

export interface SafetyGateProps {
  title: string;
  steps: SafetyGateStep[];
  language: Language;
  certificationBlocked?: string | null;
  onComplete: (checkedIds: string[]) => Promise<void> | void;
  onEscalate?: () => void;
  submitting?: boolean;
}

export function SafetyGate({
  title,
  steps,
  language,
  certificationBlocked,
  onComplete,
  onEscalate,
  submitting = false,
}: SafetyGateProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const checkedIds = steps.filter((s) => checked[s.id]).map((s) => s.id);
  const allChecked = steps.length > 0 && checkedIds.length === steps.length;

  return (
    <section
      aria-label="Mandatory Safety Gate"
      className="rounded-[var(--radius-lg)] border-2 border-[var(--ink)] bg-[var(--surface)] overflow-hidden shadow-[var(--shadow-2)]"
    >
      {/* Hazard stripes strictly reserved for SafetyGate */}
      <div className="hazard-stripe-bar h-5 w-full" aria-hidden="true" />

      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-11 h-11 rounded-[var(--radius-md)] bg-[var(--stop)] text-white flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="text-label uppercase tracking-wider text-[var(--stop)] font-bold">
              Safety Gate · Cannot be skipped
            </div>
            <h2 className="text-step text-[var(--ink)] mt-0.5">{title}</h2>
          </div>
        </div>

        {certificationBlocked ? (
          <div className="p-4 rounded-[var(--radius-md)] border-2 border-[var(--stop)] bg-[var(--surface-2)] space-y-3">
            <div className="flex items-start gap-2.5 text-[var(--stop)] font-semibold">
              <Lock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="m-0">{certificationBlocked}</p>
            </div>
            {onEscalate && (
              <button
                type="button"
                onClick={onEscalate}
                className="w-full min-h-[56px] px-5 rounded-[var(--radius-md)] bg-[var(--stop)] text-white font-bold text-base"
              >
                Escalate to certified senior technician
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-3 mb-5">
              {steps.map((step) => {
                const isDone = Boolean(checked[step.id]);
                const text = step[language] || step.en;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="checkbox"
                    aria-checked={isDone}
                    onClick={() => toggle(step.id)}
                    className={`w-full min-h-[56px] p-4 rounded-[var(--radius-md)] border-2 text-left flex items-start gap-3 transition-colors ${
                      isDone
                        ? "border-[var(--pass)] bg-[var(--surface-2)]"
                        : "border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-2)]"
                    }`}
                  >
                    {isDone ? (
                      <CheckSquare className="w-6 h-6 text-[var(--pass)] shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Square className="w-6 h-6 text-[var(--ink-2)] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span className="font-medium text-[var(--ink)] leading-snug">{text}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!allChecked || submitting}
              onClick={() => onComplete(checkedIds)}
              className="w-full min-h-[64px] px-6 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-lg border-2 border-[var(--ink)] disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {submitting
                ? "Recording safety sign-off..."
                : allChecked
                ? "Confirm all safety checks & start diagnosis"
                : `Confirm all ${steps.length} safety checks to unlock (${checkedIds.length}/${steps.length})`}
            </button>
          </>
        )}
      </div>

      <div className="hazard-stripe-bar h-3 w-full" aria-hidden="true" />
    </section>
  );
}
