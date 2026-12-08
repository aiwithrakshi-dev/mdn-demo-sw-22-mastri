/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React from "react";
import { MessageCircle, Moon, Sun, ExternalLink } from "lucide-react";
import { APP_NAME, APP_NAME_KANNADA, CREDIT } from "@shared/credits";
import { useTheme } from "@/contexts/ThemeContext";

export function MestriLogo({ size = 36, showKannada = false }: { size?: number; showKannada?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="48" height="48" rx="10" fill="#0D0E0F" />
        <polygon points="24,6 40,15 40,33 24,42 8,33 8,15" fill="#FFC21A" />
        <polygon points="24,12 34,18 34,30 24,36 14,30 14,18" fill="#0D0E0F" />
        <polyline
          points="18,24 22.5,28.5 31,19"
          fill="none"
          stroke="#FFC21A"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-bold tracking-tight text-[var(--ink)]" style={{ fontSize: Math.max(18, size * 0.56) }}>
          {APP_NAME}
        </span>
        {showKannada && (
          <span className="text-label text-[var(--ink-2)] mt-0.5">{APP_NAME_KANNADA}</span>
        )}
      </span>
    </span>
  );
}

export function Credit({
  compact = false,
  showContact = true,
  className = "",
}: {
  compact?: boolean;
  showContact?: boolean;
  className?: string;
}) {
  return (
    <div className={`text-body-sm text-[var(--ink-2)] flex flex-wrap items-center gap-x-4 gap-y-1 ${className}`}>
      <span>
        {compact ? (
          <>
            Mestri · Design &amp; developed by{" "}
            <a
              href={CREDIT.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--link)] underline underline-offset-2 font-medium inline-flex items-center gap-1"
            >
              {CREDIT.name}
            </a>
          </>
        ) : (
          <>
            Design &amp; developed by{" "}
            <a
              href={CREDIT.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--link)] underline underline-offset-2 font-medium inline-flex items-center gap-1"
            >
              {CREDIT.name} — {CREDIT.url}
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </>
        )}
      </span>
      {showContact && (
        <a
          href={CREDIT.contact.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with mydesignnexus on WhatsApp"
          className="text-[var(--ink)] hover:text-[var(--link)] font-medium inline-flex items-center gap-1.5"
        >
          <MessageCircle className="w-4 h-4 text-[var(--pass)]" aria-hidden="true" />
          <span>
            {CREDIT.contact.label}: {CREDIT.contact.whatsapp}
          </span>
        </a>
      )}
    </div>
  );
}

export function WhatsAppButton({
  floating = false,
  label = `WhatsApp ${CREDIT.contact.whatsapp}`,
  className = "",
}: {
  floating?: boolean;
  label?: string;
  className?: string;
}) {
  if (floating) {
    return (
      <a
        href={CREDIT.contact.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with mydesignnexus on WhatsApp"
        className={`fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[var(--pass)] text-white flex items-center justify-center shadow-[var(--shadow-2)] border-2 border-[var(--ink)] hover:scale-105 transition-transform ${className}`}
      >
        <MessageCircle className="w-7 h-7" aria-hidden="true" />
      </a>
    );
  }

  return (
    <a
      href={CREDIT.contact.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with mydesignnexus on WhatsApp"
      className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-[var(--radius-md)] bg-[var(--pass)] text-white font-semibold border-2 border-[var(--ink)] shadow-[var(--shadow-1)] hover:opacity-95 transition-opacity ${className}`}
    >
      <MessageCircle className="w-5 h-5" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to sunlight light theme" : "Switch to basement dark theme"}
      className="inline-flex items-center gap-1.5 h-10 px-3 rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] text-body-sm font-medium hover:bg-[var(--surface-2)]"
    >
      {theme === "dark" ? <Sun className="w-4 h-4 text-[var(--primary)]" /> : <Moon className="w-4 h-4" />}
      <span className="hidden sm:inline">{theme === "dark" ? "Sunlight" : "Dark"}</span>
    </button>
  );
}
