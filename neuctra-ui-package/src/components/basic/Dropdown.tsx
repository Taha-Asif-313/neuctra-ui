"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useId,
  forwardRef,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "../../lib/cn";
import { toneText } from "../../lib/tone";
import { Portal, useIsClient } from "../../lib/Portal";
import { useAnchoredPanel } from "../../lib/useAnchoredPanel";
import { useEscapeLayer } from "../../lib/useEscapeLayer";
import { getTabbable } from "../../lib/tabbable";
import { useTrigger } from "../../lib/useTrigger";
import { ContextMenu, type ContextMenuProps } from "./ContextMenu";

/* -------------------------------------------------------------------------- */
/* 🧩 Types                                                                  */
/* -------------------------------------------------------------------------- */

export interface DropdownItem {
  /** Item text or custom node. */
  label?: React.ReactNode;
  /** Optional leading icon. */
  icon?: React.ReactNode;

  /** Action fired when the item is selected. */
  onClick?: () => void;
  /** Renders the item as a link to this address; `onClick` still runs. */
  href?: string;

  /** Styles the item as a destructive action. */
  danger?: boolean;
  /** Disables the item and prevents clicks. */
  disabled?: boolean;

  /** Renders a divider line instead of a clickable item. */
  separator?: boolean;

  /** Styles this individual item. */
  className?: string;
  /** Inline styles for this individual item's button. */
  style?: React.CSSProperties;
}

export interface DropdownProps {
  /** Element that toggles the dropdown; do not call `e.stopPropagation()` in its own onClick — Dropdown already handles that on its wrapper, and doing so there prevents the menu from opening. */
  trigger: React.ReactNode;
  /** Menu entries; use `{ separator: true }` for a divider row. */
  items: DropdownItem[];

  /** Controlled open state; omit to let Dropdown manage it internally. */
  open?: boolean;
  /** Fired whenever the open state changes, controlled or not. */
  onOpenChange?: (open: boolean) => void;

  /** Anchors the menu's edge to the trigger's left or right side. */
  align?: "left" | "right";
  /** Menu width in pixels. */
  width?: number;

  /** Close the menu after an item is clicked. */
  closeOnClick?: boolean;

  /** Styles the wrapper around the trigger. */
  className?: string;
  /** Styles the floating menu panel. */
  menuClassName?: string;
  /** Applied to every menu item's button. */
  itemClassName?: string;

  /** Applied to the wrapper around the `trigger` node. */
  triggerClassName?: string;
  /** Applied to the inner `role="menu"` list container. */
  menuListClassName?: string;
  /** Applied to each separator row (`item.separator`). */
  separatorClassName?: string;
  /** Applied to an item's leading icon wrapper. */
  itemIconClassName?: string;
  /** Applied to an item's label text. */
  itemLabelClassName?: string;

  /** Inline styles for the wrapper around the trigger. */
  style?: React.CSSProperties;
  /** Inline styles for the floating menu panel. */
  menuStyle?: React.CSSProperties;
  /** What opens the menu: `"click"` (default) on the trigger; `"contextmenu"` on right-click anywhere inside `trigger`, at the pointer. */
  openOn?: "click";
}

/** `<Dropdown openOn="contextmenu">`: ContextMenu's props, with `trigger` as the right-click area (items may use `shortcut`/`submenu`). */
export type DropdownContextMenuProps = Omit<ContextMenuProps, "children"> & {
  openOn: "contextmenu";
  /** Area that opens the menu on right-click. */
  trigger: React.ReactNode;
};

/* -------------------------------------------------------------------------- */
/* 🔽 Dropdown                                                               */
/* -------------------------------------------------------------------------- */

