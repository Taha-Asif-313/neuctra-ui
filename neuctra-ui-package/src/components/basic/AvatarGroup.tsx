"use client";

import React, { forwardRef } from "react";
import { cn } from "../../lib/cn";

export interface AvatarGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Avatar elements (or any circular content). */
  children: React.ReactNode;
  /** Show at most this many; the rest collapse into a "+N" counter. 0 shows only the counter. */
  max?: number;
  /** Size of the "+N" overflow counter only — it does not resize the avatar children, so match it to their size yourself. */
  size?: "sm" | "md" | "lg";
  /** Overlap amount between items. */
  spacing?: "tight" | "normal";
  /** Customize the wrapper span around each visible avatar item. */
  itemClassName?: string;
  /** Customize the "+N" overflow counter. */
  counterClassName?: string;
}

const COUNTER_SIZES = {
  sm: "h-8 w-8 text-[10px]",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
} as const;

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  function AvatarGroup(
    {
      children,
      max,
      size = "md",
      spacing = "normal",
      className,
      itemClassName,
      counterClassName,
      ...rest
    },
    ref,
  ) {
    const items = React.Children.toArray(children);
    const visible = max == null ? items : items.slice(0, Math.max(0, max));
    const overflow = items.length - visible.length;

    return (
      <div
        ref={ref}
        className={cn(
          "flex items-center",
          spacing === "tight" ? "-space-x-3" : "-space-x-2",
          className,
        )}
        {...rest}
      >
        {visible.map((child, i) => (
          <span
            key={i}
            // Ring separates overlapping avatars from each other.
            className={cn(
              "relative inline-flex rounded-full ring-2 ring-background",
              itemClassName,
            )}
            style={{ zIndex: visible.length - i }}
          >
            {child}
          </span>
        ))}

        {overflow > 0 && (
          <span
            aria-label={`${overflow} more`}
            className={cn(
              "relative z-0 inline-flex items-center justify-center rounded-full",
              "bg-muted font-semibold text-muted-foreground ring-2 ring-background",
              COUNTER_SIZES[size] ?? COUNTER_SIZES.md,
              counterClassName,
            )}
          >
            +{overflow}
          </span>
        )}
      </div>
    );
  },
);

AvatarGroup.displayName = "AvatarGroup";
