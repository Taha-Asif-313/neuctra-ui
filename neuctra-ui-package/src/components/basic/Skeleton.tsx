"use client";

import React, { forwardRef } from "react";
import { cn } from "../../lib/cn";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Placeholder shape. */
  variant?: "text" | "circular" | "rectangular";
  /** Explicit width (number = px, or any CSS value string). */
  width?: number | string;
  /** Explicit height (number = px, or any CSS value string); of each line when `lines` > 1. */
  height?: number | string;
  /** For variant="text": number of stacked lines (last one is shorter). */
  lines?: number;
  /** Disable the pulse animation. */
  animated?: boolean;
  /** Applied to each individual line when variant="text" and lines > 1. */
  lineClassName?: string;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  function Skeleton(
    {
      variant = "text",
      width,
      height,
      lines = 1,
      animated = true,
      className,
      lineClassName,
      style,
      ...rest
    },
    ref,
  ) {
    const base = cn(
      "bg-muted",
      animated && "animate-pulse motion-reduce:animate-none",
    );

    if (variant === "text" && lines > 1) {
      return (
        <div
          ref={ref}
          aria-hidden="true"
          className={cn("w-full space-y-2", className)}
          style={{ width, ...style }}
          {...rest}
        >
          {Array.from({ length: lines }, (_, i) => (
            <div
              key={i}
              className={cn(
                base,
                "h-4 rounded",
                // Shorter last line reads as a paragraph, not a block.
                i === lines - 1 ? "w-3/5" : "w-full",
                lineClassName,
              )}
              style={{ height }}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(
          base,
          variant === "circular" && "h-10 w-10 rounded-full",
          variant === "rectangular" && "h-24 w-full rounded-lg",
          variant === "text" && "h-4 w-full rounded",
          className,
        )}
        style={{ width, height, ...style }}
        {...rest}
      />
    );
  },
);

Skeleton.displayName = "Skeleton";
