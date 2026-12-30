"use client";

import React from "react";
import { cn } from "../../lib/cn";

type ContainerSize = "sm" | "md" | "lg" | "xl" | "2xl" | "full";

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Caps the content width (maps to a Tailwind max-w-* class); "full" spans the parent's full width. */
  size?: ContainerSize;
  /** Internal spacing applied on all sides. */
  padding?: "none" | "sm" | "md" | "lg" | "xl";
  /** Centers the container horizontally with auto margins. */
  center?: boolean;

  /** Custom styles (framework independent) */
  style?: React.CSSProperties;

  /** Additional classes merged onto the root div. */
  className?: string;
  /** Content rendered inside the container. */
  children?: React.ReactNode;
}

/** Max width mapping (Tailwind-friendly but optional) */
const sizeMap: Record<ContainerSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  full: "w-full",
};

/** Padding mapping */
const paddingMap: Record<NonNullable<ContainerProps["padding"]>, string> = {
  none: "p-0",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
  xl: "p-12",
};

/**
 * 🧱 Container Component
 * - Works with Tailwind OR plain CSS
 * - Controls width & horizontal spacing only
 * - Layout should be handled via className or style
 */
export const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  (
    {
      size = "full",
      padding = "none",
      center = true,
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const classes = cn(
      "w-full box-border",
      sizeMap[size],
      paddingMap[padding],
      center && "mx-auto",
      className,
    );

    return (
      <div ref={ref} className={classes} style={{ ...style }} {...rest}>
        {children}
      </div>
    );
  },
);

Container.displayName = "Container";

export default Container;
