"use client";

import React, {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "../../lib/cn";
import { Portal } from "../../lib/Portal";
import { useAnchoredPanel } from "../../lib/useAnchoredPanel";
import { useEscapeLayer } from "../../lib/useEscapeLayer";
import { usePanelTab } from "../../lib/usePanelTab";
import { getTabbable } from "../../lib/tabbable";
import { useTrigger } from "../../lib/useTrigger";
import { useControllableState } from "../../lib/useControllableState";

/** @deprecated Use <Popover openOn="hover"> instead. Kept for 1.x, removed in 2.0. */
export interface HoverCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "content"> {
  /** Element that reveals the panel on hover or focus. */
  trigger: React.ReactNode;
  /** Panel content; takes precedence over `children` when both are provided. */
  content?: React.ReactNode;
  /** Panel content used when `content` is omitted. */
  children?: React.ReactNode;
  /** Delay before opening, in milliseconds. */
  openDelay?: number;
  /** Delay before closing, in milliseconds. */
  closeDelay?: number;
  /** Preferred side of the trigger; flips automatically when there is no room. */
  side?: "top" | "bottom" | "left" | "right";
  /** Alignment of the panel along that side. */
  align?: "start" | "center" | "end";
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state in uncontrolled mode. */
  defaultOpen?: boolean;
  /** Fired whenever the open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Prevents the card from opening. */
  disabled?: boolean;
  /** Accessible name of the panel. Defaults to the trigger's text. */
  ariaLabel?: string;
  /** Styles the wrapper around the trigger. */
  triggerClassName?: string;
  /** Styles the floating panel. */
  contentClassName?: string;
  /** Inline styles for the floating panel, merged with its computed position. */
  contentStyle?: React.CSSProperties;
}

/** @deprecated Use <Popover openOn="hover"> instead. Kept for 1.x, removed in 2.0. */
export const HoverCard = forwardRef<HTMLDivElement, HoverCardProps>(
  function HoverCard(
    {
      trigger,
      content,
      children,
      openDelay = 300,
      closeDelay = 150,
      side = "bottom",
      align = "center",
      open,
      defaultOpen = false,
      onOpenChange,
      disabled = false,
      ariaLabel,
      triggerClassName,
      contentClassName,
      contentStyle,
      className,
      style,
      onMouseEnter,
      onMouseLeave,
      onFocusCapture,
      onBlurCapture,
      onKeyDown,
      ...rest
    },
    ref,
  ) {
    const panelId = useId();
    const [isOpen, setOpenState] = useControllableState<boolean>({
      value: open,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });
    // Timers outlive a render, and must only report real changes.
    const isOpenRef = useRef(isOpen);
    isOpenRef.current = isOpen;
    const setOpen = (next: boolean) => {
      if (next !== isOpenRef.current) setOpenState(next);
    };
    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLDivElement | null>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearTimers = () => {
      if (openTimer.current) clearTimeout(openTimer.current);
      if (closeTimer.current) clearTimeout(closeTimer.current);
      openTimer.current = null;
      closeTimer.current = null;
    };

    useEffect(() => clearTimers, []);

    const triggerProps = useTrigger(triggerRef, {
      popup: "dialog",
      open: isOpen,
      panelId,
      disabled,
    });
    const coords = useAnchoredPanel(isOpen, triggerRef, panelRef, { side, align });
    usePanelTab(isOpen, triggerRef, panelRef);

    const scheduleOpen = () => {
      if (disabled) return;
      clearTimers();
      openTimer.current = setTimeout(() => setOpen(true), Math.max(0, openDelay));
    };
    const scheduleClose = () => {
      clearTimers();
      closeTimer.current = setTimeout(() => setOpen(false), Math.max(0, closeDelay));
    };

    // Escape works wherever focus is (hover-only users never focus the card).
    const returningFocus = useRef(false);
    useEscapeLayer(isOpen, () => {
      clearTimers();
      const trigger = triggerRef.current;
      if (trigger && panelRef.current?.contains(document.activeElement)) {
        returningFocus.current = true;
        (trigger.matches("[tabindex]") ? trigger : getTabbable(trigger)[0])?.focus();
        returningFocus.current = false;
      }
      setOpen(false);
    });

    return (
      <div
        ref={(element) => {
          rootRef.current = element;
          if (typeof ref === "function") ref(element);
          else if (ref) ref.current = element;
        }}
        className={cn("relative inline-flex", className)}
        style={style}
        onMouseEnter={(event) => {
          onMouseEnter?.(event);
          scheduleOpen();
        }}
        onMouseLeave={(event) => {
          onMouseLeave?.(event);
          // Somebody typing in the card only moved the mouse out of the way.
          const focused = document.activeElement;
          const panel = panelRef.current;
          if (focused !== panel && panel?.contains(focused)) return;
          scheduleClose();
        }}
        onFocusCapture={(event) => {
          onFocusCapture?.(event);
          if (disabled || returningFocus.current) return;
          clearTimers();
          setOpen(true);
        }}
        onBlurCapture={(event) => {
          onBlurCapture?.(event);
          if (
            event.relatedTarget instanceof Node &&
            (rootRef.current?.contains(event.relatedTarget) ||
              panelRef.current?.contains(event.relatedTarget))
          ) {
            return;
          }
          scheduleClose();
        }}
        onKeyDown={onKeyDown}
        {...rest}
      >
        <div
          ref={triggerRef}
          id={`${panelId}-trigger`}
          {...triggerProps}
          className={cn(
            "inline-flex rounded-lg",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            disabled && "cursor-not-allowed opacity-50",
            triggerClassName,
          )}
        >
          {trigger}
        </div>
        {isOpen && (
          <Portal>
            <div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-label={ariaLabel}
              aria-labelledby={ariaLabel ? undefined : `${panelId}-trigger`}
              // Clicking its text then keeps focus in the card, and the card open.
              tabIndex={-1}
              className={cn(
                "fixed z-50 w-64 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-popover p-4",
                "text-sm text-popover-foreground shadow-xl outline-none",
                "animate-in fade-in motion-reduce:animate-none",
                !coords && "invisible",
                // Dropdown menus are at 9999.
                triggerRef.current?.closest('[role="menu"]') && "z-[9999]",
                contentClassName,
              )}
              style={{
                top: coords?.top,
                left: coords?.left,
                maxHeight: coords?.maxHeight,
                ...contentStyle,
              }}
            >
              {content ?? children}
            </div>
          </Portal>
        )}
      </div>
    );
  },
);

HoverCard.displayName = "HoverCard";
