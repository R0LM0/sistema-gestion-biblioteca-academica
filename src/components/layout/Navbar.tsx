"use client";

/**
 * Responsive top navigation with role-based links.
 */

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/auth";

const NAV_LINKS: { href: string; label: string; roles: Role[] }[] = [
  { href: "/dashboard", label: "Panel", roles: ["ADMIN", "BIBLIOTECARIO"] },
  { href: "/catalogo", label: "Catálogo", roles: ["ADMIN", "BIBLIOTECARIO", "ESTUDIANTE"] },
  { href: "/mis-prestamos", label: "Mis préstamos", roles: ["ADMIN", "BIBLIOTECARIO", "ESTUDIANTE"] },
  { href: "/libros", label: "Libros", roles: ["ADMIN", "BIBLIOTECARIO"] },
];

function MenuIcon() {
  return (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

export function Navbar() {
  const { user, logout, isLoading } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = user ? NAV_LINKS.filter((link) => link.roles.includes(user.role)) : [];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-slate-900">
          Biblioteca
        </Link>

        {!isLoading && user && (
          <>
            <div className="hidden items-center gap-6 md:flex">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-sm",
                    pathname === link.href
                      ? "font-semibold text-blue-600"
                      : "text-slate-600 hover:text-slate-900",
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <span className="text-sm text-slate-500">{user.name}</span>
              <Button size="sm" variant="ghost" onClick={logout}>
                Salir
              </Button>
            </div>

            <button
              className="rounded p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              onClick={() => setOpen((prev) => !prev)}
              aria-label="Abrir menú"
              aria-expanded={open}
            >
              <MenuIcon />
            </button>
          </>
        )}
      </nav>

      {open && user && (
        <div className="border-t border-slate-200 px-4 py-2 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "block py-2 text-sm",
                pathname === link.href ? "font-semibold text-blue-600" : "text-slate-600",
              )}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Button size="sm" variant="ghost" className="mt-2 w-full justify-start" onClick={logout}>
            Salir
          </Button>
        </div>
      )}
    </header>
  );
}
