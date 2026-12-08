/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useState } from "react";
import { Circle, Tag, Trash2 } from "lucide-react";

export interface PhotoAnnotation {
  type: "circle" | "arrow" | "label";
  x: number;
  y: number;
  text?: string;
}

export interface PhotoAnnotatorProps {
  annotations: PhotoAnnotation[];
  onChange?: (next: PhotoAnnotation[]) => void;
  readOnly?: boolean;
}

export function PhotoAnnotator({ annotations, onChange, readOnly = false }: PhotoAnnotatorProps) {
  const [tool, setTool] = useState<"circle" | "label">("circle");
  const [labelText, setLabelText] = useState("Check 2.5 µF capacitor here");

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (readOnly || !onChange) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 400);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 240);
    onChange([
      ...annotations,
      tool === "circle" ? { type: "circle", x, y } : { type: "label", x, y, text: labelText || "Check here" },
    ]);
  };

  return (
    <div className="space-y-2.5">
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTool("circle")}
            className={`h-9 px-3 rounded-[var(--radius-sm)] border text-label inline-flex items-center gap-1.5 ${
              tool === "circle"
                ? "bg-[var(--primary)] text-[var(--on-primary)] border-[var(--ink)]"
                : "bg-[var(--surface)] text-[var(--ink)] border-[var(--line)]"
            }`}
          >
            <Circle className="w-4 h-4" /> Highlight circle
          </button>
          <button
            type="button"
            onClick={() => setTool("label")}
            className={`h-9 px-3 rounded-[var(--radius-sm)] border text-label inline-flex items-center gap-1.5 ${
              tool === "label"
                ? "bg-[var(--primary)] text-[var(--on-primary)] border-[var(--ink)]"
                : "bg-[var(--surface)] text-[var(--ink)] border-[var(--line)]"
            }`}
          >
            <Tag className="w-4 h-4" /> Callout label
          </button>
          {tool === "label" && (
            <input
              type="text"
              value={labelText}
              onChange={(e) => setLabelText(e.target.value)}
              className="h-9 px-2.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] text-body-sm flex-1 min-w-[160px]"
              placeholder="Callout text..."
            />
          )}
          {annotations.length > 0 && onChange && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="h-9 px-3 rounded-[var(--radius-sm)] border border-[var(--line)] text-label text-[var(--stop)] inline-flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>
      )}

      <div className="rounded-[var(--radius-md)] border-2 border-[var(--line)] overflow-hidden bg-[#17191B]">
        <svg
          viewBox="0 0 400 240"
          onClick={handleSvgClick}
          className={`w-full h-auto block ${readOnly ? "" : "cursor-crosshair"}`}
          role="img"
          aria-label="Outdoor AC terminal and capacitor inspection photo with senior annotations"
        >
          {/* Realistic technical schematic backdrop of outdoor AC control box */}
          <rect width="400" height="240" fill="#1C2024" />
          <rect x="24" y="22" width="352" height="196" rx="8" fill="#262B30" stroke="#4A4D50" strokeWidth="2" />
          {/* Main PCB */}
          <rect x="44" y="42" width="140" height="110" rx="4" fill="#14532D" stroke="#22C55E" strokeWidth="1.5" />
          <text x="54" y="64" fill="#E9E9E4" fontSize="11" fontFamily="monospace">OUTDOOR PCB (KC-18INV)</text>
          <rect x="58" y="78" width="36" height="24" fill="#0D0E0F" />
          <rect x="108" y="78" width="52" height="44" fill="#0D0E0F" />
          {/* Terminal Block */}
          <rect x="44" y="168" width="140" height="32" rx="3" fill="#33373B" stroke="#B3B6B8" />
          <text x="56" y="188" fill="#F2F2EE" fontSize="10" fontFamily="monospace">L   N   COM   PE</text>
          {/* Fan Run Capacitor */}
          <rect x="236" y="56" width="110" height="68" rx="6" fill="#0D0E0F" stroke="#FFC21A" strokeWidth="2" />
          <text x="248" y="84" fill="#FFC21A" fontSize="11" fontFamily="monospace" fontWeight="bold">FAN CAP 2.5 µF</text>
          <text x="248" y="102" fill="#B3B6B8" fontSize="9.5" fontFamily="monospace">450V AC · CBB61</text>
          {/* Fan Motor Leads */}
          <line x1="184" y1="88" x2="236" y2="88" stroke="#FB923C" strokeWidth="3" />
          <line x1="184" y1="102" x2="236" y2="102" stroke="#8DB2FF" strokeWidth="3" />
          <text x="236" y="156" fill="#B3B6B8" fontSize="10" fontFamily="monospace">
            {readOnly ? "Annotated by senior technician" : "Click anywhere to add marker"}
          </text>

          {/* Annotations */}
          {annotations.map((ann, i) =>
            ann.type === "circle" ? (
              <g key={i}>
                <circle cx={ann.x} cy={ann.y} r="24" fill="none" stroke="#FFC21A" strokeWidth="3.5" />
                <circle cx={ann.x} cy={ann.y} r="4" fill="#FFC21A" />
              </g>
            ) : (
              <g key={i}>
                <rect x={Math.min(240, ann.x)} y={Math.max(12, ann.y - 16)} width="148" height="24" rx="4" fill="#FFC21A" stroke="#0D0E0F" strokeWidth="1.5" />
                <text x={Math.min(246, ann.x + 6)} y={Math.max(28, ann.y)} fill="#0D0E0F" fontSize="10" fontWeight="bold" fontFamily="sans-serif">
                  {(ann.text || "Check here").slice(0, 24)}
                </text>
              </g>
            )
          )}
        </svg>
      </div>
    </div>
  );
}
