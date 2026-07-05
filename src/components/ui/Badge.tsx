/**
 * Status badge with color and text.
 */

import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  success: "bg-success-100 text-success-800",
  warning: "bg-warning-100 text-warning-800",
  danger: "bg-danger-100 text-danger-800",
  info: "bg-info-100 text-info-800",
  neutral: "bg-surface-100 text-surface-800",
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
