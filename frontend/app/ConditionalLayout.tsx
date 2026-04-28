"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "../components/Sidebar";
import { Topbar } from "../components/Topbar";
import { Footer } from "../components/Footer";
import { WatermarkBackground } from "../components/WatermarkBackground";
import { ErrorBoundary } from "../components/ErrorBoundary";

const AUTH_ROUTES = ["/login", "/signup"];
const LANDING_ROUTE = "/";

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_ROUTES.includes(pathname || "");
  const isLandingPage = pathname === LANDING_ROUTE;

  // Prevent crashes if pathname is null
  if (!pathname) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-slate-600">Loading...</p>
      </div>
    );
  }

  if (isAuthPage) {
    return (
      <>
        <WatermarkBackground />
        <div className="min-h-screen bg-neutral-50 text-neutral-900">
          {children}
        </div>
      </>
    );
  }

  if (isLandingPage) {
    return (
      <>
        <WatermarkBackground />
        <div className="min-h-screen bg-neutral-50 text-neutral-900">
          {children}
        </div>
      </>
    );
  }

  return (
    <ErrorBoundary>
      <WatermarkBackground />
      <div className="min-h-screen bg-neutral-50 text-neutral-900">
        <div className="flex">
          <ErrorBoundary>
            <Sidebar />
          </ErrorBoundary>
          <div className="flex-1 md:ml-72">
            <ErrorBoundary>
              <Topbar />
            </ErrorBoundary>
            <main className="min-h-[calc(100vh-4rem-3.5rem)] px-4 md:px-6 pb-24 pt-6">
              <ErrorBoundary>{children}</ErrorBoundary>
            </main>
            <ErrorBoundary>
              <Footer />
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
