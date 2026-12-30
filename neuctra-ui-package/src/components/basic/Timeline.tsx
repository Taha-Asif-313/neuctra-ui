"use client";

import React, { forwardRef } from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/cn";
import { iconBoxClass, type IconTone, type IconVariant } from "../../lib/iconBox";
import { toneText } from "../../lib/tone";

export interface TimelineItem {
  /** Entry heading. */
  title: React.ReactNode;
  /** Muted body text shown below the title. */
  description?: React.ReactNode;
  /** Timestamp or meta text shown next to the title. */
  time?: React.ReactNode;
  /** Custom marker icon; defaults to a checkmark (done) or a plain dot. */
  icon?: React.ReactNode;
  /** Controls the dot marker style and text emphasis. Defaults to "pending". */
  status?: "done" | "active" | "pending";
}

export interface TimelineProps
  extends Omit<React.HTMLAttributes<HTMLOListElement>, "children"> {
  /** Entries to render, top to bottom. */
  items: TimelineItem[];
  /** Density of the list — spacing and dot/icon size. */
  size?: "sm" | "md";
  /** Icon style: "plain" (icon only), "soft" (tinted box) or "solid" (filled box in the theme colour). */
  iconVariant?: IconVariant;
  /** Heading level of the titles, to fit the page's outline. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;

  /** Each `<li>` row. */
  itemClassName?: string;
  /** The vertical connector line between dots. */
  connectorClassName?: string;
  /** The status dot/icon bubble. */
  dotClassName?: string;
  /** Wrapper around the title/time/description block. */
  contentClassName?: string;
  /** Item title. */
  titleClassName?: string;
  /** Timestamp/meta text next to the title. */
  timeClassName?: string;
  /** Item description. */
  descriptionClassName?: string;
}

// The dot is decoration: say its meaning in words too.
const STATUS_TEXT = { done: " (completed)", active: " (in progress)", pending: "" } as const;

const DOT = {
  done: "bg-primary text-primary-foreground border-primary",
  active: `bg-primary/15 ${toneText.primary} border-primary`,
  pending: "bg-muted text-muted-foreground border-border",
} as const;

const TONE: Record<NonNullable<TimelineItem["status"]>, IconTone> = {
  done: "success",
  active: "primary",
  pending: "neutral",
};

export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(
  function Timeline(
    {
      items,
      size = "md",
      iconVariant,
      headingLevel = 4,
      className,
      itemClassName,
      connectorClassName,
      dotClassName,
      contentClassName,
      titleClassName,
      timeClassName,
      descriptionClassName,
      ...rest
    },
    ref,
  ) {
    const compact = size === "sm";
    const Heading = `h${headingLevel}` as "h4";

    return (
      <ol ref={ref} className={cn("relative", className)} {...rest}>
        {items.map((item, i) => {
          const status = item.status ?? "pending";
          const isLast = i === items.length - 1;

          return (
            <li
              key={i}
              className={cn(
                "relative flex gap-4",
                !isLast && (compact ? "pb-6" : "pb-8"),
                itemClassName,
              )}
            >
              {/* Connector line */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-8 bottom-0 w-px bg-border",
                    // left = half the dot width, so the line runs through the
                    // dot's center at both sizes.
                    compact ? "left-3.5 top-7" : "left-4",
                    connectorClassName,
                  )}
                />
              )}

              {/* Dot */}
              <span
                aria-hidden="true"
                className={
                  iconVariant
                    ? iconBoxClass(iconVariant, {
                        tone: TONE[status],
                        size: "sm",
                        // Keep the dot's size so the connector still meets its centre.
                        className: cn(
                          "relative z-10 justify-center",
                          compact ? "size-7 [&_svg]:size-3" : "size-8 [&_svg]:size-3.5",
                          iconVariant === "plain" && "bg-background",
                          dotClassName,
                        ),
                      })
                    : cn(
                        "relative z-10 flex shrink-0 items-center justify-center rounded-full border",
                        compact ? "h-7 w-7 [&_svg]:h-3 [&_svg]:w-3" : "h-8 w-8 [&_svg]:h-3.5 [&_svg]:w-3.5",
                        DOT[status],
                        dotClassName,
                      )
                }
              >
                {item.icon ?? (status === "done" ? <Check /> : (
                  <span
                    className={cn(
                      "rounded-full",
                      compact ? "h-1.5 w-1.5" : "h-2 w-2",
                      iconVariant
                        ? "bg-current"
                        : status === "active" ? "bg-primary" : "bg-muted-foreground/50",
                    )}
                  />
                ))}
              </span>

              {/* Content */}
              <div className={cn("min-w-0 flex-1 pt-1", contentClassName)}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <Heading
                    className={cn(
                      "font-medium",
                      compact ? "text-sm" : "text-sm",
                      status === "pending"
                        ? "text-muted-foreground"
                        : "text-foreground",
                      titleClassName,
                    )}
                  >
                    {item.title}
                    {STATUS_TEXT[status] && (
                      <span className="sr-only">{STATUS_TEXT[status]}</span>
                    )}
                  </Heading>
                  {item.time && (
                    <span
                      className={cn(
                        "text-xs text-muted-foreground",
                        timeClassName,
                      )}
                    >
                      {item.time}
                    </span>
                  )}
                </div>
                {item.description && (
                  <p
                    className={cn(
                      "mt-1 text-xs leading-relaxed text-muted-foreground",
                      descriptionClassName,
                    )}
                  >
                    {item.description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    );
  },
);

Timeline.displayName = "Timeline";
