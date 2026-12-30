"use client";

import React, { forwardRef, useState } from "react";
import {
  Info,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  X,
} from "lucide-react";
import { cn } from "../../lib/cn";
import { iconBoxClass, type IconVariant } from "../../lib/iconBox";
import { AnnouncementBar, type AnnouncementBarProps } from "./AnnouncementBar";
import { toneText } from "../../lib/tone";

/**
 * Static inline alert / banner. Unlike the toast system (ToastProvider),
 * a Callout lives in the page flow and stays until dismissed.
 */
export interface CalloutProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Semantic status; drives the color palette and default icon. */
  type?: "info" | "success" | "warning" | "error" | "neutral";
  /** Tinted background, or border-only. */
  variant?: "soft" | "outline";
  /** Bold headline shown above the body content. */
  title?: React.ReactNode;
  /** Body content shown below the title. */
  children?: React.ReactNode;
  /** Override the default type icon; pass null to hide it. */
  icon?: React.ReactNode | null;
  /** Icon style: "plain" (icon only), "soft" (tinted box) or "solid" (filled box in the theme colour). */
  iconVariant?: IconVariant;
  /** Renders a close button; the callout removes itself unless `open` is set. A dismissed one stays away, so give it a new `key` for a new message. */
  dismissible?: boolean;
  /** Controlled visibility; when set, the callout no longer hides itself on dismiss. */
  open?: boolean;
  /** Fired when the callout is dismissed, before it hides itself. */
  onDismiss?: () => void;

  // Full customization
  /** Styles the leading icon wrapper. */
  iconClassName?: string;
  /** Styles the wrapper around the title and body content. */
  contentClassName?: string;
  /** Styles the title text. */
  titleClassName?: string;
  /** Styles the body content wrapper. */
  descriptionClassName?: string;
  /** Styles the dismiss (close) button. */
  closeButtonClassName?: string;
}

/* Every color is a theme status token, so callouts follow the user-defined
   palette in both modes — no raw palette values, no dark: overrides. */
const STYLES = {
  info: {
    soft: `border-info/30 bg-info/10 ${toneText.info}`,
    outline: "border-info/50 text-info",
    icon: Info,
    tone: "info",
  },
  success: {
    soft: `border-success/30 bg-success/10 ${toneText.success}`,
    outline: "border-success/50 text-success",
    icon: CheckCircle,
    tone: "success",
  },
  warning: {
    soft: `border-warning/30 bg-warning/10 ${toneText.warning}`,
    outline: "border-warning/50 text-warning",
    icon: AlertTriangle,
    tone: "warning",
  },
  error: {
    soft: `border-destructive/30 bg-destructive/10 ${toneText.destructive}`,
    outline: "border-destructive/50 text-destructive",
    icon: AlertCircle,
    tone: "destructive",
  },
  neutral: {
    soft: "border-border bg-muted text-foreground",
    outline: "border-border text-foreground",
    icon: Info,
    tone: "neutral",
  },
} as const;

const CalloutBase = forwardRef<HTMLDivElement, CalloutProps>(
  function CalloutBase(
    {
      type = "info",
      variant = "soft",
      title,
      children,
      icon,
      iconVariant,
      dismissible = false,
      open,
      onDismiss,
      className,
      iconClassName,
      contentClassName,
      titleClassName,
      descriptionClassName,
      closeButtonClassName,
      ...rest
    },
    ref,
  ) {
    const [hidden, setHidden] = useState(false);
    if (!(open ?? !hidden)) return null;

    const config = STYLES[type] ?? STYLES.info;
    const DefaultIcon = config.icon;

    return (
      <div
        ref={ref}
        // Errors interrupt; the rest is informational.
        role={type === "error" ? "alert" : "status"}
        className={cn(
          "flex w-full items-start gap-3 rounded-xl border p-4",
          config[variant] ?? config.soft,
          className,
        )}
        {...rest}
      >
        {icon !== null && (
          <span
            aria-hidden="true"
            // h-5 matches the title's text-sm line-height, so the icon centers
            // on the first line instead of hanging low from an mt nudge.
            className={
              iconVariant
                ? iconBoxClass(iconVariant, {
                    tone: config.tone,
                    size: "sm",
                    // plain keeps the default size and first-line alignment
                    className: cn(iconVariant === "plain" && "h-5 [&_svg]:h-5 [&_svg]:w-5", iconClassName),
                  })
                : cn(
                    "flex h-5 shrink-0 items-center [&_svg]:h-5 [&_svg]:w-5",
                    iconClassName,
                  )
            }
          >
            {icon ?? <DefaultIcon />}
          </span>
        )}

        <div className={cn("min-w-0 flex-1", contentClassName)}>
          {title && (
            <p className={cn("text-sm font-semibold", titleClassName)}>
              {title}
            </p>
          )}
          {children && (
            <div
              className={cn(
                "text-sm text-foreground/80",
                title && "mt-1",
                descriptionClassName,
              )}
            >
              {children}
            </div>
          )}
        </div>

        {dismissible && (
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => {
              onDismiss?.();
              setHidden(true);
            }}
            className={cn(
              "shrink-0 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              closeButtonClassName,
            )}
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  },
);

/** Props of `<Callout banner>`: the full-width announcement strip (AnnouncementBar's props). */
export type CalloutBannerProps = AnnouncementBarProps & {
  /** Renders a full-width announcement strip (uses `tone`, `variant: "solid" | "soft"`, `storageKey`, `action`) instead of an inline callout. */
  banner: true;
};

export const Callout = forwardRef<
  HTMLDivElement,
  (CalloutProps & { banner?: false }) | CalloutBannerProps
>(function Callout(props, ref) {
  if (props.banner) {
    const { banner: _banner, ...bar } = props;
    return <AnnouncementBar ref={ref} {...bar} />;
  }
  const { banner: _banner, ...base } = props;
  return <CalloutBase ref={ref} {...base} />;
});

Callout.displayName = "Callout";
