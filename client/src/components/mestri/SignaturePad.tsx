/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useRef, useState } from "react";
import { RotateCcw, PenTool } from "lucide-react";

export interface SignaturePadProps {
  defaultName?: string;
  onChange: (signatureDataUrl: string | null, customerName: string) => void;
}

export function SignaturePad({ defaultName = "", onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);
  const [name, setName] = useState(defaultName);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0D0E0F";
    setDrawing(true);
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStroke(true);
  };

  const end = () => {
    if (!drawing) return;
    setDrawing(false);
    const dataUrl = canvasRef.current?.toDataURL("image/png") ?? null;
    onChange(dataUrl, name);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    onChange(null, name);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-label text-[var(--ink)] flex items-center gap-1.5">
          <PenTool className="w-4 h-4" aria-hidden="true" />
          Customer signature (draw below or type name for keyboard/screen-reader sign-off)
        </label>
        {hasStroke && (
          <button
            type="button"
            onClick={clear}
            className="text-label text-[var(--link)] inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      <canvas
        ref={canvasRef}
        width={480}
        height={140}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        aria-label="Customer signature canvas"
        className="w-full h-[140px] rounded-[var(--radius-md)] border-2 border-dashed border-[var(--ink-2)] bg-white touch-none cursor-crosshair"
      />

      <div>
        <label htmlFor="sig-name" className="text-label text-[var(--ink-2)] block mb-1">
          Customer printed name (required)
        </label>
        <input
          id="sig-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            onChange(hasStroke ? canvasRef.current?.toDataURL("image/png") ?? null : "TYPED_SIGNATURE", e.target.value);
          }}
          placeholder="e.g. Srinivas Murthy"
          className="w-full min-h-[48px] px-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
        />
      </div>
    </div>
  );
}
