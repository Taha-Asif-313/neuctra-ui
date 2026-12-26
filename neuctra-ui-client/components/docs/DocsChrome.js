"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, FileText, Menu, Moon, Search, Sun, X } from "lucide-react";
import { CommandPalette, Kbd } from "@neuctra/ui";
import Logo from "@/components/Logo";
import { useTheme } from "@/contexts/ThemeContext";
import { isCurrent, sidebarSections } from "@/lib/docs-pages";

const TOP_LINKS = [
  { label: "Get started", href: "/docs/full-setup" },
  { label: "Components", href: "/docs/button" },
  { label: "Blocks", href: "/blocks" },
  { label: "Templates", href: "/templates" },
  { label: "Layouts", href: "/layouts" },
  { label: "MCP", href: "/docs/mcp" },
];

// Sections open on first visit; the section holding the current page always opens too.
const DEFAULT_OPEN = new Set(["Getting Started", "AI & Integrations"]);

/** Docs header, sidebar (drawer below lg) and the Ctrl/Cmd+K search. The gallery passes its own sections. */
export default function DocsChrome({ sections = sidebarSections, searchSections = sections, label = "Docs", noun = "documentation", allOpen = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toggled, setToggled] = useState({});
  const navRef = useRef(null);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);

  const closeMenu = () => setMenuOpen(false);

  // Drawer: Escape closes it, and the page behind it does not scroll.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => event.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const menuButton = menuButtonRef.current;
    const nav = navRef.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      // Back to the button that opened it, unless a link already moved focus away.
      if (!document.activeElement || document.activeElement === document.body || nav?.contains(document.activeElement)) {
        menuButton?.focus();
      }
    };
  }, [menuOpen]);

  // Keep the current page visible in a long sidebar.
  useEffect(() => {
    navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  const searchGroups = useMemo(
    () =>
      searchSections.map((section) => ({
        heading: section.title,
        items: section.links.map((link) => ({
          id: link.href,
          label: link.label,
          keywords: [section.title, link.href.split("/").pop()],
          icon: <FileText size={16} aria-hidden="true" />,
          onSelect: () => {
            setMenuOpen(false);
            router.push(link.href);
          },
        })),
      })),
    [router, searchSections],
  );

  const searchButton = (wide) => (
    <button
      type="button"
      onClick={() => setSearchOpen(true)}
      aria-label={`Search ${label.toLowerCase()}… Ctrl K`}
      className={`flex h-9 items-center gap-2 rounded-lg border border-border bg-card text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        wide ? "w-full px-3" : "w-9 justify-center sm:w-56 sm:justify-start sm:px-3"
      }`}
    >
      <Search size={15} aria-hidden="true" className="shrink-0" />
      <span className={wide ? "flex-1 text-left" : "hidden flex-1 truncate text-left sm:inline"}>Search {label.toLowerCase()}…</span>
      <Kbd size="sm" className={`text-secondary ${wide ? "" : "hidden sm:inline-flex"}`}>
        Ctrl K
      </Kbd>
    </button>
  );

  return (
    <>
      <a
        href="#docs-content"
        className="sr-only z-[60] rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-40 h-14 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="flex h-full items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            ref={menuButtonRef}
            onClick={() => setMenuOpen(true)}
            aria-label={`Open ${noun} menu`}
            aria-expanded={menuOpen}
            aria-controls="docs-sidebar"
            className="-ml-1 grid size-9 place-items-center rounded-lg text-secondary hover:bg-muted hover:text-foreground lg:hidden"
          >
            <Menu size={20} aria-hidden="true" />
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Logo className="h-3.5" />
            <span className="text-base font-bold tracking-tight text-foreground">
              Neuctra <span className="text-primary">UI</span>
            </span>
            <span className="rounded-md border border-border px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {label}
            </span>
          </Link>

          <nav aria-label="Main" className="ml-6 hidden items-center gap-1 xl:flex">
            {TOP_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-1.5 text-sm text-secondary transition-colors hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {searchButton(false)}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              className="grid size-9 place-items-center rounded-lg border border-border text-secondary transition-colors hover:border-primary hover:text-primary"
            >
              {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        id="docs-sidebar"
        aria-label={label}
        className={`fixed bottom-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-background transition-transform duration-300 lg:top-14 lg:z-30 lg:w-64 lg:translate-x-0 ${
          menuOpen ? "top-0 translate-x-0" : "top-0 -translate-x-full"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4 lg:hidden">
          <span className="text-sm font-semibold text-foreground">{label}</span>
          <button
            type="button"
            ref={closeButtonRef}
            onClick={closeMenu}
            aria-label={`Close ${noun} menu`}
            className="grid size-9 place-items-center rounded-lg text-secondary hover:bg-muted hover:text-foreground"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="shrink-0 p-3 lg:hidden">{searchButton(true)}</div>

        <nav ref={navRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-10 pt-3 lg:pt-5">
          {sections.map((section) => {
            const holdsCurrent = section.links.some((link) => isCurrent(pathname, link.href));
            const open = toggled[section.title] ?? (allOpen || holdsCurrent || DEFAULT_OPEN.has(section.title));
            const listId = `docs-nav-${section.title.replace(/\W+/g, "-").toLowerCase()}`;
            return (
              <div key={section.title} className="mb-1">
                <button
                  type="button"
                  onClick={() => setToggled((state) => ({ ...state, [section.title]: !open }))}
                  aria-expanded={open}
                  aria-controls={listId}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-[13px] font-semibold text-foreground hover:bg-muted"
                >
                  <ChevronRight
                    size={14}
                    aria-hidden="true"
                    className={`shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-90" : ""}`}
                  />
                  <span className="flex-1">{section.title}</span>
                  <span className="text-[11px] font-normal tabular-nums text-muted-foreground">{section.links.length}</span>
                </button>
                {open && (
                  <ul id={listId} className="mb-3 ml-[15px] mt-0.5 border-l border-border">
                    {section.links.map((link) => {
                      const current = isCurrent(pathname, link.href);
                      return (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            onClick={closeMenu}
                            aria-current={current ? "page" : undefined}
                            className={`-ml-px block border-l py-1.5 pl-4 pr-2 text-[13px] leading-5 transition-colors ${
                              current
                                ? "border-primary font-medium text-primary"
                                : "border-transparent text-muted-foreground hover:border-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {link.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      <CommandPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        hotkey="k"
        groups={searchGroups}
        placeholder={sections === sidebarSections ? "Search components, guides and tools…" : "Search blocks, templates and layouts…"}
        emptyMessage="Nothing matches that."
        ariaLabel={`Search ${noun}`}
      />
    </>
  );
}
