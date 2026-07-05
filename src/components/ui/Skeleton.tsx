"use client";

/**
 * Pulse loading placeholder.
 */

import { cn } from "@/lib/utils";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement> & {
  circle?: boolean;
  width?: string | number;
  height?: string | number;
};

export function Skeleton({
  className,
  circle = false,
  width,
  height,
  style,
  ...props
}: SkeletonProps) {
  const sizeStyle: React.CSSProperties = {
    width: width ?? (circle ? height : undefined),
    height,
    ...style,
  };

  return (
    <div
      className={cn(
        "animate-pulse bg-surface-200",
        circle && "rounded-full",
        !circle && "rounded-md",
        className,
      )}
      style={sizeStyle}
      aria-hidden="true"
      {...props}
    />
  );
}
