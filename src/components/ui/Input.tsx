"use client";

/**
 * Reusable input with label and error message.
 */

import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

export function Input({ label, error, className, id, ...props }: InputProps) {
  const inputId = id ?? props.name;

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-surface-700">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          "rounded-md border border-surface-300 bg-surface-0 px-3 py-2 text-sm text-surface-900",
          "placeholder:text-surface-400",
          "focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500",
          "disabled:cursor-not-allowed disabled:bg-surface-100 disabled:opacity-60",
          "transition-colors duration-150",
          error && "border-danger-500 focus:border-danger-500 focus:ring-danger-500",
          className,
        )}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...props}
      />
      {error && (
        <span id={`${inputId}-error`} className="text-sm text-danger-600">
          {error}
        </span>
      )}
    </div>
  );
}
