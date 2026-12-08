/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { Suspense, lazy } from "react";
import { Route, Switch } from "wouter";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import { SafetyPage, GuidesPage, CustomerReportPage, LegalPage } from "./pages/PublicPages";
import NotFound from "./pages/NotFound";

const TechApp = lazy(() => import("./pages/TechApp"));
const ConsoleApp = lazy(() => import("./pages/ConsoleApp"));

function PageLoader() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center p-6 font-semibold">
      Loading Mestri...
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        {/* Public pages */}
        <Route path="/" component={Landing} />
        <Route path="/safety" component={SafetyPage} />
        <Route path="/guides" component={GuidesPage} />
        <Route path="/report/:token" component={CustomerReportPage} />
        <Route path="/privacy">{() => <LegalPage kind="privacy" />}</Route>
        <Route path="/terms">{() => <LegalPage kind="terms" />}</Route>

        {/* Auth routes */}
        <Route path="/login" component={Login} />
        <Route path="/forgot-password" component={Login} />
        <Route path="/reset-password/:token" component={Login} />
        <Route path="/invite/:token" component={Login} />

        {/* Technician PWA */}
        <Route path="/t" component={TechApp} />
        <Route path="/t/van" component={TechApp} />
        <Route path="/t/help" component={TechApp} />
        <Route path="/t/help/:requestId" component={TechApp} />
        <Route path="/t/profile" component={TechApp} />
        <Route path="/t/jobs/:id" component={TechApp} />
        <Route path="/t/jobs/:id/:sub" component={TechApp} />

        {/* Service Console */}
        <Route path="/console" component={ConsoleApp} />
        <Route path="/console/:sub" component={ConsoleApp} />
        <Route path="/console/:sub/:id" component={ConsoleApp} />

        {/* Platform Admin */}
        <Route path="/admin" component={ConsoleApp} />
        <Route path="/admin/:sub" component={ConsoleApp} />

        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <AuthProvider>
          <TooltipProvider>
            <Toaster position="top-right" />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
