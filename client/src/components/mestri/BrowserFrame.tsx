/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React from "react";

export function BrowserFrame({
  url = "mestri.app/t/jobs",
  children,
  className = "",
}: {
  url?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[var(--radius-lg)] border-2 border-[var(--ink)] bg-[var(--surface)] shadow-[var(--shadow-2)] overflow-hidden ${className}`}
    >
      <div className="h-10 px-3.5 bg-[var(--surface-2)] border-b border-[var(--line)] flex items-center gap-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="w-3 h-3 rounded-full bg-[var(--stop)] opacity-80" />
          <span className="w-3 h-3 rounded-full bg-[var(--primary)]" />
          <span className="w-3 h-3 rounded-full bg-[var(--pass)] opacity-80" />
        </div>
        <div className="flex-1 max-w-xs mx-auto px-3 py-1 rounded-[var(--radius-sm)] bg-[var(--surface)] border border-[var(--line)] text-label font-mono-code text-[var(--ink-2)] truncate text-center">
          {url}
        </div>
      </div>
      <div>{children}</div>
    </div>
  );
}
