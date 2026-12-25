"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useId,
  forwardRef,
  useLayoutEffect,
} from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { ContextMenu, type ContextMenuProps } from "./ContextMenu";

/* -------------------------------------------------------------------------- */
/* 🧩 Types                                                                  */
/* -------------------------------------------------------------------------- */

export interface DropdownItem {
  /** Item text or custom node. */
  label?: React.ReactNode;
  /** Optional leading icon. */
  icon?: React.ReactNode;

  /** Action fired when the item is selected; use this for navigation too (items render as buttons). */
  onClick?: () => void;
  /** Accepted by the type, but the current renderer always uses a `<button>` — use `onClick` for navigation. */
  href?: string;

  /** Styles the item as a destructive action. */
  danger?: boolean;
  /** Disables the item and prevents clicks. */
  disabled?: boolean;

  /** Renders a divider line instead of a clickable item. */
  separator?: boolean;

  /** Styles this individual item's button. */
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
    const [coords, setCoords] = useState({ top: 0, left: 0 });

    const [position, setPosition] = useState<"top" | "bottom">("bottom");

    const isControlled = controlledOpen !== undefined;

    const open = isControlled ? controlledOpen : internalOpen;

    const dropdownRef = useRef<HTMLDivElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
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
        const target = e.target as Node;
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(target) &&
          !menuRef.current?.contains(target)
        ) {
          setOpenRef.current(false);
        }
      };

      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpenRef.current(false);
      };

      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("keydown", handleEscape);

      return () => {
        document.removeEventListener("mousedown", handleOutside);
        document.removeEventListener("keydown", handleEscape);
      };
    }, [open]);

    /* ---------------------------------------------------------------------- */
    /* 📍 Smart Positioning                                                   */
    /* ---------------------------------------------------------------------- */

    useLayoutEffect(() => {
      if (!open || !dropdownRef.current || !menuRef.current) return;

      const updatePosition = () => {
        const triggerRect = dropdownRef.current!.getBoundingClientRect();
        const menuHeight = menuRef.current!.offsetHeight;

        const spaceBottom = window.innerHeight - triggerRect.bottom;
        const spaceTop = triggerRect.top;

        const shouldOpenTop =
          spaceBottom < menuHeight + 10 && spaceTop > menuHeight;

        const top = shouldOpenTop
          ? triggerRect.top - menuHeight - 8
          : triggerRect.bottom + 8;

        let left =
          align === "right" ? triggerRect.right - width : triggerRect.left;

        // prevent overflow horizontally
        const maxLeft = window.innerWidth - width - 8;
        left = Math.max(8, Math.min(left, maxLeft));

        setPosition(shouldOpenTop ? "top" : "bottom");
        setCoords({ top, left });
      };

      updatePosition();

      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);

      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }, [open, align, width]);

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

    // Rendered via a portal to document.body (below), not as a child here:
    // `position: fixed` is only viewport-relative when no ancestor has a
    // transform/filter/perspective. A hover-lift card (`hover:-translate-y-*`
    // and similar) around the trigger would otherwise make that card the
    // menu's containing block instead of the viewport, misplacing it while
    // hovered — which looks like "the dropdown doesn't open."
    const menu = (
      <AnimatePresence>
        {open && (
            <motion.div
              ref={menuRef}
              initial={{
                opacity: 0,
                y: position === "bottom" ? 8 : -8,
                scale: 0.96,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: position === "bottom" ? 8 : -8,
                scale: 0.96,
              }}
              transition={{
                duration: 0.16,
                ease: "easeOut",
              }}
              onClick={(e) => e.stopPropagation()}
              className={clsx(
                "fixed z-[9999] overflow-hidden rounded-2xl border border-border",
                "bg-background shadow-2xl backdrop-blur-xl",
                "min-w-[180px]",
                menuClassName,
              )}
              style={{
                width,
                top: coords.top,
                left: coords.left,
                ...menuStyle,
              }}
            >
              <div
                id={menuId}
                role="menu"
                className={clsx("text-sm text-foreground", menuListClassName)}
              >
                {items.map((item, i) => {
                  if (item.separator) {
                    return (
                      <div
                        key={`separator-${i}`}
                        role="separator"
                        className={clsx("my-1 h-px bg-border", separatorClassName)}
                      />
                    );
                  }

                  return (
                    <button
                      // Prefer a stable identity over the array index so
                      // reordering or filtering `items` doesn't reuse the wrong
                      // DOM node (and its hover/disabled state).
                      key={typeof item.label === "string" ? item.label : i}
                      type="button"
                      role="menuitem"
                      disabled={item.disabled}
                      onClick={() => {
                        if (item.disabled) return;

                        item.onClick?.();

                        if (closeOnClick) {
                          setOpen(false);
                        }
                      }}
                      className={clsx(
                        "flex w-full items-center gap-3 px-4 py-2.5 text-left",
                        "transition-all duration-150",
                        "hover:bg-accent",
                        // focus:outline-none with no replacement left keyboard
                        // users with no visible focus at all.
                        "focus:outline-none focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                        item.danger &&
                          "text-destructive hover:bg-destructive/10",
                        item.disabled && "opacity-50",
                        itemClassName,
                        item.className,
                      )}
                      style={item.style}
                    >
                      {item.icon && (
                        <span className={clsx("shrink-0 text-current", itemIconClassName)}>
                          {item.icon}
                        </span>
                      )}

                      <span className={clsx("truncate", itemLabelClassName)}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
        )}
      </AnimatePresence>
    );

    return (
      <>
        <div
          ref={setRefs}
          className={clsx("inline-flex", className)}
          style={style}
        >
          {/* -------------------------------------------------------------- */}
          {/* 🔘 Trigger                                                     */}
          {/* -------------------------------------------------------------- */}

          <div
            className={clsx("flex", triggerClassName)}
            // A plain <div> is not focusable and has no Enter/Space activation,
            // so give it button semantics and the popup wiring screen readers
            // need. (A real <button> would nest illegally if `trigger` is one.)
            role="button"
            tabIndex={0}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                setOpen(!open);
              }
            }}
            onClick={(e) => {
              e.stopPropagation();
              setOpen(!open);
            }}
          >
            {trigger}
          </div>
        </div>

        {/* -------------------------------------------------------------- */}
        {/* 📦 Menu — portaled to <body>, see comment above `menu`          */}
        {/* -------------------------------------------------------------- */}
        {typeof document !== "undefined" && createPortal(menu, document.body)}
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
