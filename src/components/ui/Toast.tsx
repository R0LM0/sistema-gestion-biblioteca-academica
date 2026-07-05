"use client";

/**
 * Individual toast notification with enter/exit animation.
 */

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { X, CircleCheck, CircleAlert } from "lucide-react";

export type ToastType = "success" | "error";

export type ToastItem = {
  id: string;
  message: string;
  type: ToastType;
};

export type ToastProps = {
  toast: ToastItem;
  onDismiss: (id: string) => void;
};

const typeStyles: Record<ToastType, string> = {
  success: "bg-green-50 text-green-800 border-green-200",
  error: "bg-red-50 text-red-800 border-red-200",
};

export function Toast({ toast, onDismiss }: ToastProps) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsExiting(true), 3600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isExiting) return;
    const timer = setTimeout(() => onDismiss(toast.id), 400);
    return () => clearTimeout(timer);
  }, [isExiting, onDismiss, toast.id]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border p-4 shadow-lg transition-all duration-300",
        typeStyles[toast.type],
        isExiting ? "translate-x-full opacity-0" : "translate-x-0 opacity-100",
      )}
    >
      {toast.type === "success" ? (
        <CircleCheck className="mt-0.5 h-5 w-5 shrink-0" />
      ) : (
        <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" />
      )}
      <p className="flex-1 text-sm font-medium">{toast.message}</p>
      <button
        type="button"
        onClick={() => setIsExiting(true)}
        className="rounded p-1 hover:bg-black/5"
        aria-label="Cerrar notificación"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
