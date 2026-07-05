/**
 * Status badge with color and text.
 */

import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  success: "bg-green-100 text-green-800",
  warning: "bg-yellow-100 text-yellow-800",
  danger: "bg-red-100 text-red-800",
  info: "bg-blue-100 text-blue-800",
  neutral: "bg-slate-100 text-slate-800",
} as const;

export type BadgeColor = keyof typeof STATUS_STYLES;

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  color?: BadgeColor;
};

export function Badge({ className, color = "neutral", children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        STATUS_STYLES[color],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
