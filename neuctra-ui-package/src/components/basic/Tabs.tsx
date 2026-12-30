"use client";
import React, {
  ReactNode,
  CSSProperties,
  createContext,
  useContext,
  useState,
  useEffect,
  useId,
  useLayoutEffect,
  useCallback,
  useRef,
} from "react";
import { cn } from "../../lib/cn";
import { Portal } from "../../lib/Portal";
import { toneText } from "../../lib/tone";
import { useAnchoredPanel } from "../../lib/useAnchoredPanel";
import { useEscapeLayer } from "../../lib/useEscapeLayer";
import { usePanelTab } from "../../lib/usePanelTab";

/* ------------------------------------------------------------------ */
/*  Responsive hook                                                     */
/* ------------------------------------------------------------------ */

function useBreakpoint(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [breakpoint]);
  return isMobile;
}

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */

type Position = "top" | "bottom" | "left" | "right";
type Variant = "solid" | "outline" | "underline" | "pill";

/**
 * mobileVariant — how <TabList> behaves on small screens:
 *  "drawer"   → collapses into an animated dropdown (hamburger-style)
 *  "scroll"   → horizontal scrollable strip with snap (default)
 *  "stack"    → forced full-width vertical column
 *  "collapse" → left/right positions collapse to top row
 */
type MobileVariant = "drawer" | "scroll" | "stack" | "collapse";

/** What each mounted tab tells its Tabs about itself. */
interface TabEntry {
  node: HTMLElement;
  index?: number;
  disabled: boolean;
}

interface TabsContextValue {
  baseId: string;
  active: number;
  setActive: (i: number) => void;
  variant: Variant;
  position: Position;
  radius: number;
  fullWidth: boolean;
  /** Mounted tabs in page order. */
  tabs: TabEntry[];
  register: (tab: TabEntry) => () => void;
  /** Index of the panel on the page, so a tab never points to a missing one. */
  shownPanel: number | null;
  setShownPanel: (i: number | null) => void;
  isMobile: boolean;
  mobileVariant: MobileVariant;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

/** Position of a tab among the children of its list: right in server HTML, before the tabs have registered. */
const AutoIndexContext = createContext(0);

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function useTabsContext() {
  const ctx = useContext(TabsContext);
  if (!ctx)
    throw new Error("<Tab>, <TabList>, <TabPanel> must be inside <Tabs>");
  return ctx;
}

/* ------------------------------------------------------------------ */
/*  <Tabs> — root provider                                              */
/* ------------------------------------------------------------------ */

export interface TabsProps {
  /** `TabList` + `TabPanels` composition. */
  children: ReactNode;
  /** Initial active tab index (uncontrolled — Tabs owns the active-tab state internally). */
  defaultActive?: number;
  /** Where the tab list sits relative to the panels; collapses to `"top"` on mobile for `"left"`/`"right"`. */
  position?: Position;
  /** Visual style applied to each `Tab`. */
  variant?: Variant;
  /** Stretches tabs to fill the available width. */
  fullWidth?: boolean;
  /** Border radius (px) of the root container. */
  radius?: number;
  /** Duration (ms) of the panel fade-in / drawer-open animations. */
  transitionDuration?: number;
  /** Adds an outer border around the whole root container. */
  bordered?: boolean;

  // Responsive
  /** Max-width (px) below which mobile behavior (`mobileVariant`) kicks in. */
  mobileBreakpoint?: number;
  /** How `TabList` behaves on small screens — see `MobileVariant`. */
  mobileVariant?: MobileVariant;

  // Colors
  /** @deprecated Has no effect. Style `Tab` with `className`, or change the theme tokens. */
  primaryColor?: string;
  /** @deprecated Has no effect. Style `Tab` with `className`, or change the theme tokens. */
  activeColor?: string;
  /** @deprecated Has no effect. Style `Tab` with `className`, or change the theme tokens. */
  textColor?: string;
  /** @deprecated Has no effect. Style `Tab` with `className`, or change the theme tokens. */
  hoverColor?: string;
  /** @deprecated Has no effect. Style `Tab` with `className`, or change the theme tokens. */
  borderColor?: string;
  /** @deprecated Has no effect. Style `Tab` with `className`, or change the theme tokens. */
  disabledColor?: string;
  /** Root container background color; falls back to `var(--background)`. */
  backgroundColor?: string;

