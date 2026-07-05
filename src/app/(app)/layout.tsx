/**
 * Layout for authenticated app pages: navbar, sidebar, and route guard.
 */

import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden w-64 shrink-0 p-4 lg:block">
          <Sidebar />
        </aside>
        <main className="flex-1 p-4">
          <ProtectedRoute>{children}</ProtectedRoute>
        </main>
      </div>
    </>
  );
}
