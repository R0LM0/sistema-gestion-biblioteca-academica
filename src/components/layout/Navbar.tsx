"use client";

/**
 * Responsive top navigation with user dropdown and mobile sidebar toggle.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { Menu, X, User, ChevronDown } from "lucide-react";
import type { Role } from "@/types/auth";

const NAV_LINKS: { href: string; label: string; roles: Role[] }[] = [
  { href: "/dashboard", label: "Panel", roles: ["ADMIN", "BIBLIOTECARIO"] },
  { href: "/catalogo", label: "Catálogo", roles: ["ADMIN", "BIBLIOTECARIO", "ESTUDIANTE"] },
  { href: "/mis-prestamos", label: "Mis préstamos", roles: ["ADMIN", "BIBLIOTECARIO", "ESTUDIANTE"] },
  { href: "/libros", label: "Libros", roles: ["ADMIN", "BIBLIOTECARIO"] },
];

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrador",
  BIBLIOTECARIO: "Bibliotecario",
  ESTUDIANTE: "Estudiante",
};

function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  onOutsideClick: () => void,
) {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onOutsideClick();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOutsideClick();
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [ref, onOutsideClick]);
}

type NavbarProps = {
  onOpenSidebar: () => void;
};

export function Navbar({ onOpenSidebar }: NavbarProps) {
  const { user, logout, isLoading } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const links = user ? NAV_LINKS.filter((link) => link.roles.includes(user.role)) : [];

  useClickOutside(userMenuRef, () => setUserMenuOpen(false));

  return (
    <header className="sticky top-0 z-20 border-b border-surface-200 bg-surface-0">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          {!isLoading && user && (
            <button
              type="button"
              className="rounded p-2 text-surface-600 transition-colors hover:bg-surface-100 focus:outline-none focus:ring-2 focus:ring-primary-500 lg:hidden"
              onClick={onOpenSidebar}
              aria-label="Abrir menú lateral"
              aria-expanded="false"
            >
              <Menu className="h-6 w-6" />
            </button>
          )}
          <Link href="/" className="text-lg font-bold text-surface-900">
            Biblioteca
          </Link>
        </div>

        {!isLoading && user && (
          <>
            <div className="hidden items-center gap-6 md:flex">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-500",
                    pathname === link.href
                      ? "font-semibold text-primary-600"
                      : "text-surface-600 hover:text-surface-900",
                  )}
                >
                  {link.label}
                </Link>
              ))}

              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500",
                    userMenuOpen ? "bg-surface-100" : "hover:bg-surface-100",
                  )}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                >
                  <span className="text-surface-700">{user.name}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-surface-400 transition-transform duration-150",
                      userMenuOpen && "rotate-180",
                    )}
                  />
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-md border border-surface-200 bg-surface-0 py-1 shadow-lg"
                    role="menu"
                  >
                    <div className="px-4 py-2">
                      <p className="text-sm font-medium text-surface-900">{user.name}</p>
                      <p className="text-xs text-surface-500">{user.email}</p>
                    </div>
                    <hr className="border-surface-100" />
                    <Link
                      href="#"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-surface-700 transition-colors hover:bg-surface-50 focus:bg-surface-50 focus:outline-none"
                      onClick={() => setUserMenuOpen(false)}
                      role="menuitem"
                    >
                      <User className="h-4 w-4" />
                      Perfil
                    </Link>
                    <div
                      className="flex items-center gap-2 px-4 py-2 text-sm text-surface-400"
                      role="menuitem"
                      aria-disabled="true"
                    >
                      <span className="rounded bg-surface-100 px-1.5 py-0.5 text-xs font-medium">
                        {ROLE_LABELS[user.role]}
                      </span>
                    </div>
                    <hr className="border-surface-100" />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full justify-start rounded-none px-4 py-2 font-normal focus:ring-0 focus:ring-offset-0"
                      role="menuitem"
                    >
                      Cerrar sesión
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <button
              className="rounded p-2 text-surface-600 transition-colors hover:bg-surface-100 focus:outline-none focus:ring-2 focus:ring-primary-500 md:hidden"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </>
        )}
      </nav>

      {mobileMenuOpen && user && (
        <div className="border-t border-surface-200 px-4 py-2 md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "block py-2 text-sm transition-colors",
                pathname === link.href ? "font-semibold text-primary-600" : "text-surface-600",
              )}
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-2 border-t border-surface-100 pt-2">
            <p className="px-2 py-1 text-sm font-medium text-surface-900">{user.name}</p>
            <p className="px-2 py-1 text-xs text-surface-500">{ROLE_LABELS[user.role]}</p>
            <Button
              size="sm"
              variant="ghost"
              className="mt-2 w-full justify-start"
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
            >
              Cerrar sesión
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
