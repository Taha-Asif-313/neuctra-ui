"use client";

import React, { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { IconButton, type IconButtonProps } from "./IconButton";
import { CopyButton, type CopyButtonProps } from "./CopyButton";
import { toneText } from "../../lib/tone";

/* -------------------------------------------------------------------------- */
/* 🧩 Types                                                                  */
/* -------------------------------------------------------------------------- */

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Optional so icon-only buttons are possible — pair with `aria-label`. */
  children?: React.ReactNode;

  /** Icon rendered before the label (hidden while `loading`). */
  iconBefore?: React.ReactNode;
  /** Icon rendered after the label (hidden while `loading`). */
  iconAfter?: React.ReactNode;

  /** Shows a spinner + `loadingText` in place of the icons/children and blocks clicks. The button stays focusable, so keyboard users keep their place. */
  loading?: boolean;
  /** Text shown next to the spinner while `loading` is true. */
  loadingText?: string;

  /** Stretches the button to the full width of its container. */
  fullWidth?: boolean;

  /** Visual style of the button. */
  variant?:
    | "default"
    | "outline"
    | "ghost"
    | "secondary"
    | "destructive"
    | "success"
    | "warning"
    | "info"
    | "link";
  /** Controls padding, height, font size, and the icon/loader scale. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";

  // Full customization
  /** Styles the inline-flex wrapper around the icon(s)/text/loader. */
  contentClassName?: string;
  /** Styles the icon wrapper (both `iconBefore` and `iconAfter`). */
  iconClassName?: string;
  /** Styles the spinner shown while `loading`. */
  loaderClassName?: string;
  /** Styles the label text (and the `loadingText`). */
  textClassName?: string;

  /** Inline styles for the content wrapper. */
  contentStyle?: React.CSSProperties;
  /** Inline styles for the icon wrapper. */
  iconStyle?: React.CSSProperties;
  /** Inline styles for the loading spinner. */
  loaderStyle?: React.CSSProperties;
  /** Inline styles for the label text. */
  textStyle?: React.CSSProperties;
}

/** Button in icon-only mode: takes IconButton's props; `aria-label` is required. */
export interface ButtonIconModeProps
  extends Omit<IconButtonProps, "aria-label" | "children"> {
  /** Renders a square icon-only button (the former `IconButton`). Use without children. */
  icon: React.ReactNode;
  /** Shows a spinner in place of the icon and blocks clicks. */
  loading?: boolean;
  /** Required: an icon-only button has no visible text. */
  "aria-label": string;
  children?: undefined;
  copyValue?: undefined;
}

/** Button in copy mode: takes CopyButton's props, with `copyValue` instead of `value`. */
export interface ButtonCopyModeProps extends Omit<CopyButtonProps, "value"> {
  /** Text placed on the clipboard; renders a copy-to-clipboard button (the former `CopyButton`). */
  copyValue: string;
  icon?: undefined;
}

/* -------------------------------------------------------------------------- */
/* 🔘 Button                                                                 */
/* -------------------------------------------------------------------------- */

/** What a disabled button does: nothing, not even for a form or a clickable parent. */
const blockClick = (event: React.MouseEvent) => {
  event.preventDefault();
  event.stopPropagation();
};