  /** Fired with the new index whenever the active tab changes. */
  onTabChange?: (index: number) => void;
  /** @deprecated Has no effect: tabs are counted automatically. */
  tabCount?: number;
  /** Inline styles for the root container. */
  style?: CSSProperties;
  /** Styles the root container. */
  className?: string;
}

const TabsRoot: React.FC<TabsProps> = ({
  children,
  defaultActive = 0,
  position = "top",
  variant = "solid",
  fullWidth = false,
  radius = 8,
  transitionDuration = 200,
  bordered = false,

  mobileBreakpoint = 768,
  mobileVariant = "scroll",

  backgroundColor,

  onTabChange,
  style,
  className,
}) => {
  const [active, setActive] = useState(defaultActive);
  const [tabs, setTabs] = useState<TabEntry[]>([]);
  const [shownPanel, setShownPanel] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const baseId = useId();
  const isMobile = useBreakpoint(mobileBreakpoint);

  const register = useCallback((tab: TabEntry) => {
    setTabs((current) =>
      [...current, tab].sort((a, b) =>
        a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      ),
    );
    return () => setTabs((current) => current.filter((t) => t !== tab));
  }, []);

  useEffect(() => {
    if (!isMobile) setDrawerOpen(false);
  }, [isMobile]);

  const handleSetActive = (i: number) => {
    setActive(i);
    onTabChange?.(i);
    if (isMobile && mobileVariant === "drawer") setDrawerOpen(false);
  };

  const effectivePosition: Position =
    isMobile && (position === "left" || position === "right")
      ? "top"
      : position;

  const isVertical =
    effectivePosition === "left" || effectivePosition === "right";

  return (
    <TabsContext.Provider
      value={{
        baseId,
        active,
        setActive: handleSetActive,
        variant,
        position: effectivePosition,
        radius,
        fullWidth,
        tabs,
        register,
        shownPanel,
        setShownPanel,
        isMobile,
        mobileVariant,
        drawerOpen,
        setDrawerOpen,
      }}
    >
      <div
        className={cn(
          "modern-tabs",
          "text-foreground",
          isVertical ? "flex flex-row" : "flex flex-col",
          effectivePosition === "right" && "flex-row-reverse",
          effectivePosition === "bottom" && "flex-col-reverse",
          bordered && "border border-border",
          className,
        )}
        style={{
          "--tabs-duration": `${transitionDuration}ms`,
          // This was `background: "bg-background"` — a Tailwind class name in a
          // CSS property, which the browser silently drops, so the root had no
          // background at all. The `backgroundColor` prop belongs here.
          background: backgroundColor ?? "var(--background)",
          borderRadius: radius,
          overflow: "hidden",
          ...style,
        } as CSSProperties}
      >
        <style>{`
          @keyframes tab-fade-in {
            from { opacity: 0; transform: translateY(4px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          @keyframes tab-drawer-open {
            from { opacity: 0; transform: translateY(-6px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          .tab-panel-active {
            animation: tab-fade-in var(--tabs-duration, 200ms) ease;
          }
          .tab-drawer-menu {
            animation: tab-drawer-open var(--tabs-duration, 200ms) ease;
          }
          .tab-scroll-strip {
            overflow-x: auto;
            scrollbar-width: none;
            -ms-overflow-style: none;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
          }
          .tab-scroll-strip::-webkit-scrollbar { display: none; }
          .tab-scroll-strip [data-tab-button] {
            scroll-snap-align: start;
            flex-shrink: 0;
          }
        `}</style>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

/** Gives every tab among `children` its position, and reports each one to `onTab`. */
const numberTabs = (
  children: ReactNode,
  onTab?: (index: number, props: TabProps) => void,
  counter = { next: 0 },
): ReactNode =>
  React.Children.map(children, (child) => {
    if (!React.isValidElement<TabProps>(child)) return child;
    // Look inside plain wrappers. The type of a tab itself can't be read when
    // the page is a Server Component.
    if (typeof child.type === "string" || child.type === React.Fragment) {
      return child.props.children
        ? React.cloneElement(child, undefined, numberTabs(child.props.children, onTab, counter))
        : child;
    }
    const index = counter.next++;
    onTab?.(child.props.index ?? index, child.props);
    return (
      <AutoIndexContext.Provider value={index}>{child}</AutoIndexContext.Provider>
    );
  });

/* ------------------------------------------------------------------ */
/*  <TabList>                                                           */
/* ------------------------------------------------------------------ */

export interface TabListProps {
  /** `Tab` elements (or the drawer menu's tabs on mobile). */
  children: ReactNode;
  /** Spacing (px) between tabs. */
  gap?: number;
  /** Label shown in drawer trigger when no tab is active (fallback) */
  drawerLabel?: ReactNode;
  /** Icon at the end of the drawer trigger, instead of the chevron. */
  drawerIcon?: ReactNode;
  /** Inline styles for the tab list container. */
  style?: CSSProperties;
  /** Styles the tab list container. */
  className?: string;
  /** The drawer trigger `<button>` (mobileVariant="drawer" only). */
  triggerClassName?: string;
  /** The dropdown menu panel (mobileVariant="drawer" only). */
  menuClassName?: string;
}

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{
      transform: open ? "rotate(180deg)" : "rotate(0deg)",
      transition: "transform 200ms ease",
      display: "flex",
      flexShrink: 0,
    }}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export const TabList: React.FC<TabListProps> = ({
  children,
  gap = 8,
  drawerLabel = "Select tab",
  drawerIcon,
  style,
  className,
  triggerClassName,
  menuClassName,
}) => {
  const {
    baseId,
    position,
    isMobile,
    mobileVariant,
    drawerOpen,
    setDrawerOpen,
    radius,
    active,
  } = useTabsContext();

  const isVertical = position === "left" || position === "right";

  let activeLabel = drawerLabel;
  const tabs = numberTabs(children, (index, tab) => {
    if (index === active) activeLabel = tab.children ?? drawerLabel;
  });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuOpen = drawerOpen && isMobile && mobileVariant === "drawer";
  const coords = useAnchoredPanel(menuOpen, triggerRef, menuRef, { gap: 4 });
  usePanelTab(menuOpen, triggerRef, menuRef);
  useEscapeLayer(menuOpen, () => setDrawerOpen(false));

  useEffect(() => {
    if (!menuOpen) return;
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!trigger?.contains(target) && !menu?.contains(target)) setDrawerOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      // The focused tab goes away with the menu.
      if (!document.activeElement || document.activeElement === document.body) {
        trigger?.focus({ preventScroll: true });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  /* ---- MOBILE: Drawer ---- */
  if (isMobile && mobileVariant === "drawer") {
    return (
      <div
        className={cn(
          "relative w-full bg-background text-foreground",
          className,
        )}
        style={{ padding: 8, ...style }}
      >
        {/* Trigger */}
        <button
          ref={triggerRef}
          type="button"
          id={`${baseId}-trigger`}
          aria-expanded={drawerOpen}
          aria-controls={drawerOpen ? `${baseId}-menu` : undefined}
          onClick={() => setDrawerOpen(!drawerOpen)}
          className={cn(
            "flex items-center justify-between w-full font-medium border border-border bg-background text-foreground hover:bg-accent transition-colors",
            triggerClassName,
          )}
          style={{
            padding: "10px 16px",
            borderRadius: radius,
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          <span>{activeLabel}</span>
          {drawerIcon ?? <ChevronIcon open={drawerOpen} />}
        </button>

        {/* Dropdown: portaled, as the rounded root clips what sticks out. */}
        {drawerOpen && (
          <Portal>
            <div
              ref={menuRef}
              id={`${baseId}-menu`}
              role="tablist"
              aria-labelledby={`${baseId}-trigger`}
              aria-orientation="vertical"
              className={cn(
                "tab-drawer-menu fixed z-50 flex flex-col overflow-y-auto bg-background text-foreground border border-border",
                menuClassName,
              )}
              style={{
                top: coords?.top ?? 0,
                left: coords?.left ?? 0,
                width: coords?.anchorWidth,
                maxHeight: coords?.maxHeight,
                borderRadius: radius,
                boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                gap: 4,
                padding: 6,
              }}
            >
              {tabs}
            </div>
          </Portal>
        )}
      </div>
    );
  }

  /* ---- MOBILE: Horizontal scroll strip ---- */
  if (isMobile && mobileVariant === "scroll") {
    return (
      <div
        role="tablist"
        className={cn(
          "tab-scroll-strip flex flex-row w-full bg-background text-foreground",
          className,
        )}
        style={{ gap, padding: 8, ...style }}
      >
        {tabs}
      </div>
    );
  }

  /* ---- MOBILE: Stacked vertical ---- */
  if (isMobile && mobileVariant === "stack") {
    return (
      <div
        role="tablist"
        aria-orientation="vertical"
        className={cn(
          "flex flex-col w-full bg-background text-foreground",
          className,
        )}
        style={{ gap, padding: 8, ...style }}
      >
        {tabs}
      </div>
    );
  }

  /* ---- MOBILE: Collapse (fix) ---- */
  if (isMobile && mobileVariant === "collapse") {
    return (
      <div
        role="tablist"
        className={cn(
          "flex flex-row flex-wrap w-full bg-background text-foreground",
          className,
        )}
        style={{
          gap,
          padding: 8,
          ...style,
        }}
      >
        {tabs}
      </div>
    );
  }

  /* ---- Default: desktop / collapse ---- */
  return (
    <div
      role="tablist"
      aria-orientation={isVertical ? "vertical" : undefined}
      className={cn(
        "flex text-foreground",
        isVertical ? "min-w-40 flex-col" : "w-full flex-row overflow-x-auto",
        className,
      )}
      style={{ gap, padding: 8, ...style }}
    >
      {tabs}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  <Tab>                                                               */
/* ------------------------------------------------------------------ */

export interface TabProps {
  /** Tab label content. */
  children: ReactNode;
  /** Explicit tab index; omit to use its position in the list. */
  index?: number;
  /** Optional leading icon. */
  icon?: ReactNode;
  /** Disables interaction; a disabled tab never calls `setActive`. */
  disabled?: boolean;
  /** Accessible label for the tab button. */
  ariaLabel?: string;
  /** Inline styles for the tab button. */
  style?: CSSProperties;
  /** Styles the tab button. */
  className?: string;
  /** Inline styles added while this tab is active. */
  activeStyle?: CSSProperties;
  /** Inline styles added while this tab is not active. */
  inactiveStyle?: CSSProperties;
  /** Wraps the `icon` node. */
  iconClassName?: string;
}

export const Tab: React.FC<TabProps> = ({
  children,
  index,
  icon,
  disabled = false,
  ariaLabel,
  style,
  className,
  activeStyle,
  inactiveStyle,
  iconClassName,
}) => {
  const {
    baseId,
    active,
    setActive,
    variant,
    position,
    fullWidth,
    tabs,
    register,
    shownPanel,
    isMobile,
    mobileVariant,
  } = useTabsContext();
  const autoIndex = useContext(AutoIndexContext);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useIsomorphicLayoutEffect(
    () => register({ node: buttonRef.current!, index, disabled }),
    [register, index, disabled],
  );

  const place = tabs.findIndex((tab) => tab.node === buttonRef.current);
  const ownIndex = index ?? (place < 0 ? autoIndex : place);
  const isActive = ownIndex === active;

  // The mobile drawer is a menu that closes on select: arrows only move focus.
  const inDrawer = isMobile && mobileVariant === "drawer";

  // Tab stops at the active tab, or at the first usable one when there is none.
  const enabled = tabs.filter((tab) => !tab.disabled);
  const isTabStop =
    isActive ||
    (enabled[0]?.node === buttonRef.current &&
      Boolean(buttonRef.current) &&
      !enabled.some((tab) => (tab.index ?? tabs.indexOf(tab)) === active));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    e.preventDefault();
    const tabs = Array.from(
      e.currentTarget
        .closest("[role=tablist]")
        ?.querySelectorAll<HTMLButtonElement>("[data-tab-button]:not(:disabled)") ?? [],
    );
    const next =
      tabs[(tabs.indexOf(e.currentTarget) + step + tabs.length) % tabs.length];
    next?.focus();
    if (!inDrawer) next?.click();
  };

  const forceFullWidth =
    isMobile &&
    (mobileVariant === "stack" ||
      mobileVariant === "drawer" ||
      mobileVariant === "collapse");

  // -----------------------------
  // VARIANT CLASSES (TAILWIND ONLY)
  // -----------------------------

  const baseVariant =
    variant === "outline"
      ? "border border-border bg-transparent"
      : variant === "underline"
        ? "border-b-2 border-transparent rounded-none"
        : variant === "pill"
          ? "rounded-full"
          : "border-none";

  const activeVariant =
    variant === "solid" || variant === "pill"
      ? "bg-primary text-primary-foreground"
      : variant === "outline"
        ? `border-primary bg-primary/5 ${toneText.primary}`
        : variant === "underline"
          ? `border-primary ${toneText.primary}`
          : "";

  const hoverVariant =
    variant === "underline"
      ? !isActive && "hover:text-foreground"
      : (!isActive || variant !== "outline") && "hover:bg-accent hover:text-foreground";

  return (
    <button
      ref={buttonRef}
      type="button"
      data-tab-button
      role="tab"
      id={`${baseId}-tab-${ownIndex}`}
      aria-controls={isActive && shownPanel === ownIndex ? `${baseId}-panel-${ownIndex}` : undefined}
      tabIndex={isTabStop || inDrawer ? 0 : -1}
      aria-selected={isActive}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && setActive(ownIndex)}
      onKeyDown={handleKeyDown}
      className={cn(
        "flex items-center rounded-lg justify-center gap-2 font-medium select-none transition-all",
        "text-muted-foreground text-sm whitespace-nowrap",
        !disabled && "cursor-pointer",
        disabled && "opacity-60 cursor-not-allowed",
        forceFullWidth && "w-full",
        fullWidth && !forceFullWidth && (position === "top" || position === "bottom") && "flex-1",

        baseVariant,
        !disabled && hoverVariant,
        isActive && "text-foreground",
        isActive && activeVariant,

        className,
      )}
      style={{
        padding: "10px 16px", // kept minimal inline (safe, not theme-related)
        ...style,
        ...(isActive ? activeStyle : inactiveStyle),
      }}
    >
      {icon && <span className={cn("shrink-0", iconClassName)}>{icon}</span>}
      {children}
    </button>
  );
};

/* ------------------------------------------------------------------ */
/*  <TabPanels>                                                         */
/* ------------------------------------------------------------------ */

export interface TabPanelsProps {
  /** `TabPanel` elements, one per `Tab`. */
  children: ReactNode;
  /** Inline styles for the panels wrapper. */
  style?: CSSProperties;
  /** Styles the panels wrapper. */
  className?: string;
}

export const TabPanels: React.FC<TabPanelsProps> = ({
  children,
  style,
  className,
}) => {
  return (
    <div
      className={cn("flex-1 min-w-0 text-foreground", className)}
      style={{
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  <TabPanel>                                                          */
/* ------------------------------------------------------------------ */

export interface TabPanelProps {
  /** Panel content. */
  children: ReactNode;
  /** The tab index this panel is shown for. */
  index: number;
  /** Keep the panel mounted (hidden via CSS) instead of unmounting it while inactive. */
  keepMounted?: boolean;
  /** Inline styles for the panel wrapper. */
  style?: CSSProperties;
  /** Styles the panel wrapper. */
  className?: string;
}

export const TabPanel: React.FC<TabPanelProps> = ({
  children,
  index,
  keepMounted = false,
  style,
  className,
}) => {
  const { active, baseId, setShownPanel, isMobile, mobileVariant } = useTabsContext();
  const isActive = index === active;

  useIsomorphicLayoutEffect(() => {
    if (!isActive) return;
    setShownPanel(index);
    return () => setShownPanel(null);
  }, [isActive, index, setShownPanel]);

  if (!keepMounted && !isActive) return null;

  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${index}`}
      // The drawer's tabs are only on the page while it is open.
      aria-labelledby={
        isMobile && mobileVariant === "drawer" ? `${baseId}-trigger` : `${baseId}-tab-${index}`
      }
      hidden={!isActive}
      className={cn(
        isActive && "tab-panel-active",
        "text-foreground",
        className,
      )}
      style={{ display: isActive ? undefined : "none", ...style }}
    >
      {children}
    </div>
  );
};

/** Tabs with its parts: <Tabs.List>, <Tabs.Tab>, <Tabs.Panels>, <Tabs.Panel>. In a Next.js server component use the named exports instead (TabList, Tab, TabPanels, TabPanel): parts can't be read through a client reference there. */
export const Tabs = Object.assign(TabsRoot, { List: TabList, Tab: Tab, Panels: TabPanels, Panel: TabPanel });
