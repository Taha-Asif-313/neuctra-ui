"use client";

import React, { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { iconBoxClass, type IconVariant } from "../../lib/iconBox";

/* -------------------------------------------------------------------------- */
/* 🧩 Types                                                                  */
/* -------------------------------------------------------------------------- */

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Visual style of the card surface. */
  variant?: "default" | "outline" | "elevated" | "ghost" | "transparent";
  /** Inner padding scale applied by the sub-components. */
  padding?: "none" | "sm" | "md" | "lg";
  /** Lift the card slightly on hover. */
  hoverable?: boolean;
}

export interface CardSectionProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Content of the section (CardBody's or CardFooter's body). */
  children?: React.ReactNode;
}

export interface CardHeaderProps
  // `title` here is a ReactNode slot, not the native tooltip attribute.
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Heading text/node shown next to the optional icon. */
  title?: React.ReactNode;
  /** Heading level of the title, to fit the page's outline. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Supporting text/node rendered under the title, in muted styling. */
  description?: React.ReactNode;
  /** Leading icon rendered before the title, tinted with the primary color. */
  icon?: React.ReactNode;
  /** Icon style: "plain" (icon only), "soft" (tinted box) or "solid" (filled box in the theme colour). */
  iconVariant?: IconVariant;
  /** Slot rendered at the far right of the header (menu, action button…). */
  action?: React.ReactNode;

  // 🔥 Full Customization
  /** Additional classes for the icon wrapper. */
  iconClassName?: string;
  /** Additional classes for the title heading element. */
  titleClassName?: string;
  /** Additional classes for the description paragraph. */
  descriptionClassName?: string;
  /** Additional classes for the action slot's wrapper. */
  actionClassName?: string;
}

/* -------------------------------------------------------------------------- */
/* 🃏 Card                                                                   */
/* -------------------------------------------------------------------------- */

const paddingContext = React.createContext<"none" | "sm" | "md" | "lg">("md");

const SECTION_PADDING = {
  none: "",
  sm: "px-4 py-3",
  md: "px-6 py-4",
  lg: "px-8 py-6",
} as const;

const CardRoot = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = "default", padding = "md", hoverable = false, className, children, ...rest },
  ref,
) {
  const variants = {
    default: "bg-card text-card-foreground border border-border",
    outline: "bg-transparent text-foreground border border-border",
    elevated:
      "bg-card text-card-foreground border border-border shadow-lg shadow-black/5",
    ghost: "bg-muted/50 text-foreground border border-transparent",
    transparent: "bg-transparent text-foreground border-none",
  } as const;

  return (
    <paddingContext.Provider value={padding}>
      <div
        ref={ref}
        className={cn(
          // No overflow-hidden: it clipped any Popover/Dropdown/DatePicker
          // rendered inside the card. The footer rounds itself instead.
          "rounded-xl transition-shadow",
          variants[variant] ?? variants.default,
          hoverable && "hover:shadow-lg hover:shadow-black/10",
          className,
        )}
        {...rest}
      >
        {children}
      </div>
    </paddingContext.Provider>
  );
});

CardRoot.displayName = "Card";

/* -------------------------------------------------------------------------- */
/* Sub-components                                                            */
/* -------------------------------------------------------------------------- */

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  function CardHeader(
    {
      title,
      headingLevel = 3,
      description,
      icon,
      iconVariant,
      action,
      className,
      iconClassName,
      titleClassName,
      descriptionClassName,
      actionClassName,
      children,
      ...rest
    },
    ref,
  ) {
    const padding = React.useContext(paddingContext);
    const Heading = `h${headingLevel}` as "h3";

    return (
      <div
        ref={ref}
        className={cn(
          "flex items-start justify-between gap-3 border-b border-border",
          SECTION_PADDING[padding],
          className,
        )}
        {...rest}
      >
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <span
              aria-hidden="true"
              // h-6 matches the title's leading-6, so the icon is optically
              // centered on the title line whether or not a description exists
              // (a fixed mt nudge previously left it visibly high).
              className={
                iconVariant
                  ? iconBoxClass(iconVariant, {
                      size: "md",
                      className: cn(iconVariant === "plain" && "h-6 [&_svg]:h-5 [&_svg]:w-5", iconClassName),
                    })
                  : cn(
                      "flex h-6 shrink-0 items-center text-primary [&_svg]:h-5 [&_svg]:w-5",
                      iconClassName,
                    )
              }
            >
              {icon}
            </span>
          )}
          <div className="min-w-0">
            {title && (
              <Heading
                className={cn(
                  "text-sm font-semibold leading-6 text-foreground",
                  titleClassName,
                )}
              >
                {title}
              </Heading>
            )}
            {description && (
              <p
                className={cn(
                  "text-xs text-muted-foreground",
                  descriptionClassName,
                )}
              >
                {description}
              </p>
            )}
            {children}
          </div>
        </div>
        {action && (
          <div className={cn("shrink-0", actionClassName)}>{action}</div>
        )}
      </div>
    );
  },
);

CardHeader.displayName = "CardHeader";

export const CardBody = forwardRef<HTMLDivElement, CardSectionProps>(
  function CardBody({ className, children, ...rest }, ref) {
    const padding = React.useContext(paddingContext);
    return (
      <div ref={ref} className={cn(SECTION_PADDING[padding], className)} {...rest}>
        {children}
      </div>
    );
  },
);

CardBody.displayName = "CardBody";

export const CardFooter = forwardRef<HTMLDivElement, CardSectionProps>(
  function CardFooter({ className, children, ...rest }, ref) {
    const padding = React.useContext(paddingContext);
    return (
      <div
        ref={ref}
        className={cn(
          "flex items-center justify-end gap-3 border-t border-border bg-accent/40",
          // The card no longer clips its children, so the tinted footer
          // rounds its own bottom corners to match the card radius.
          "rounded-b-[inherit]",
          SECTION_PADDING[padding],
          className,
        )}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

CardFooter.displayName = "CardFooter";

/** Card with its parts: <Card.Header>, <Card.Body>, <Card.Footer>. In a Next.js server component use the named exports instead (CardHeader, CardBody, CardFooter): parts can't be read through a client reference there. */
export const Card = Object.assign(CardRoot, { Header: CardHeader, Body: CardBody, Footer: CardFooter });
