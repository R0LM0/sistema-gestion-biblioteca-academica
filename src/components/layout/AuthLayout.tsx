"use client";

/**
 * Shared two-column auth layout: marketing hero on the left,
 * form on the right. Collapses to a single centered column on mobile.
 */

import Link from "next/link";
import { BookOpen, Library, Search, CalendarClock, ShieldCheck, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: Search, label: "Buscá libros por título, autor o categoría" },
  { icon: CalendarClock, label: "Gestioná préstamos y devoluciones" },
  { icon: Users, label: "Tres roles: admin, bibliotecario y estudiante" },
  { icon: ShieldCheck, label: "Acceso seguro con autenticación JWT" },
];

type AuthLayoutProps = {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkText: string;
  footerHref: string;
  className?: string;
};

function Hero() {
  return (
    <div className="relative hidden flex-col justify-center overflow-hidden bg-primary-900 px-16 py-10 text-white lg:flex">
      {/* Soft radial glows */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-primary-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-primary-400/20 blur-3xl" />

      {/* Subtle dot pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.35) 1px, transparent 0)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-md">
        <Link href="/" className="mb-8 flex w-fit items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm">
            <Library className="h-6 w-6" />
          </div>
          <span className="text-lg font-semibold tracking-tight">Biblioteca Académica</span>
        </Link>

        <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-sm">
          <BookOpen className="h-3.5 w-3.5" />
          Sistema de gestión bibliotecaria
        </div>

        <h2 className="font-serif text-4xl font-medium leading-tight">
          Tu biblioteca,
          <br />
          <span className="text-primary-200">organizada</span>.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-primary-100">
          Catalogá libros, controlá ejemplares, gestioná préstamos y mantené a tus lectores conectados desde un solo lugar.
        </p>

        <ul className="mt-6 space-y-3">
          {FEATURES.map((feature) => (
            <li key={feature.label} className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10">
                <feature.icon className="h-4 w-4" />
              </div>
              <span className="text-sm leading-6 text-primary-50">{feature.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AuthLayout({
  children,
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerHref,
  className,
}: AuthLayoutProps) {
  return (
    <div className={cn("grid min-h-screen lg:grid-cols-2", className)}>
      <Hero />

      <main className="flex flex-col items-center justify-center bg-surface-50 p-6">
        {/* Mobile-only branding */}
        <div className="mb-8 flex items-center gap-2 lg:hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-600 text-white">
            <Library className="h-6 w-6" />
          </div>
          <span className="text-lg font-semibold text-surface-900">Biblioteca Académica</span>
        </div>

        <div className="w-full max-w-sm rounded-2xl border border-surface-200 bg-surface-0 p-8 shadow-sm">
          <div className="mb-6 text-center lg:text-left">
            <h1 className="text-2xl font-bold text-surface-900">{title}</h1>
            <p className="mt-1 text-sm text-surface-500">{subtitle}</p>
          </div>

          {children}

          <p className="mt-6 text-center text-sm text-surface-600">
            {footerText}{" "}
            <Link href={footerHref} className="font-medium text-primary-600 hover:underline">
              {footerLinkText}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
