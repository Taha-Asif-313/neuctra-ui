"use client";

import React, { forwardRef, memo, CSSProperties } from "react";
import { cn } from "../../lib/cn";
import { Chip, type ChipProps } from "./Chip";
import { toneText } from "../../lib/tone";

/* -------------------------------------------------------------------------- */
/*                                🧩 Types                                    */
/* -------------------------------------------------------------------------- */

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Label text rendered inside the badge. */
  text?: string;

  /** Visual style: solid fill, outlined border, or soft tinted background. */
  variant?: "solid" | "outline" | "soft";

  /** Icon rendered alongside the text. */
  icon?: React.ReactNode;
  /** Which side of the text the icon renders on. */
  iconPosition?: "left" | "right";

  /** Controls the badge's padding, font size, and icon size. */
  size?: "sm" | "md" | "lg";

  /** Fully rounded pill shape when true, rounded-md corners when false. */
  rounded?: boolean;

  /** Shows a small dot in the top-right corner; hidden whenever count is set. */
  notificationDot?: boolean;
  /** Notification dot color (any CSS color); the destructive color by default. */
  dotColor?: string;
  /** Displays a numeric or custom count badge in the top-right corner; suppresses notificationDot when set. */
  count?: number | string;
  /** Adds an animated ping ring behind the notification dot. Has no effect when count is shown, since the dot itself doesn't render then. */
  pulse?: boolean;

  /** Additional classes for the badge's root element. */
  className?: string;
  /** Inline styles for the badge's root element. */
  style?: CSSProperties;
  /** Additional classes for the notification dot. */
  dotClassName?: string;
  /** Inline styles for the notification dot. */
  dotStyle?: CSSProperties;
  /** Additional classes for the count indicator. */
  countClassName?: string;
  /** Inline styles for the count indicator. */
  countStyle?: CSSProperties;
  /** Additional classes for the icon wrapper. */
  iconClassName?: string;
  /** Inline styles for the icon wrapper. */
  iconStyle?: CSSProperties;
  /** Additional classes for the text label. */
  textClassName?: string;
  /** Inline styles for the text label. */
  textStyle?: CSSProperties;

  /** Click handler; when provided, the badge becomes a keyboard-focusable button. Give an icon-only one an `aria-label`. */
  onClick?: React.MouseEventHandler<HTMLSpanElement>;
}

/** Badge in removable mode: takes Chip's props (`label`, `onRemove`, `color`, `variant`...). */
export interface BadgeRemovableProps extends ChipProps {
  /** Renders a dismissible chip with a remove button (the former `Chip`). */
  removable: true;
  /** Fired when the remove button is pressed. */
  onRemove: () => void;
}

/* -------------------------------------------------------------------------- */
/*                                🏷 Badge                                    */
/* -------------------------------------------------------------------------- */

