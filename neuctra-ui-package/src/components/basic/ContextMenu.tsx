"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { cn } from "../../lib/cn";
import { toneText } from "../../lib/tone";
import { Portal } from "../../lib/Portal";
import { placeSubmenu } from "../../lib/submenu";
import { useEscapeLayer } from "../../lib/useEscapeLayer";
import { Kbd } from "./Kbd";
import { Divider } from "./Divider";

export interface ContextMenuItem {
  /** Renders a divider line instead of an interactive row. */
  separator?: boolean;
  /** Visible row label. */
  label?: React.ReactNode;
  /** Optional leading icon. */
  icon?: React.ReactNode;
  /** Optional trailing shortcut hint. */
  shortcut?: string;
  /** Styles the row as a destructive action. */
  danger?: boolean;
  /** Renders the row as non-interactive and skips it in keyboard navigation. */
  disabled?: boolean;
  /** Called when the row is activated; the menu then closes. */
  onClick?: () => void;
  /** Nested rows shown in a flyout beside the row (one level deep). */
  submenu?: ContextMenuItem[];
}

/** @deprecated Use <Dropdown openOn="contextmenu"> instead. Kept for 1.x, removed in 2.0. */
export interface ContextMenuProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Area that opens the menu on right-click, long-press or the keyboard context-menu key. */
  children: React.ReactNode;
  /** Menu rows; use `{ separator: true }` for a divider. */
  items: ContextMenuItem[];
  /** Accessible name for the menu. */
  ariaLabel?: string;
  /** Row density. */
  size?: "sm" | "md";
  /** Lets the browser's native context menu show instead. */
  disabled?: boolean;
  /** Fired whenever the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Styles the floating menu panel (and submenu panels). */
  menuClassName?: string;
  /** Inline styles for the floating menu panel, merged with its computed position. */
  menuStyle?: React.CSSProperties;
  /** Applied to every menu row. */
  itemClassName?: string;
  /** Applied to every separator line. */
  separatorClassName?: string;
  /** Styles submenu flyout panels only. */
  submenuClassName?: string;
}

const sizeConfig = {
  sm: { panel: "min-w-40", item: "gap-2 px-2 py-1 text-xs", icon: "[&_svg]:h-3.5 [&_svg]:w-3.5" },
  md: { panel: "min-w-48", item: "gap-2 px-2 py-1.5 text-sm", icon: "[&_svg]:h-4 [&_svg]:w-4" },
} as const;

const VIEWPORT_MARGIN = 8;
// How long a touch must stay (nearly) still to open the menu.
const LONG_PRESS_MS = 500;
const LONG_PRESS_SLOP = 10;

const actionable = (list: ContextMenuItem[]) =>
  list
    .map((item, index) => (!item.separator && !item.disabled ? index : -1))
    .filter((index) => index >= 0);

const stepIn = (list: ContextMenuItem[], from: number, delta: number) => {
  const indexes = actionable(list);
  if (!indexes.length) return -1;
  const position = indexes.indexOf(from);
  if (position === -1) return indexes[delta > 0 ? 0 : indexes.length - 1];
  return indexes[(position + delta + indexes.length) % indexes.length];
};

/**
 * Pointer-positioned menu opened with the browser's context-menu gesture.
 * @deprecated Use <Dropdown openOn="contextmenu"> instead. Kept for 1.x, removed in 2.0.
 */
