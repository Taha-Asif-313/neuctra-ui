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
import { HoverCard, type HoverCardProps } from "./HoverCard";

export interface PopoverProps {
  /** Element that toggles the popover: a `Button`, or plain text or an icon, which then becomes a button. */
  trigger: React.ReactNode;
  /** Panel content shown while open. */
  children: React.ReactNode;
  /** Side of the trigger the panel opens on; flips when there is no room. */
  position?: "top" | "bottom" | "left" | "right";
  /** Alignment of the panel along that side. */
  align?: "start" | "center" | "end";
  /** Controlled open state; omit to let Popover manage it internally. */
  open?: boolean;
  /** Initial open state in uncontrolled mode. */
  defaultOpen?: boolean;
  /** Fired whenever the open state changes, controlled or not. */
  onOpenChange?: (open: boolean) => void;
  /** Dismiss the popover when clicking outside it. */
  closeOnClickOutside?: boolean;
  /** Dismiss the popover with the Escape key. */
  closeOnEscape?: boolean;
  /** Disables the trigger and prevents opening. */
  disabled?: boolean;
  /** Accessible name of the panel. Defaults to the trigger's text. */
  ariaLabel?: string;
  /** Styles the root wrapper around trigger + panel. */
  className?: string;
  /** The wrapper around `trigger` that handles open/close interactions. */
  triggerClassName?: string;
  /** Styles the floating panel. */
  contentClassName?: string;
  /** Inline styles for the floating panel, merged with its computed position. */
  contentStyle?: React.CSSProperties;
  /** What opens the panel: `"click"` (default) toggles on click; `"hover"` opens on hover/focus with a delay. */
  openOn?: "click";
}

/** `<Popover openOn="hover">`: Popover's names, plus HoverCard's open/close delays. */
export type PopoverHoverProps = Omit<
  PopoverProps,
  "openOn" | "closeOnClickOutside" | "closeOnEscape"
> &
  Pick<HoverCardProps, "openDelay" | "closeDelay"> & { openOn: "hover" };

const PopoverBase = forwardRef<HTMLDivElement, PopoverProps>(
  function Popover(
    {
      trigger,
      children,
      position = "bottom",
      align = "center",
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      closeOnClickOutside = true,
      closeOnEscape = true,
      disabled = false,
      ariaLabel,
      className,
      triggerClassName,
      contentClassName,
      contentStyle,
    },
    ref,
  ) {
    const panelId = useId();
    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLDivElement | null>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const [internalOpen, setInternalOpen] = useState(defaultOpen);

    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;

    // Ref-routed setter so document listeners never hold a stale onOpenChange.
    const setOpenRef = useRef((next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    });
    setOpenRef.current = (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    };

    useEscapeLayer(open, closeOnEscape ? () => setOpenRef.current(false) : null);

    // The last press that started inside. React sends presses from portaled
    // children (a Dropdown menu, an AlertDialog) through here too, even though
    // they sit outside `rootRef` in the DOM.
    const insidePress = useRef<Event | null>(null);

    useEffect(() => {
      if (!open || !closeOnClickOutside) return;
      const onMouseDown = (e: MouseEvent) => {
        if (insidePress.current !== e) setOpenRef.current(false);
      };
      document.addEventListener("mousedown", onMouseDown);
      return () => document.removeEventListener("mousedown", onMouseDown);
    }, [open, closeOnClickOutside]);

    const coords = useAnchoredPanel(open, triggerRef, panelRef, {
      side: position,
      align,
    });
    usePanelTab(open, triggerRef, panelRef);
    const triggerProps = useTrigger(triggerRef, {
      popup: "dialog",
      open,
      panelId,
      disabled,
      onToggle: () => setOpenRef.current(!open),
    });

    // Focus goes into the panel on open and back to the trigger on close, except
    // when the page starts with it open or somebody is typing in a field.
    const openFromStart = useRef(open);
    if (!open) openFromStart.current = false;
    const positioned = coords !== null;
    useEffect(() => {
      if (!positioned) return;
      const root = triggerRef.current;
      const panel = panelRef.current;
      const now = document.activeElement;
      if (
        !openFromStart.current &&
        !panel?.contains(now) &&
        !now?.matches("input,textarea,select,[contenteditable]")
      ) {
        panel?.focus({ preventScroll: true });
      }
      return () => {
        const last = document.activeElement;
        if (last && last !== document.body && !panel?.contains(last)) return;
        const trigger = root && (root.matches("[tabindex]") ? root : getTabbable(root)[0]);
        trigger?.focus({ preventScroll: true });
      };
    }, [positioned]);

    return (
      <div
        ref={(el) => {
          rootRef.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        onMouseDownCapture={(e) => {
          insidePress.current = e.nativeEvent;
        }}
        className={cn("relative inline-flex", className)}
      >
        <div
          ref={triggerRef}
          id={`${panelId}-trigger`}
          {...triggerProps}
          className={cn(
            "inline-flex rounded-lg",
            disabled && "cursor-not-allowed opacity-50",
            triggerClassName,
          )}
        >
          {trigger}
        </div>

        {open && (
          <Portal>
            <div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-label={ariaLabel}
              aria-labelledby={ariaLabel ? undefined : `${panelId}-trigger`}
              tabIndex={-1}
              className={cn(
                // w-max: otherwise the width depends on `left`, which depends on the width.
                "fixed z-50 w-max min-w-48 max-w-[min(36rem,calc(100vw-1rem))] overflow-y-auto",
                "rounded-xl border border-border bg-popover p-4 outline-none",
                "text-sm text-popover-foreground shadow-xl",
                "animate-in fade-in",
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
              {children}
            </div>
          </Portal>
        )}
      </div>
    );
  },
);

export const Popover = forwardRef<HTMLDivElement, PopoverProps | PopoverHoverProps>(
  function Popover(props, ref) {
    if (props.openOn === "hover") {
      const { openOn: _o, children, position, ...rest } = props;
      return <HoverCard ref={ref} {...rest} content={children} side={position} />;
    }
    return <PopoverBase ref={ref} {...props} />;
  },
);

Popover.displayName = "Popover";