const ButtonBase = forwardRef<HTMLButtonElement, ButtonProps>(
  function ButtonBase(
    {
      children,
      iconBefore,
      iconAfter,
      loading = false,
      loadingText = "Loading...",
      fullWidth = false,
      variant = "default",
      size = "sm",
      disabled,

      className,
      contentClassName,
      iconClassName,
      loaderClassName,
      textClassName,

      style,
      contentStyle,
      iconStyle,
      loaderStyle,
      textStyle,

      type = "button",
      onClick,
      ...rest
    },
    ref,
  ) {
    const isDisabled = disabled || loading;

    /* 📏 Sizes */
    const sizeClasses = {
      xs: "px-3 py-1.5 text-xs min-h-[28px] rounded-md",
      sm: "px-4 py-2 text-sm min-h-[32px] rounded-md",
      md: "px-6 py-2.5 text-[15px] min-h-[40px] rounded-lg",
      lg: "px-8 py-3 text-base min-h-[48px] rounded-xl",
      xl: "px-10 py-3.5 text-lg min-h-[56px] rounded-2xl",
    } as const;

    /* ↔️ Gap between icon and label, scaled with the size */
    const gapClasses = {
      xs: "gap-1.5",
      sm: "gap-2",
      md: "gap-2",
      lg: "gap-2.5",
      xl: "gap-3",
    } as const;

    /* 🌀 Spinner stroke, so it doesn't look solid at xs */
    const loaderBorder = {
      xs: "border",
      sm: "border-2",
      md: "border-2",
      lg: "border-2",
      xl: "border-[3px]",
    } as const;

    /* 🎨 VARIANTS (SHADCN STYLE) */
    const variantClasses: Record<
      NonNullable<ButtonProps["variant"]>,
      string
    > = {
      default: "bg-primary text-primary-foreground hover:opacity-90",
      outline:
        "border border-border bg-transparent text-foreground hover:bg-accent",
      ghost: "bg-transparent text-foreground hover:bg-accent",
      secondary: "bg-muted text-muted-foreground hover:opacity-90",
      destructive:
        "bg-destructive text-destructive-foreground hover:opacity-90",
      success: "bg-success text-success-foreground hover:opacity-90",
      warning: "bg-warning text-warning-foreground hover:opacity-90",
      info: "bg-info text-info-foreground hover:opacity-90",
      link: `bg-transparent ${toneText.primary} hover:underline hover:opacity-90`,
    };

    /* 🔘 Icon sizes */
    const iconSizes = {
      xs: 14,
      sm: 16,
      md: 20,
      lg: 24,
      xl: 28,
    } as const;

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        // Not `disabled` while loading: that would drop keyboard focus to <body>.
        aria-disabled={loading || undefined}
        aria-busy={loading || undefined}
        onClick={loading ? blockClick : onClick}
        className={cn(
          "inline-flex items-center justify-center transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          sizeClasses[size] ?? sizeClasses.md,
          variantClasses[variant] ?? variantClasses.default,
          fullWidth && "w-full",
          isDisabled && "opacity-60 cursor-not-allowed",
          className,
        )}
        style={style}
        {...rest}
      >
        {/* 🔥 CONTENT WRAPPER */}
        <span
          className={cn(
            "inline-flex items-center",
            gapClasses[size] ?? gapClasses.md,
            contentClassName,
          )}
          style={contentStyle}
        >
          {loading ? (
            <>
              {/* Loader */}
              <span
                aria-hidden="true"
                className={cn(
                  "border-current border-t-transparent rounded-full animate-spin",
                  loaderBorder[size] ?? loaderBorder.md,
                  loaderClassName,
                )}
                style={{
                  width: iconSizes[size],
                  height: iconSizes[size],
                  flexShrink: 0,
                  ...loaderStyle,
                }}
              />

              {/* Loading Text */}
              <span
                className={cn("whitespace-nowrap text-current", textClassName)}
                style={textStyle}
              >
                {loadingText}
              </span>
            </>
          ) : (
            <>
              {iconBefore && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex items-center justify-center shrink-0 text-current",
                    // Size the SVG itself, not just its wrapper — otherwise a
                    // default 24px lucide icon spills out of a 14px xs box.
                    "[&_svg]:w-full [&_svg]:h-full",
                    iconClassName,
                  )}
                  style={{
                    width: iconSizes[size],
                    height: iconSizes[size],
                    ...iconStyle,
                  }}
                >
                  {iconBefore}
                </span>
              )}

              {children !== undefined && children !== null && (
                <span
                  className={cn(
                    "whitespace-nowrap text-current",
                    textClassName,
                  )}
                  style={textStyle}
                >
                  {children}
                </span>
              )}

              {iconAfter && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex items-center justify-center shrink-0 text-current",
                    "[&_svg]:w-full [&_svg]:h-full",
                    iconClassName,
                  )}
                  style={{
                    width: iconSizes[size],
                    height: iconSizes[size],
                    ...iconStyle,
                  }}
                >
                  {iconAfter}
                </span>
              )}
            </>
          )}
        </span>
      </button>
    );
  },
);

ButtonBase.displayName = "ButtonBase";

export const Button = forwardRef<
  HTMLButtonElement,
  | (ButtonProps & { icon?: undefined; copyValue?: undefined })
  | ButtonIconModeProps
  | ButtonCopyModeProps
>(function Button(props, ref) {
  if (props.copyValue !== undefined) {
    const { copyValue, ...rest } = props;
    return <CopyButton ref={ref} {...rest} value={copyValue} />;
  }
  if (props.icon != null && props.children == null) {
    const { loading, ...rest } = props as ButtonIconModeProps;
    if (!loading) return <IconButton ref={ref} {...rest} />;
    return (
      <IconButton
        ref={ref}
        {...rest}
        aria-disabled
        aria-busy
        onClick={blockClick}
        className={cn("cursor-not-allowed opacity-60", rest.className)}
        icon={
          <span className="size-full animate-spin rounded-full border-2 border-current border-t-transparent" />
        }
      />
    );
  }
  // Untyped callers passing icon + children: show the icon before the label.
  const { icon, copyValue: _copyValue, ...rest } = props as ButtonProps & {
    icon?: React.ReactNode;
    copyValue?: undefined;
  };
  return <ButtonBase ref={ref} {...rest} iconBefore={rest.iconBefore ?? icon} />;
});

Button.displayName = "Button";
