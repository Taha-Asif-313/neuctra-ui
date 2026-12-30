"use client";

import React, {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { useEscapeLayer } from "../../lib/useEscapeLayer";
import { useScrollLock } from "../../lib/useScrollLock";
import { useFocusTrap } from "../../lib/useFocusTrap";
import { useControllableState } from "../../lib/useControllableState";
import { PortalHost } from "../../lib/Portal";
import { IconButton } from "./IconButton";

const DESKTOP = "(min-width: 1024px)";
const subscribeDesktop = (onChange: () => void) => {
  const query = window.matchMedia(DESKTOP);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** True inside another AppShell, which then owns the page's main landmark. */
const InsideShell = createContext(false);

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Sidebar content, reused in the mobile navigation panel. */
  sidebar: React.ReactNode;
  /** Header content rendered next to the mobile menu button. */
  header?: React.ReactNode;
  /** Page content rendered inside the main landmark. */
  children: React.ReactNode;
  /** Optional content pinned below the main region. */
  footer?: React.ReactNode;
  /** Max-width utility class applied to the header, main, and footer wrappers. */
  maxWidth?: string;
  /** Keeps the header visible while the page scrolls. */
  stickyHeader?: boolean;
  /** Controlled open state of the mobile navigation panel. */
  mobileSidebarOpen?: boolean;
  /** Initial open state of the mobile navigation panel. */
  defaultMobileSidebarOpen?: boolean;
  /** Called whenever the mobile navigation open state changes. */
  onMobileSidebarOpenChange?: (open: boolean) => void;
  /** Id of the main region, used as a skip-link target. Defaults to `"main-content"`; a `contained` or nested shell has no id unless you set one, as the page's own main region uses it. */
  mainId?: string;
  /**
   * Fits the shell inside its parent instead of the viewport: the root fills
   * the parent's height, the main region scrolls internally, and the mobile
   * panel is positioned absolutely without locking page scroll. Use for
   * embedded previews, split views, or shells inside another layout. Its main
   * region is a plain `<div>`, since a page has only one `<main>`.
   */
  contained?: boolean;
  /** Heading and accessible name of the mobile navigation panel. */
  mobileNavLabel?: string;
  /** Accessible label of the mobile menu button. */
  menuButtonLabel?: string;
  /** Styles the desktop sidebar column (default width `w-64`; it shrinks along with a collapsed `Sidebar`). */
  sidebarClassName?: string;
  /** Styles the header bar. */
  headerClassName?: string;
  /** Styles the main landmark. */
  mainClassName?: string;
  /** Styles the footer bar. */
  footerClassName?: string;
  /** Styles the mobile menu button. */
  menuButtonClassName?: string;
  /** Styles the mobile navigation panel. */
  mobileSidebarClassName?: string;
}

/** Responsive application frame with a desktop sidebar and mobile drawer. */
export const AppShell = forwardRef<HTMLDivElement, AppShellProps>(
  function AppShell(
    {
      sidebar,
      header,
      children,
      footer,
      maxWidth = "max-w-7xl",
      stickyHeader = true,
      mobileSidebarOpen: controlledMobileOpen,
      defaultMobileSidebarOpen = false,
      onMobileSidebarOpenChange,
      mainId,
      contained = false,
      mobileNavLabel = "Navigation",
      menuButtonLabel = "Open navigation",
      sidebarClassName,
      headerClassName,
      mainClassName,
      footerClassName,
      menuButtonClassName,
      mobileSidebarClassName,
      className,
      style,
      ...rest
    },
    ref,
  ) {
    const navId = useId();
    const titleId = useId();
    const panelRef = useRef<HTMLDivElement | null>(null);
    const reduceMotion = useReducedMotion();
    const [mobileOpen, setMobileOpen] = useControllableState<boolean>({
      value: controlledMobileOpen,
      defaultValue: defaultMobileSidebarOpen,
      onChange: onMobileSidebarOpenChange,
    });

    // The panel is hidden from 1024px up, so it must not hold focus or scroll.
    const isDesktop = useSyncExternalStore(
      subscribeDesktop,
      () => window.matchMedia(DESKTOP).matches,
      () => false,
    );
    const panelOpen = mobileOpen && !isDesktop;

    // A contained shell never owns the page, so it must not freeze its scroll.
    useScrollLock(panelOpen && !contained);
    useFocusTrap(panelRef, panelOpen);
    useEscapeLayer(panelOpen, () => setMobileOpen(false));

    const setMobileOpenRef = useRef(setMobileOpen);
    setMobileOpenRef.current = setMobileOpen;

    useEffect(() => {
      if (mobileOpen && isDesktop) setMobileOpenRef.current(false);
    }, [mobileOpen, isDesktop]);

    // Client-side routing keeps the panel mounted, over the page just chosen.
    const closeOnLink = (event: React.MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link || (link.target && link.target !== "_self")) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      setMobileOpen(false);
    };

    const embedded = useContext(InsideShell) || contained;
    const Main = embedded ? "div" : "main";

    // Shared look for the menu and close buttons: muted ghost icon buttons.
    const iconButton =
      "rounded-lg text-muted-foreground hover:text-accent-foreground focus-visible:ring-offset-0";

    return (
      <div
        ref={ref}
        className={cn(
          "bg-background text-foreground",
          contained ? "relative h-full overflow-hidden" : "min-h-screen",
          className,
        )}
        style={style}
        {...rest}
      >
        <div className={cn("flex", contained && "h-full")}>
          <aside
            className={cn(
              "hidden w-64 shrink-0 overflow-y-auto border-r border-border bg-card lg:block",
              "has-[nav[data-collapsed]]:w-auto",
              contained ? "h-full" : "sticky top-0 h-screen",
              sidebarClassName,
            )}
          >
            {sidebar}
          </aside>

          <div
            className={cn(
              "flex min-w-0 flex-1 flex-col",
              contained ? "h-full overflow-y-auto" : "min-h-screen",
            )}
          >
            <header
              className={cn(
                "z-30 shrink-0 border-b border-border bg-background",
                stickyHeader && "sticky top-0",
                headerClassName,
              )}
            >
              <div
                className={cn(
                  "mx-auto flex w-full items-center gap-3 px-4 py-3",
                  maxWidth,
                )}
              >
                <IconButton
                  variant="ghost"
                  size="md"
                  icon={<Menu />}
                  onClick={() => setMobileOpen(true)}
                  aria-label={menuButtonLabel}
                  aria-haspopup="dialog"
                  aria-expanded={mobileOpen}
                  aria-controls={mobileOpen ? navId : undefined}
                  className={cn(iconButton, "size-9 lg:hidden", menuButtonClassName)}
                />
                {header}
              </div>
            </header>

            <Main
              id={mainId ?? (embedded ? undefined : "main-content")}
              tabIndex={-1}
              className={cn(
                "mx-auto w-full flex-1 px-4 py-6 outline-none",
                maxWidth,
                mainClassName,
              )}
            >
              <InsideShell.Provider value={true}>{children}</InsideShell.Provider>
            </Main>

            {footer && (
              <footer
                className={cn(
                  "shrink-0 border-t border-border bg-background",
                  footerClassName,
                )}
              >
                <div className={cn("mx-auto w-full px-4 py-4", maxWidth)}>
                  {footer}
                </div>
              </footer>
            )}
          </div>
        </div>

        <AnimatePresence>
          {panelOpen && (
            <div
              className={cn(
                "inset-0 z-50 lg:hidden",
                contained ? "absolute" : "fixed",
              )}
            >
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.15 }}
                onClick={() => setMobileOpen(false)}
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              />
              <motion.div
                ref={panelRef}
                id={navId}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                // Same markup for everyone: the server can't know the preference.
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{
                  duration: reduceMotion ? 0 : 0.22,
                  ease: [0.32, 0.72, 0, 1],
                }}
                className={cn(
                  "absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col",
                  "border-r border-border bg-background text-foreground shadow-2xl outline-none",
                  mobileSidebarClassName,
                )}
              >
                <PortalHost>
                  <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
                    <span
                      id={titleId}
                      className="text-sm font-semibold text-foreground"
                    >
                      {mobileNavLabel}
                    </span>
                    <IconButton
                      variant="ghost"
                      size="sm"
                      icon={<X />}
                      onClick={() => setMobileOpen(false)}
                      aria-label={`Close ${mobileNavLabel.toLowerCase()}`}
                      className={iconButton}
                    />
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto" onClick={closeOnLink}>
                    {sidebar}
                  </div>
                </PortalHost>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  },
);

AppShell.displayName = "AppShell";