const DropdownBase = forwardRef<HTMLDivElement, DropdownProps>(
  function Dropdown(
    {
      trigger,
      items,

      open: controlledOpen,
      onOpenChange,

      align = "right",
      width = 220,
      closeOnClick = true,

      className,
      menuClassName,
      itemClassName,

      triggerClassName,
      menuListClassName,
      separatorClassName,
      itemIconClassName,
      itemLabelClassName,

      style,
      menuStyle,
    },
    ref,
  ) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;

    const open = isControlled ? controlledOpen : internalOpen;

    const dropdownRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLDivElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    // The last press inside the menu, or in a panel opened from it (see Popover).
    const insidePress = useRef<Event | null>(null);
    const menuId = useId();

    // Kept in a ref so the listener below can stay subscribed without going
    // stale on onOpenChange, which consumers usually pass as an inline arrow.
    const setOpenRef = useRef((val: boolean) => {
      if (!isControlled) setInternalOpen(val);
      onOpenChange?.(val);
    });
    setOpenRef.current = (val: boolean) => {
      if (!isControlled) setInternalOpen(val);
      onOpenChange?.(val);
    };

    const setOpen = (val: boolean) => setOpenRef.current(val);

    /* ---------------------------------------------------------------------- */
    /* 🔒 Outside Click                                                       */
    /* ---------------------------------------------------------------------- */

    useEffect(() => {
      // Gate on `open`. Previously this was mounted for the component's whole
      // life with `[]` deps, so in controlled mode every mousedown anywhere on
      // the page called onOpenChange(false) — and the empty deps froze the
      // first render's handler.
      if (!open) return;

      const handleOutside = (e: MouseEvent) => {
        if (
          insidePress.current !== e &&
          !dropdownRef.current?.contains(e.target as Node)
        ) {
          setOpenRef.current(false);
        }
      };

      document.addEventListener("mousedown", handleOutside);

      return () => {
        document.removeEventListener("mousedown", handleOutside);
      };
    }, [open]);

    useEscapeLayer(open, () => setOpen(false));

    /* ---------------------------------------------------------------------- */
    /* ⌨️ Keyboard                                                            */
    /* ---------------------------------------------------------------------- */

    // Portal renders nothing until hydration is done.
    const shown = useIsClient() && open;

    // The menu is portaled to the end of <body>, so Tab can't reach it from the
    // trigger: focus moves in on open and goes back when the menu closes.
    const returnFocus = useRef<HTMLElement | null | undefined>(null);

    useEffect(() => {
      if (!shown) return;
      const focused = document.activeElement as HTMLElement | null;
      returnFocus.current = dropdownRef.current?.contains(focused)
        ? focused
        : dropdownRef.current && getTabbable(dropdownRef.current)[0];
      menuItems()[0]?.focus({ preventScroll: true });
      return () => {
        if (menuRef.current?.contains(document.activeElement)) {
          returnFocus.current?.focus({ preventScroll: true });
        }
      };
    }, [shown]);

    const menuItems = () =>
      Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>(
          '[role="menuitem"]:not(:disabled,[aria-disabled="true"])',
        ) ?? [],
      );

    const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Tab") {
        // Not prevented: the browser moves on from the trigger.
        returnFocus.current?.focus();
        setOpen(false);
        return;
      }
      // Keys used in the menu must not also reach whatever wraps the Dropdown.
      e.stopPropagation();
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      const focused = document.activeElement as HTMLElement;
      if (e.key === " " && focused.matches("a")) {
        // Space presses a menu item, but scrolls the page on a link.
        e.preventDefault();
        focused.click();
        return;
      }
      const list = menuItems();
      const current = list.indexOf(focused);
      const next = {
        ArrowDown: (current + 1) % list.length,
        ArrowUp: (current <= 0 ? list.length : current) - 1,
        Home: 0,
        End: list.length - 1,
      }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      list[next]?.focus();
    };

    /* ---------------------------------------------------------------------- */
    /* 📍 Smart Positioning                                                   */
    /* ---------------------------------------------------------------------- */

    const coords = useAnchoredPanel(open, dropdownRef, menuRef, {
      align: align === "right" ? "end" : "start",
    });
    const slide = coords?.side === "top" ? -8 : 8;

    const triggerProps = useTrigger(triggerRef, {
      popup: "menu",
      open,
      panelId: menuId,
      onToggle: () => setOpen(!open),
    });

    /* ---------------------------------------------------------------------- */
    /* 🔗 Merge Refs                                                          */
    /* ---------------------------------------------------------------------- */

    const setRefs = (node: HTMLDivElement | null) => {
      dropdownRef.current = node;

      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
    };

    // In a portal, not as a child here: a hover-lift card (`hover:-translate-y-*`
    // and similar) around the trigger would otherwise become the containing block
    // of the fixed menu and misplace it.
    const menu = (
      <AnimatePresence>
        {open && (
          <Portal key="menu">
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, y: slide, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: slide, scale: 0.96 }}
              transition={{
                duration: 0.16,
                ease: "easeOut",
              }}
              onMouseDownCapture={(e) => {
                insidePress.current = e.nativeEvent;
              }}
              onKeyDown={handleMenuKeyDown}
              className={cn(
                "fixed z-[9999] overflow-x-hidden overflow-y-auto rounded-2xl border border-border",
                "bg-background shadow-2xl backdrop-blur-xl",
                "min-w-[180px]",
                menuClassName,
              )}
              style={{
                width,
                top: coords?.top ?? 0,
                left: coords?.left ?? 0,
                maxHeight: coords?.maxHeight,
                ...menuStyle,
              }}
            >
              <div
                id={menuId}
                role="menu"
                className={cn("text-sm text-foreground", menuListClassName)}
              >
                {items.map((item, i) => {
                  if (item.separator) {
                    return (
                      <div
                        key={`separator-${i}`}
                        role="separator"
                        className={cn("my-1 h-px bg-border", separatorClassName)}
                      />
                    );
                  }

                  const itemProps = {
                    role: "menuitem",
                    tabIndex: -1,
                    onClick: () => {
                      if (item.disabled) return;

                      item.onClick?.();

                      if (closeOnClick) {
                        setOpen(false);
                      }
                    },
                    className: cn(
                      "flex w-full items-center gap-3 px-4 py-2.5 text-left",
                      "transition-all duration-150",
                      "hover:bg-accent",
                      // focus:outline-none with no replacement left keyboard
                      // users with no visible focus at all.
                      "focus:outline-none focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                      item.danger &&
                        `${toneText.destructive} hover:bg-destructive/10`,
                      item.disabled && "opacity-50",
                      itemClassName,
                      item.className,
                    ),
                    style: item.style,
                  };
                  const content = (
                    <>
                      {item.icon && (
                        <span className={cn("shrink-0 text-current", itemIconClassName)}>
                          {item.icon}
                        </span>
                      )}

                      <span className={cn("truncate", itemLabelClassName)}>{item.label}</span>
                    </>
                  );
                  // Prefer a stable identity over the array index so reordering
                  // or filtering `items` doesn't reuse the wrong DOM node (and its
                  // hover/disabled state). Equal labels are numbered.
                  const key =
                    typeof item.label === "string"
                      ? `${item.label}-${items.slice(0, i).filter((other) => other.label === item.label).length}`
                      : i;

                  return item.href !== undefined ? (
                    <a
                      key={key}
                      {...itemProps}
                      href={item.disabled ? undefined : item.href}
                      aria-disabled={item.disabled || undefined}
                    >
                      {content}
                    </a>
                  ) : (
                    <button key={key} {...itemProps} type="button" disabled={item.disabled}>
                      {content}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </Portal>
        )}
      </AnimatePresence>
    );

    return (
      <>
        <div
          ref={setRefs}
          className={cn("inline-flex", className)}
          style={style}
        >
          {/* -------------------------------------------------------------- */}
          {/* 🔘 Trigger                                                     */}
          {/* -------------------------------------------------------------- */}

          <div
            ref={triggerRef}
            className={cn("flex", triggerClassName)}
            {...triggerProps}
            onClick={(e) => {
              e.stopPropagation();
              triggerProps.onClick?.();
            }}
          >
            {trigger}
          </div>
        </div>

        {menu}
      </>
    );
  },
);

export const Dropdown = forwardRef<
  HTMLDivElement,
  DropdownProps | DropdownContextMenuProps
>(function Dropdown(props, ref) {
  if (props.openOn === "contextmenu") {
    const { openOn: _o, trigger, ...rest } = props;
    return (
      <ContextMenu ref={ref} {...rest}>
        {trigger}
      </ContextMenu>
    );
  }
  return <DropdownBase ref={ref} {...props} />;
});

Dropdown.displayName = "Dropdown";
