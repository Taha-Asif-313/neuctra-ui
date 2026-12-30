"use client";

import React, {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "../../lib/cn";
import { Portal } from "../../lib/Portal";
import { useAnchoredPanel } from "../../lib/useAnchoredPanel";
import { useEscapeLayer } from "../../lib/useEscapeLayer";
import { useDescribedBy, useInnerControl } from "../../lib/useTrigger";

export interface TooltipProps {
  /** Tooltip text/content. */
  content: React.ReactNode;
  /** Trigger element; the tooltip shows on its hover and keyboard focus. */
  children: React.ReactNode;
  /** Side of the trigger the bubble appears on; flips when there is no room. */
  position?: "top" | "bottom" | "left" | "right";
  /** Delay before showing, in ms. */
  delay?: number;
  /** Never show the tooltip. */
  disabled?: boolean;
  /** Styles the inline wrapper around `children`. */
  className?: string;
  /** Styles the tooltip bubble. */
  contentClassName?: string;
  /** The small triangular pointer on the tooltip bubble. */
  arrowClassName?: string;
}

const ARROWS = {
  top: "top-full -translate-x-1/2 border-t-foreground border-x-transparent border-b-transparent",
  bottom: "bottom-full -translate-x-1/2 border-b-foreground border-x-transparent border-t-transparent",
  left: "left-full -translate-y-1/2 border-l-foreground border-y-transparent border-r-transparent",
  right: "right-full -translate-y-1/2 border-r-foreground border-y-transparent border-l-transparent",
} as const;

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  position = "top",
  delay = 150,
  disabled = false,
  className,
  contentClassName,
  arrowClassName,
}) => {
  const tooltipId = useId();
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLSpanElement | null>(null);
  const bubbleRef = useRef<HTMLSpanElement | null>(null);
  const shown = visible && !disabled;
  const coords = useAnchoredPanel(shown, wrapperRef, bubbleRef, {
    side: position,
    align: "center",
  });
  const side = coords?.side ?? position;
  // Points at the trigger also when the bubble was moved to stay on screen.
  const arrow = side === "left" || side === "right" ? "top" : "left";

  // On the focused control itself, which is what screen readers describe.
  const control = useInnerControl(wrapperRef);
  useDescribedBy(control, shown ? tooltipId : undefined);

  const show = () => {
    if (disabled) return;
    // Hover and focus both start one.
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(true), delay);
  };

  const hide = () => {
    if (timer.current) clearTimeout(timer.current);
    setVisible(false);
  };

  // Escape dismisses an open tooltip (a WCAG 1.4.13 requirement).
  useEscapeLayer(shown, hide);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <span
      ref={wrapperRef}
      className={cn("relative inline-flex", className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      aria-describedby={shown && !control ? tooltipId : undefined}
    >
      {children}

      {shown && (
        <Portal>
          <span
            ref={bubbleRef}
            id={tooltipId}
            role="tooltip"
            className={cn(
              // Above Dropdown menus too.
              "pointer-events-none fixed z-[9999] w-max max-w-60 rounded-md px-2.5 py-1.5",
              // break-words: a long unbroken token (URL, hash) wraps instead of
              // stretching the bubble past max-w.
              "bg-foreground text-background text-xs font-medium shadow-lg wrap-break-word",
              "animate-in fade-in",
              !coords && "invisible",
              contentClassName,
            )}
            style={{ top: coords?.top, left: coords?.left }}
          >
            {content}
            <span
              aria-hidden="true"
              className={cn("absolute border-4", ARROWS[side] ?? ARROWS.top, arrowClassName)}
              style={{ [arrow]: `clamp(8px, ${coords?.arrow[arrow] ?? 0}px, calc(100% - 8px))` }}
            />
          </span>
        </Portal>
      )}
    </span>
  );
};

Tooltip.displayName = "Tooltip";
