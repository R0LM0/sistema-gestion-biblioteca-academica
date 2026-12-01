/**
 * Layout for /libros and /libros/nuevo: staff only (ADMIN and BIBLIOTECARIO),
 * same as the sidebar link and the book-management API. Students who type the
 * URL see a permission notice. The student catalogue lives under /catalogo.
 */

import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

export default function LibrosLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute allowedRoles={["ADMIN", "BIBLIOTECARIO"]}>{children}</ProtectedRoute>;
}
