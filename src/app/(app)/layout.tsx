"use client";

/**
 * Layout for authenticated app pages: navbar, sidebar, mobile drawer, and route guard.
 */

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { cn } from "@/lib/utils";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  function openMobileSidebar() {
    setIsMobileSidebarOpen(true);
  }

  function closeMobileSidebar() {
    setIsMobileSidebarOpen(false);
  }

  return (
    <>
      <Navbar onOpenSidebar={openMobileSidebar} />

      {/* Mobile drawer overlay and panel */}
      <div
        className={cn(
          "fixed inset-0 z-30 lg:hidden",
          isMobileSidebarOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!isMobileSidebarOpen}
      >
        <div
          className={cn(
            "absolute inset-0 bg-black/50 transition-opacity duration-200",
            isMobileSidebarOpen ? "opacity-100" : "opacity-0",
          )}
          onClick={closeMobileSidebar}
        />
        <aside
          className={cn(
            "absolute left-0 top-0 h-full w-64 transform border-r border-surface-200 bg-surface-0 p-4 shadow-xl transition-transform duration-200",
            isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <Sidebar onLinkClick={closeMobileSidebar} />
        </aside>
      </div>

      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden w-64 shrink-0 p-4 lg:block">
          <Sidebar />
        </aside>
        <main className="min-w-0 flex-1 p-4">
          <ProtectedRoute>{children}</ProtectedRoute>
        </main>
      </div>
    </>
  );
}