const BadgeBase = memo(
  forwardRef<HTMLSpanElement, BadgeProps>(function BadgeBase({
    text,
    icon,
    iconPosition = "left",
    variant = "solid",
    size = "sm",
    rounded = true,

    notificationDot = false,
    dotColor,
    count,
    pulse = false,

    className,
    style,
    dotClassName,
    dotStyle,
    countClassName,
    countStyle,
    iconClassName,
    iconStyle,
    textClassName,
    textStyle,

    onClick,
    onKeyDown,
    ...rest
  }, ref) {
    const sizes = {
      sm: "px-2.5 py-0.5 text-[11px] gap-1",
      md: "px-3 py-1 text-xs gap-1.5",
      lg: "px-4 py-1.5 text-sm gap-2",
    } as const;

    // The icon slot has to scale with the size too — otherwise a `lg` badge
    // renders the same icon box as an `sm` one.
    const iconSizes = {
      sm: "w-3 h-3",
      md: "w-3.5 h-3.5",
      lg: "w-4 h-4",
    } as const;

    const variants = {
      // text-primary-foreground, not text-white — a light --primary (the
      // README's own example is a bright green) fails contrast against white.
      solid: "bg-primary text-primary-foreground",
      outline: `border border-primary ${toneText.primary} bg-transparent`,
      soft: `bg-primary/10 ${toneText.primary}`,
    } as const;

    const isInteractive = Boolean(onClick);

    return (
      <span
        ref={ref}
        // A clickable badge has to be reachable and operable by keyboard.
        role={isInteractive ? "button" : undefined}
        tabIndex={isInteractive ? 0 : undefined}
        {...rest}
        onClick={onClick}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (isInteractive && !e.defaultPrevented && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            e.currentTarget.click();
          }
        }}
        style={style}
        className={cn(
          "relative inline-flex items-center justify-center font-medium",
          "transition-all duration-200 select-none",

          variants[variant] ?? variants.solid,

          rounded ? "rounded-full" : "rounded-md",
          sizes[size] ?? sizes.sm,

          isInteractive &&
            "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
              // Hover stays within the variant's own color ramp.
              (variant === "solid"
                ? "hover:bg-primary/90"
                : variant === "outline"
                  ? "hover:bg-primary/10"
                  : "hover:bg-primary/20"),

          className,
        )}
      >
        {/* Dot — suppressed when a count is shown, since both sit in the same
            corner and would overlap. */}
        {notificationDot && count === undefined && (
          <span
            aria-hidden="true"
            style={{ backgroundColor: dotColor, ...dotStyle }}
            className={cn(
              "absolute -top-1 -right-1 w-2 h-2 rounded-full bg-destructive",
              // animate-ping scales the dot to 2x and fades it out, so on its
              // own the dot vanishes. Render the ping as a sibling ring and
              // keep a solid dot underneath.
              pulse &&
                "before:absolute before:inset-0 before:rounded-full before:bg-inherit before:animate-ping motion-reduce:before:animate-none",
              dotClassName,
            )}
          />
        )}

        {/* Count */}
        {count !== undefined && (
          <span
            role="status"
            style={countStyle}
            className={cn(
              "absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 text-[10px]",
              "flex items-center justify-center rounded-full",
              "bg-destructive text-destructive-foreground",
              countClassName,
            )}
          >
            {count}
          </span>
        )}

        {/* Icon Left */}
        {icon && iconPosition === "left" && (
          <span
            aria-hidden="true"
            style={iconStyle}
            className={cn(
              "flex items-center shrink-0 [&_svg]:w-full [&_svg]:h-full",
              iconSizes[size] ?? iconSizes.sm,
              iconClassName,
            )}
          >
            {icon}
          </span>
        )}

        {/* Text */}
        {text && (
          <span style={textStyle} className={cn(textClassName)}>
            {text}
          </span>
        )}

        {/* Icon Right */}
        {icon && iconPosition === "right" && (
          <span
            aria-hidden="true"
            style={iconStyle}
            className={cn(
              "flex items-center shrink-0 [&_svg]:w-full [&_svg]:h-full",
              iconSizes[size] ?? iconSizes.sm,
              iconClassName,
            )}
          >
            {icon}
          </span>
        )}
      </span>
    );
  }),
);

BadgeBase.displayName = "BadgeBase";

// Grows the remove button's click area to 24px without making it look bigger.
const REMOVE_AREA = {
  sm: "relative after:absolute after:-inset-1.5",
  md: "relative after:absolute after:-inset-[5px]",
  lg: "relative after:absolute after:-inset-1",
} as const;

export const Badge = forwardRef<
  HTMLSpanElement,
  (BadgeProps & { removable?: undefined }) | BadgeRemovableProps
>(function Badge(props, ref) {
  if (props.removable) {
    const { removable: _removable, ...chipProps } = props;
    return (
      <Chip
        ref={ref}
        {...chipProps}
        removeButtonClassName={cn(REMOVE_AREA[props.size ?? "md"], props.removeButtonClassName)}
      />
    );
  }
  const { removable: _removable, ...base } = props;
  return <BadgeBase ref={ref} {...base} />;
});

Badge.displayName = "Badge";
