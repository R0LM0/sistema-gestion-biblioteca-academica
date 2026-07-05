"use client";

/**
 * Desktop sidebar navigation with role-based links.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/auth";

const NAV_LINKS: { href: string; label: string; roles: Role[] }[] = [
  { href: "/dashboard", label: "Panel", roles: ["ADMIN", "BIBLIOTECARIO"] },
  { href: "/catalogo", label: "Catálogo", roles: ["ADMIN", "BIBLIOTECARIO", "ESTUDIANTE"] },
  { href: "/mis-prestamos", label: "Mis préstamos", roles: ["ADMIN", "BIBLIOTECARIO", "ESTUDIANTE"] },
  { href: "/libros", label: "Libros", roles: ["ADMIN", "BIBLIOTECARIO"] },
];

export function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const links = user ? NAV_LINKS.filter((link) => link.roles.includes(user.role)) : [];

  return (
    <nav className="flex flex-col gap-1">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "rounded-md px-3 py-2 text-sm",
            pathname === link.href
              ? "bg-blue-50 font-semibold text-blue-600"
              : "text-slate-600 hover:bg-slate-100",
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
