"use client";

import React, { forwardRef } from "react";
import { cn } from "../../lib/cn";
// Render-time cycle only (LoadingOverlay imports Spinner); safe in the single bundle.
import { LoadingOverlay, type LoadingOverlayProps } from "./LoadingOverlay";

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Spinner diameter; the stroke width scales with it. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** Accessible label announced to screen readers. */
  label?: string;
  /** Stroke color class; defaults to the current text color. */
  colorClassName?: string;
  /** Applied to the visually-hidden (sr-only) accessible label. */
  labelClassName?: string;
}

const SIZES = {
  xs: "w-3 h-3 border-2",
  sm: "w-4 h-4 border-2",
  md: "w-6 h-6 border-2",
  lg: "w-8 h-8 border-[3px]",
  xl: "w-12 h-12 border-4",
} as const;

const SpinnerBase = forwardRef<HTMLSpanElement, SpinnerProps>(
  function SpinnerBase(
    {
      size = "md",
      label = "Loading…",
      colorClassName,
      labelClassName,
      className,
      ...rest
    },
    ref,
  ) {
    return (
      <span
        ref={ref}
        role="status"
        className={cn("inline-flex items-center justify-center", className)}
        {...rest}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block rounded-full border-current border-t-transparent animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]",
            SIZES[size] ?? SIZES.md,
            colorClassName ?? "text-primary",
          )}
        />
        <span className={cn("sr-only", labelClassName)}>{label}</span>
      </span>
    );
  },
);

/** Props of `<Spinner overlay>`: a loading scrim over `children` (LoadingOverlay's props). */
export type SpinnerOverlayProps = LoadingOverlayProps & {
  /** Wraps `children` and covers them with a spinner scrim while `active` is true: `<Spinner overlay active={loading}>...</Spinner>`. */
  overlay: true;
};

export const Spinner = forwardRef<
  HTMLSpanElement,
  (SpinnerProps & { overlay?: false }) | SpinnerOverlayProps
>(function Spinner(props, ref) {
  if (props.overlay) {
    const { overlay: _overlay, ...scrim } = props;
    // Overlay mode renders a <div> wrapper, so the ref points at that div.
    return <LoadingOverlay ref={ref as unknown as React.Ref<HTMLDivElement>} {...scrim} />;
  }
  const { overlay: _overlay, ...base } = props;
  return <SpinnerBase ref={ref} {...base} />;
});

Spinner.displayName = "Spinner";
