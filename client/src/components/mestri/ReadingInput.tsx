/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useState } from "react";
import { CheckCircle2, AlertTriangle, Gauge } from "lucide-react";

export interface ReadingInputProps {
  min: number;
  max: number;
  unit: string;
  manualPage: number;
  onSubmit: (value: number, unit: string) => void;
  submitting?: boolean;
}

export function ReadingInput({ min, max, unit, manualPage, onSubmit, submitting = false }: ReadingInputProps) {
  const [raw, setRaw] = useState("");
  const num = raw.trim() === "" ? null : Number(raw);
  const hasNum = num !== null && !Number.isNaN(num);
  const inRange = hasNum ? num >= min && num <= max : null;

  // Compute visual marker position along range bar (0% to 100%)
  const span = Math.max(max - min, 1);
  const barMin = Math.max(0, min - span * 0.8);
  const barMax = max + span * 0.8;
  const pct = (v: number) => Math.max(2, Math.min(98, ((v - barMin) / (barMax - barMin)) * 100));

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-[var(--radius-md)] bg-[var(--surface-2)] border border-[var(--line)]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-label text-[var(--ink-2)] flex items-center gap-1.5">
            <Gauge className="w-4 h-4" aria-hidden="true" />
            Manual expected range
          </span>
          <span className="text-label text-[var(--link)] font-semibold">Manual p. {manualPage}</span>
        </div>
        <div className="text-code text-lg font-bold text-[var(--ink)]">
          {min} to {max} {unit}
        </div>

        {/* Visual range bar */}
        <div className="relative h-4 rounded-full bg-[var(--line)] mt-4 mb-2 overflow-hidden">
          <div
            className="absolute top-0 bottom-0 bg-[var(--pass)] opacity-40"
            style={{ left: `${pct(min)}%`, width: `${Math.max(8, pct(max) - pct(min))}%` }}
          />
          {hasNum && (
            <div
              className="absolute top-0 bottom-0 w-2.5 -ml-1 rounded-full transition-all duration-200"
              style={{
                left: `${pct(num)}%`,
                backgroundColor: inRange ? "var(--pass)" : "var(--out)",
              }}
            />
          )}
        </div>
        <div className="flex justify-between text-label text-[var(--ink-2)]">
          <span>{barMin.toFixed(1)} {unit}</span>
          <span className="font-bold text-[var(--pass)]">{min}–{max} {unit}</span>
          <span>{barMax.toFixed(1)} {unit}</span>
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="number"
          step="any"
          inputMode="decimal"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder={`Enter reading in ${unit}`}
          aria-label={`Measured value in ${unit}`}
          className="flex-1 min-h-[56px] px-4 rounded-[var(--radius-md)] border-2 border-[var(--ink)] bg-[var(--surface)] text-reading text-2xl text-[var(--ink)]"
        />
        <div className="min-h-[56px] px-4 rounded-[var(--radius-md)] border-2 border-[var(--line)] bg-[var(--surface-2)] flex items-center font-bold text-[var(--ink)]">
          {unit}
        </div>
      </div>

      {hasNum && (
        <div
          role="status"
          className={`p-3.5 rounded-[var(--radius-md)] border-2 flex items-center gap-2.5 font-semibold ${
            inRange
              ? "border-[var(--pass)] text-[var(--pass)] bg-[var(--surface)]"
              : "border-[var(--out)] text-[var(--out)] bg-[var(--surface)]"
          }`}
        >
          {inRange ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <span>
            Reading {num} {unit} · manual range {min} to {max} {unit} (p. {manualPage}) —{" "}
            {inRange ? "IN RANGE" : "OUT OF RANGE"}
          </span>
        </div>
      )}

      <button
        type="button"
        disabled={!hasNum || submitting}
        onClick={() => hasNum && onSubmit(num, unit)}
        className="w-full min-h-[64px] px-6 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold text-lg border-2 border-[var(--ink)] disabled:opacity-45"
      >
        {submitting ? "Evaluating reading..." : "Record reading & continue"}
      </button>
    </div>
  );
}
