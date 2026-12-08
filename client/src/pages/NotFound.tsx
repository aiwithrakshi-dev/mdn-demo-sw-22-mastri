/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect } from "react";
import { Link } from "wouter";
import { MestriLogo, Credit } from "@/components/mestri/Brand";

const NOT_FOUND_PATH = "/404";

export default function NotFound() {
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);

    if (window.location.pathname.replace(/\/$/, "") !== NOT_FOUND_PATH) {
      window.location.replace(NOT_FOUND_PATH);
    }

    return () => robots.remove();
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col justify-between">
      <header className="border-b border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="max-w-[960px] mx-auto">
          <Link href="/">
            <MestriLogo size={30} />
          </Link>
        </div>
      </header>
      <main className="max-w-[600px] mx-auto px-4 py-16 text-center space-y-4">
        <div className="text-reading text-[var(--ink-2)]">404</div>
        <h1 className="text-h1 m-0">Page not found</h1>
        <p className="text-body-sm text-[var(--ink-2)] m-0">
          The route you opened does not exist in Mestri. Return to the landing page or sign in to your workspace.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/"
            className="min-h-[48px] px-5 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--on-primary)] font-bold border-2 border-[var(--ink)] inline-flex items-center"
          >
            Back to home
          </Link>
          <Link
            href="/login"
            className="min-h-[48px] px-5 rounded-[var(--radius-md)] bg-[var(--surface)] border-2 border-[var(--ink)] font-bold inline-flex items-center"
          >
            Sign in
          </Link>
        </div>
      </main>
      <footer className="border-t border-[var(--line)] bg-[var(--surface)] py-5 px-4">
        <div className="max-w-[960px] mx-auto">
          <Credit />
        </div>
      </footer>
    </div>
  );
}