export const ContextMenu = forwardRef<HTMLDivElement, ContextMenuProps>(
  function ContextMenu(
    {
      children,
      items,
      ariaLabel = "Context menu",
      size = "md",
      disabled = false,
      onOpenChange,
      menuClassName,
      menuStyle,
      itemClassName,
      separatorClassName,
      submenuClassName,
      className,
      style,
      onContextMenu,
      onPointerDown,
      ...rest
    },
    ref,
  ) {
    const [open, setOpenState] = useState(false);
    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const [position, setPosition] = useState<{ top: number; left: number } | null>(
      null,
    );
    const [activeIndex, setActiveIndex] = useState(-1);
    const [subOpen, setSubOpen] = useState<number | null>(null);
    const [subActive, setSubActive] = useState(-1);
    const [subPlacement, setSubPlacement] = useState({ left: 0, top: 0 });

    const menuRef = useRef<HTMLDivElement | null>(null);
    const submenuRef = useRef<HTMLDivElement | null>(null);
    const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const subItemRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const returnFocusRef = useRef<HTMLElement | null>(null);
    const reduceMotion = useReducedMotion();
    const config = sizeConfig[size] ?? sizeConfig.md;

    const onOpenChangeRef = useRef(onOpenChange);
    onOpenChangeRef.current = onOpenChange;

    const close = useCallback((restoreFocus = true) => {
      setOpenState(false);
      setSubOpen(null);
      setSubActive(-1);
      onOpenChangeRef.current?.(false);
      if (restoreFocus) {
        const target = returnFocusRef.current;
        // Only pull focus back if it is still inside the closing menu (or lost
        // to <body>); never steal it from wherever the user clicked.
        const activeEl = document.activeElement;
        if (
          target &&
          (!activeEl || activeEl === document.body || menuRef.current?.contains(activeEl))
        ) {
          target.focus?.();
        }
      }
    }, []);

    useEscapeLayer(open, close);

    useEffect(() => {
      if (!open) return;
      const onMouseDown = (event: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
          close(false);
        }
      };
      const onDismiss = () => close(false);
      document.addEventListener("mousedown", onMouseDown);
      window.addEventListener("resize", onDismiss);
      window.addEventListener("scroll", onDismiss, true);
      window.addEventListener("blur", onDismiss);
      return () => {
        document.removeEventListener("mousedown", onMouseDown);
        window.removeEventListener("resize", onDismiss);
        window.removeEventListener("scroll", onDismiss, true);
        window.removeEventListener("blur", onDismiss);
      };
    }, [open, close]);

    // Clamp the panel inside the viewport once it has been measured.
    useLayoutEffect(() => {
      if (!open || !menuRef.current) {
        setPosition(null);
        return;
      }
      // offset* ignore the entry animation's scale.
      const { offsetWidth: width, offsetHeight: height } = menuRef.current;
      setPosition({
        top: Math.max(
          VIEWPORT_MARGIN,
          Math.min(coords.y, window.innerHeight - height - VIEWPORT_MARGIN),
        ),
        left: Math.max(
          VIEWPORT_MARGIN,
          Math.min(coords.x, window.innerWidth - width - VIEWPORT_MARGIN),
        ),
      });
    }, [open, coords]);

    // Keep the submenu on screen.
    useLayoutEffect(() => {
      if (subOpen === null) return;
      const sub = submenuRef.current;
      const row = itemRefs.current[subOpen];
      if (sub && row) setSubPlacement(placeSubmenu(row, sub));
    }, [subOpen]);

    // Move DOM focus with the active row (roving focus).
    useEffect(() => {
      if (!open || !position) return;
      if (subOpen !== null && subActive >= 0) {
        subItemRefs.current[subActive]?.focus();
      } else if (activeIndex >= 0) {
        itemRefs.current[activeIndex]?.focus();
      } else {
        menuRef.current?.focus();
      }
    }, [open, position, activeIndex, subOpen, subActive]);

    const openAt = (x: number, y: number, active = -1) => {
      if (!open) {
        returnFocusRef.current = document.activeElement as HTMLElement | null;
        onOpenChangeRef.current?.(true);
      }
      setCoords({ x, y });
      setPosition(null);
      setActiveIndex(active);
      setSubOpen(null);
      setSubActive(-1);
      setOpenState(true);
    };

    // Safari on iOS sends no `contextmenu` for a long press.
    const press = useRef<AbortController | null>(null);
    useEffect(() => () => press.current?.abort(), []);

    const startLongPress = (event: React.PointerEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      if (
        disabled ||
        event.defaultPrevented ||
        event.pointerType === "mouse" ||
        !event.isPrimary ||
        // Text fields keep their own long press, and an inner ContextMenu wins.
        target.closest("input,textarea,select,[contenteditable]") ||
        target.closest("[data-context-menu]") !== event.currentTarget
      ) {
        return;
      }
      const { clientX: x, clientY: y } = event;
      const controller = new AbortController();
      const { signal } = controller;
      press.current?.abort();
      press.current = controller;

      let opened = false;
      const timer = setTimeout(() => {
        opened = true;
        openAt(x, y);
      }, LONG_PRESS_MS);
      signal.addEventListener("abort", () => clearTimeout(timer));

      const release = () => !opened && controller.abort();
      window.addEventListener("pointerup", release, { signal });
      window.addEventListener("pointercancel", release, { signal });
      window.addEventListener(
        "pointermove",
        (move) => {
          if (Math.hypot(move.clientX - x, move.clientY - y) > LONG_PRESS_SLOP) release();
        },
        { signal },
      );
      // Lifting the finger must not click what is under it, by now a menu row.
      const swallow = (end: Event) => {
        if (!opened) return;
        if (end.cancelable) end.preventDefault();
        end.stopPropagation();
      };
      window.addEventListener("touchend", swallow, { signal, capture: true, passive: false });
      window.addEventListener("click", swallow, { signal, capture: true });
      // The next touch is a new one.
      window.addEventListener("pointerdown", () => controller.abort(), { signal, capture: true });
    };

    const activate = (item: ContextMenuItem) => {
      if (item.separator || item.disabled) return;
      item.onClick?.();
      close();
    };

    const subItems = subOpen !== null ? items[subOpen]?.submenu ?? [] : [];
    const inSubmenu = subOpen !== null && subActive >= 0;

    const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const list = inSubmenu ? subItems : items;
      const current = inSubmenu ? subActive : activeIndex;
      const setCurrent = inSubmenu ? setSubActive : setActiveIndex;

      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          setCurrent(stepIn(list, current, 1));
          break;
        case "ArrowUp":
          event.preventDefault();
          setCurrent(stepIn(list, current, -1));
          break;
        case "Home":
          event.preventDefault();
          setCurrent(actionable(list)[0] ?? -1);
          break;
        case "End": {
          event.preventDefault();
          const indexes = actionable(list);
          setCurrent(indexes[indexes.length - 1] ?? -1);
          break;
        }
        case "ArrowRight":
          if (!inSubmenu && items[activeIndex]?.submenu?.length) {
            event.preventDefault();
            setSubOpen(activeIndex);
            setSubActive(actionable(items[activeIndex].submenu ?? [])[0] ?? -1);
          }
          break;
        case "ArrowLeft":
          if (subOpen !== null) {
            event.preventDefault();
            setSubOpen(null);
            setSubActive(-1);
          }
          break;
        case "Escape":
          if (subOpen !== null) {
            // Close just the flyout; stop the document listener closing the menu.
            event.preventDefault();
            event.stopPropagation();
            setSubOpen(null);
            setSubActive(-1);
          }
          break;
        case "Tab":
          event.preventDefault();
          close();
          break;
        case "Enter":
        case " ": {
          event.preventDefault();
          const item = list[current];
          if (!item) return;
          if (!inSubmenu && item.submenu?.length) {
            setSubOpen(current);
            setSubActive(actionable(item.submenu)[0] ?? -1);
          } else {
            activate(item);
          }
          break;
        }
        default:
          break;
      }
    };

    const renderButton = (
      item: ContextMenuItem,
      index: number,
      isSub: boolean,
    ) => {
      const hasSubmenu = !isSub && Boolean(item.submenu?.length);
      const highlighted = isSub
        ? subActive === index
        : activeIndex === index || subOpen === index;

      return (
        <button
          ref={(element) => {
            if (isSub) subItemRefs.current[index] = element;
            else itemRefs.current[index] = element;
          }}
          type="button"
          role="menuitem"
          tabIndex={-1}
          disabled={item.disabled}
          aria-disabled={item.disabled || undefined}
          aria-haspopup={hasSubmenu ? "menu" : undefined}
          aria-expanded={hasSubmenu ? subOpen === index : undefined}
          onMouseEnter={() => {
            if (item.disabled) return;
            if (isSub) {
              setSubActive(index);
            } else {
              setActiveIndex(index);
              setSubActive(-1);
              setSubOpen(hasSubmenu ? index : null);
            }
          }}
          onClick={() => {
            if (hasSubmenu) {
              setSubOpen(index);
              setSubActive(actionable(item.submenu ?? [])[0] ?? -1);
            } else {
              activate(item);
            }
          }}
          className={cn(
            "flex w-full items-center rounded-md text-left text-popover-foreground outline-none transition-colors",
            config.item,
            "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            highlighted && (item.danger ? "bg-destructive/10" : "bg-accent text-accent-foreground"),
            item.danger && toneText.destructive,
            item.disabled && "cursor-not-allowed opacity-50",
            itemClassName,
          )}
        >
          {item.icon && (
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex shrink-0",
                !item.danger && "text-muted-foreground",
                config.icon,
              )}
            >
              {item.icon}
            </span>
          )}
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {item.shortcut && (
            <Kbd size="sm" className="ml-4 shrink-0">
              {item.shortcut}
            </Kbd>
          )}
          {hasSubmenu && (
            <ChevronRight
              aria-hidden="true"
              className="ml-2 h-4 w-4 shrink-0 text-muted-foreground"
            />
          )}
        </button>
      );
    };

    const renderSeparator = (index: number) => (
      <Divider
        key={`separator-${index}`}
        spacing="none"
        className={cn("-mx-1 my-1 w-auto", separatorClassName)}
      />
    );

    const panelBase = cn(
      "rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-xl outline-none",
      config.panel,
    );

    return (
      <div
        ref={ref}
        data-context-menu=""
        className={cn(
          "inline-block",
          // Our long press replaces text selection and the iOS link preview.
          !disabled &&
            "[-webkit-touch-callout:none] pointer-coarse:select-none pointer-coarse:[&_:is(input,textarea,[contenteditable])]:select-text",
          className,
        )}
        style={style}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          startLongPress(event);
        }}
        onContextMenu={(event) => {
          onContextMenu?.(event);
          if (event.defaultPrevented || disabled) return;
          event.preventDefault();
          // Android sends this for a long press as well.
          press.current?.abort();

          // The keyboard context-menu key / Shift+F10 fire this event with
          // (0, 0) coordinates: anchor to the focused element instead and
          // focus the first row so the menu is usable without a pointer.
          const fromKeyboard = event.clientX === 0 && event.clientY === 0;
          let x = event.clientX;
          let y = event.clientY;
          if (fromKeyboard) {
            const rect = (event.target as HTMLElement).getBoundingClientRect();
            x = rect.left;
            y = rect.bottom;
          }

          openAt(x, y, fromKeyboard ? actionable(items)[0] : undefined);
        }}
        {...rest}
      >
        {children}
        <AnimatePresence>
          {open && (
            <Portal key="context-menu">
              <motion.div
                ref={menuRef}
                role="menu"
                aria-label={ariaLabel}
                aria-orientation="vertical"
                tabIndex={-1}
                onKeyDown={handleMenuKeyDown}
                onContextMenu={(event) => event.preventDefault()}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: reduceMotion ? 0 : 0.12, ease: "easeOut" }}
                style={{
                  top: position?.top ?? coords.y,
                  left: position?.left ?? coords.x,
                  visibility: position ? "visible" : "hidden",
                  transformOrigin: "top left",
                  ...menuStyle,
                }}
                className={cn(
                  "fixed z-50 max-w-[calc(100vw-1rem)]",
                  panelBase,
                  menuClassName,
                )}
              >
                {items.map((item, index) => {
                  if (item.separator) return renderSeparator(index);
                  const hasSubmenu = Boolean(item.submenu?.length);
                  return (
                    <div key={`item-${index}`} className="relative">
                      {renderButton(item, index, false)}
                      {hasSubmenu && subOpen === index && (
                        <div
                          ref={submenuRef}
                          role="menu"
                          aria-label={
                            typeof item.label === "string" ? item.label : undefined
                          }
                          className={cn(
                            "absolute z-10 w-max max-w-[calc(100vw-1rem)]",
                            panelBase,
                            menuClassName,
                            submenuClassName,
                          )}
                          style={subPlacement}
                        >
                          {item.submenu?.map((child, childIndex) =>
                            child.separator ? (
                              renderSeparator(childIndex)
                            ) : (
                              <React.Fragment key={`sub-${childIndex}`}>
                                {renderButton(child, childIndex, true)}
                              </React.Fragment>
                            ),
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </motion.div>
            </Portal>
          )}
        </AnimatePresence>
      </div>
    );
  },
);

ContextMenu.displayName = "ContextMenu";
