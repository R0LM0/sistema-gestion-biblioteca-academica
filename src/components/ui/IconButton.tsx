"use client";

/**
 * Compact icon button with an accessible CSS-only tooltip.
 */

import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/Spinner";

type IconButtonVariant = "primary" | "secondary" | "danger" | "ghost";
type IconButtonSize = "sm" | "md";

export type IconButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: React.ReactNode;
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  isLoading?: boolean;
};

const variantClasses: Record<IconButtonVariant, string> = {
  primary:
    "bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 active:bg-primary-800",
  secondary:
    "bg-surface-200 text-surface-800 hover:bg-surface-300 focus:ring-surface-400 active:bg-surface-300",
  danger:
    "bg-danger-600 text-white hover:bg-danger-700 focus:ring-danger-500 active:bg-danger-800",
  ghost:
    "bg-transparent text-surface-700 hover:bg-surface-100 focus:ring-surface-400 active:bg-surface-200",
};

const sizeClasses: Record<IconButtonSize, string> = {
  sm: "h-8 w-8",
  md: "h-9 w-9",
};

export function IconButton({
  className,
  variant = "secondary",
  size = "sm",
  icon,
  label,
  isLoading = false,
  disabled,
  ...props
}: IconButtonProps) {
  return (
    <div className="group relative inline-flex">
      <button
        type="button"
        aria-label={label}
        className={cn(
          "inline-flex items-center justify-center rounded-md transition-colors duration-150",
          "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-50",
          "disabled:cursor-not-allowed disabled:opacity-60",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? <Spinner className="h-4 w-4" /> : icon}
      </button>
      <span
        className={cn(
          "pointer-events-none absolute left-1/2 top-full z-20 mt-2 -translate-x-1/2 whitespace-nowrap",
          "rounded-md bg-surface-900 px-2 py-1 text-xs text-white opacity-0 shadow-sm",
          "transition-opacity duration-150 group-hover:opacity-100",
          "before:absolute before:-top-1 before:left-1/2 before:-translate-x-1/2 before:border-4 before:border-transparent before:border-b-surface-900",
        )}
        role="tooltip"
      >
        {label}
      </span>
    </div>
  );
}
