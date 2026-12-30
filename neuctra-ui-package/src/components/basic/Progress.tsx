"use client";

import React, { forwardRef } from "react";
import { cn } from "../../lib/cn";

export interface ProgressProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 0–max. Omit (undefined) for an indeterminate bar. */
  value?: number;
  /** The value that represents 100%. Zero or less shows an empty bar. */
  max?: number;
  /** Renders a horizontal bar or a circular ring. */
  variant?: "linear" | "circular";
  /** Track thickness (linear) or ring diameter (circular). */
  size?: "sm" | "md" | "lg";
  /** Show the percentage next to (linear) or inside (circular) the track. */
  showValue?: boolean;
  /** Accessible label for the progress bar. */
  label?: string;
  /** Fill color class for the bar/arc; defaults to bg-primary / stroke-primary. */
  colorClassName?: string;
  /** The track behind the fill/indicator (the muted background). */
  trackClassName?: string;
  /** The filled portion (linear bar or circular arc), alongside `colorClassName`. */
  fillClassName?: string;
  /** The percentage text shown when `showValue` is set. */
  valueClassName?: string;
}

const LINEAR_SIZES = { sm: "h-1", md: "h-2", lg: "h-3" } as const;
const CIRCULAR_SIZES = { sm: 32, md: 48, lg: 64 } as const;

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  function Progress(
    {
      value,
      max = 100,
      variant = "linear",
      size = "md",
      showValue = false,
      label,
      colorClassName,
      trackClassName,
      fillClassName,
      valueClassName,
      className,
      ...rest
    },
    ref,
  ) {
    const indeterminate = value === undefined || value === null;
    const total = max > 0 ? max : 100;
    const clamped = indeterminate || !(max > 0) ? 0 : Math.min(Math.max(value, 0), total);
    const percent = Math.round((clamped / total) * 100);

    // Names and descriptions belong on the progressbar, not on the box around it.
    const ariaRest: Record<string, unknown> = {};
    const boxRest: Record<string, unknown> = {};
    for (const [key, prop] of Object.entries(rest)) {
      (key.startsWith("aria-") ? ariaRest : boxRest)[key] = prop;
    }

    const ariaProps = {
      role: "progressbar" as const,
      "aria-label": label,
      "aria-valuemin": 0,
      "aria-valuemax": total,
      "aria-valuenow": indeterminate ? undefined : clamped,
      ...ariaRest,
    };

    if (variant === "circular") {
      const box = CIRCULAR_SIZES[size] ?? CIRCULAR_SIZES.md;
      const stroke = size === "sm" ? 3 : 4;
      const radius = (box - stroke) / 2;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference * (1 - percent / 100);

      return (
        <div
          ref={ref}
          {...ariaProps}
          className={cn(
            "relative inline-flex items-center justify-center",
            className,
          )}
          {...boxRest}
        >
          <svg
            width={box}
            height={box}
            viewBox={`0 0 ${box} ${box}`}
            className={cn(indeterminate && "animate-spin")}
            aria-hidden="true"
          >
            <circle
              cx={box / 2}
              cy={box / 2}
              r={radius}
              fill="none"
              strokeWidth={stroke}
              className={cn("stroke-muted", trackClassName)}
            />
            <circle
              cx={box / 2}
              cy={box / 2}
              r={radius}
              fill="none"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={indeterminate ? circumference * 0.75 : offset}
              transform={`rotate(-90 ${box / 2} ${box / 2})`}
              className={cn(
                "transition-[stroke-dashoffset] duration-300",
                colorClassName ?? "stroke-primary",
                fillClassName,
              )}
            />
          </svg>
          {showValue && !indeterminate && (
            <span
              className={cn(
                "absolute font-semibold tabular-nums text-foreground",
                size === "lg" ? "text-xs" : "text-[10px]",
                valueClassName,
              )}
            >
              {percent}%
            </span>
          )}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn("flex w-full items-center gap-3", className)}
        {...boxRest}
      >
        <div
          {...ariaProps}
          className={cn(
            "w-full overflow-hidden rounded-full bg-muted",
            LINEAR_SIZES[size] ?? LINEAR_SIZES.md,
            trackClassName,
          )}
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-300",
              colorClassName ?? "bg-primary",
              indeterminate &&
                "w-1/3 animate-[progress-indeterminate_1.2s_ease-in-out_infinite] motion-reduce:animate-none",
              fillClassName,
            )}
            style={indeterminate ? undefined : { width: `${percent}%` }}
          />
          {indeterminate && (
            // Shipped here, as most setups don't load the package's style.css.
            <style>{`@keyframes progress-indeterminate{0%{margin-left:-35%}100%{margin-left:100%}}`}</style>
          )}
        </div>
        {showValue && !indeterminate && (
          <span
            className={cn(
              "shrink-0 text-xs font-medium tabular-nums text-muted-foreground",
              valueClassName,
            )}
          >
            {percent}%
          </span>
        )}
      </div>
    );
  },
);

Progress.displayName = "Progress";
