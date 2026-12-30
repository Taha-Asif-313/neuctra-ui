"use client";

import React, { forwardRef } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "../../lib/cn";
import { iconBoxClass, type IconVariant } from "../../lib/iconBox";
import { toneText } from "../../lib/tone";

export interface StatProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Metric name shown above the value. */
  label: React.ReactNode;
  /** Metric value, rendered large and bold. */
  value: React.ReactNode;
  /** Icon shown in a tinted square next to the label. */
  icon?: React.ReactNode;
  /** Icon style: "plain" (icon only), "soft" (tinted box) or "solid" (filled box in the theme colour). */
  iconVariant?: IconVariant;
  /** Direction of the change indicator. */
  trend?: "up" | "down" | "neutral";
  /** e.g. "+12.5%" — rendered next to the trend arrow, or on its own in a neutral badge without `trend`. */
  trendValue?: React.ReactNode;
  /** Small helper line under the value (e.g. "vs last month"). */
  description?: React.ReactNode;
  /** Renders the stat inside a bordered card surface. */
  bordered?: boolean;

  // 🔥 Full Customization
  /** Styles the header row wrapping the label and icon. */
  headerClassName?: string;
  /** Styles the label text. */
  labelClassName?: string;
  /** Styles the tinted icon wrapper. */
  iconClassName?: string;
  /** Styles the metric value text. */
  valueClassName?: string;
  /** Styles the footer row wrapping trend and description. */
  footerClassName?: string;
  /** Styles the trend badge. */
  trendClassName?: string;
  /** Styles the trend arrow icon. */
  trendIconClassName?: string;
  /** Styles the description text. */
  descriptionClassName?: string;
}

export const Stat = forwardRef<HTMLDivElement, StatProps>(function Stat(
  {
    label,
    value,
    icon,
    iconVariant,
    trend,
    trendValue,
    description,
    bordered = true,
    className,
    headerClassName,
    labelClassName,
    iconClassName,
    valueClassName,
    footerClassName,
    trendClassName,
    trendIconClassName,
    descriptionClassName,
    ...rest
  },
  ref,
) {
  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const hasTrend = Boolean(trend) || (trendValue != null && trendValue !== "" && trendValue !== false);

  return (
    <div
      ref={ref}
      className={cn(
        "min-w-0",
        bordered && "rounded-xl border border-border bg-card p-5",
        className,
      )}
      {...rest}
    >
      <div className={cn("flex items-start justify-between gap-3", headerClassName)}>
        <div
          className={cn(
            "text-xs font-medium tracking-wide text-muted-foreground",
            labelClassName,
          )}
        >
          {label}
        </div>
        {icon && (
          <span
            aria-hidden="true"
            className={
              iconVariant
                ? iconBoxClass(iconVariant, {
                    size: "md",
                    className: cn(iconVariant === "plain" && "[&_svg]:h-4 [&_svg]:w-4", iconClassName),
                  })
                : cn(
                    "shrink-0 rounded-lg bg-primary/10 p-2 text-primary [&_svg]:h-4 [&_svg]:w-4",
                    iconClassName,
                  )
            }
          >
            {icon}
          </span>
        )}
      </div>

      <div
        className={cn(
          "mt-2 truncate text-2xl font-bold tabular-nums text-foreground",
          valueClassName,
        )}
      >
        {value}
      </div>

      {(hasTrend || description) && (
        <div
          className={cn(
            "mt-2 flex flex-wrap items-center gap-2 text-xs",
            footerClassName,
          )}
        >
          {hasTrend && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-medium",
                trend === "up" && `bg-success/10 ${toneText.success}`,
                trend === "down" && `bg-destructive/10 ${toneText.destructive}`,
                (!trend || trend === "neutral") && "bg-muted text-muted-foreground",
                trendClassName,
              )}
            >
              {trend && (
                <>
                  <TrendIcon aria-hidden="true" className={cn("h-3 w-3", trendIconClassName)} />
                  <span className="sr-only">
                    {trend === "up" ? "Increased" : trend === "down" ? "Decreased" : "Unchanged"}
                  </span>
                </>
              )}
              {trendValue}
            </span>
          )}
          {description && (
            <span className={cn("text-muted-foreground", descriptionClassName)}>
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
});

Stat.displayName = "Stat";
