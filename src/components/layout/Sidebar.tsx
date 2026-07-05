"use client";

/**
 * Sidebar navigation content with role-based links.
 * Rendered inside the desktop aside or the mobile drawer by AppLayout.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/auth";
import {
  LayoutDashboard,
  BookOpen,
  BookMarked,
  Library,
  HandCoins,
  Shield,
  Users,
  PenTool,
  Tag,
} from "lucide-react";

const ICON_CLASS = "h-4 w-4 shrink-0";

type NavLink = {
  href: string;
  label: string;
  roles: Role[];
  icon: React.ReactNode;
};

const TOP_LINKS: NavLink[] = [
  {
    href: "/dashboard",
    label: "Panel",
    roles: ["ADMIN", "BIBLIOTECARIO"],
    icon: <LayoutDashboard className={ICON_CLASS} />,
  },
  {
    href: "/catalogo",
    label: "Catálogo",
    roles: ["ADMIN", "BIBLIOTECARIO", "ESTUDIANTE"],
    icon: <BookOpen className={ICON_CLASS} />,
  },
  {
    href: "/mis-prestamos",
    label: "Mis préstamos",
    roles: ["ADMIN", "BIBLIOTECARIO", "ESTUDIANTE"],
    icon: <BookMarked className={ICON_CLASS} />,
  },
  {
    href: "/prestamos",
    label: "Préstamos",
    roles: ["ADMIN", "BIBLIOTECARIO"],
    icon: <HandCoins className={ICON_CLASS} />,
  },
  {
    href: "/libros",
    label: "Libros",
    roles: ["ADMIN", "BIBLIOTECARIO"],
    icon: <Library className={ICON_CLASS} />,
  },
];

const ADMIN_LINKS: NavLink[] = [
  { href: "/admin/usuarios", label: "Usuarios", roles: ["ADMIN"], icon: <Users className={ICON_CLASS} /> },
  { href: "/admin/autores", label: "Autores", roles: ["ADMIN"], icon: <PenTool className={ICON_CLASS} /> },
  { href: "/admin/categorias", label: "Categorías", roles: ["ADMIN"], icon: <Tag className={ICON_CLASS} /> },
  { href: "/admin/libros", label: "Libros", roles: ["ADMIN"], icon: <Library className={ICON_CLASS} /> },
];

type SidebarLinkProps = {
  link: NavLink;
  isActive: boolean;
  onClick?: () => void;
};

function SidebarLink({ link, isActive, onClick }: SidebarLinkProps) {
  return (
    <Link
      href={link.href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-500",
        isActive
          ? "bg-primary-50 font-semibold text-primary-600"
          : "text-surface-600 hover:bg-surface-100",
      )}
    >
      {link.icon}
      <span>{link.label}</span>
    </Link>
  );
}

export type SidebarProps = {
  className?: string;
  onLinkClick?: () => void;
};

export function Sidebar({ className, onLinkClick }: SidebarProps) {
  const { user } = useAuth();
  const pathname = usePathname();

  const topLinks = user
    ? TOP_LINKS.filter((link) => link.roles.includes(user.role))
    : [];
  const adminLinks = user?.role === "ADMIN"
    ? ADMIN_LINKS
    : [];

  return (
    <nav className={cn("flex flex-col gap-1", className)}>
      {topLinks.map((link) => (
        <SidebarLink
          key={link.href}
          link={link}
          isActive={pathname === link.href}
          onClick={onLinkClick}
        />
      ))}

      {adminLinks.length > 0 && (
        <div className="mt-4 space-y-1">
          <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-surface-400">
            <Shield className="h-4 w-4" />
            <span>Administración</span>
          </div>
          <hr className="border-surface-200" />
          {adminLinks.map((link) => (
            <SidebarLink
              key={link.href}
              link={link}
              isActive={pathname === link.href}
              onClick={onLinkClick}
            />
          ))}
        </div>
      )}
    </nav>
  );
}
