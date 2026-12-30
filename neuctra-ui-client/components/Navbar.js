"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppWindow, ArrowRight, BookOpen, Bot, ChevronDown, CircleUser, Cloud, Component, Info, Mail, Menu, Moon, Newspaper, PanelsTopLeft, Plug, Smartphone, Sun, Terminal, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useTheme } from "@/contexts/ThemeContext";

// At most five top-level entries; everything else lives in a dropdown.
const NAV = [
  {
    label: "Docs",
    items: [
      { label: "Introduction", href: "/docs", icon: BookOpen, description: "Install and use every component" },
      { label: "AI Assistant", href: "/docs/ai-assistant", icon: Bot, description: "Build pages with your AI assistant" },
      { label: "MCP tools", href: "/docs/mcp", icon: Plug, description: "What your AI can do with Neuctra UI" },
      { label: "Connect the MCP", href: "/docs/mcp-http", icon: Cloud, description: "One address for Claude Code, Cursor and more" },
      { label: "CLI", href: "/docs/cli", icon: Terminal, description: "Set up the theme from the terminal" },
    ],
  },
  {
    label: "Browse",
    items: [
      { label: "Blocks", href: "/blocks", icon: Component, description: "Page sections with live previews and code" },
      { label: "Templates", href: "/templates", icon: PanelsTopLeft, description: "Complete websites, dashboards and mobile apps" },
    ],
  },
  {
    label: "Studio",
    items: [
      { label: "Website Studio", href: "/studio", icon: PanelsTopLeft, description: "Drag sections onto a page, then get the code" },
      { label: "Web App Studio", href: "/web-app-studio", icon: AppWindow, description: "Build the pages of a web app or dashboard" },
      { label: "Mobile App Studio", href: "/app-studio", icon: Smartphone, description: "Edit every screen of a mobile app" },
    ],
  },
  { label: "Pricing", href: "/pricing" },
  {
    label: "Company",
    items: [
      { label: "Blog", href: "/blog", icon: Newspaper, description: "Guides and release notes" },
      { label: "About", href: "/about", icon: Info, description: "Who builds Neuctra UI" },
      { label: "Contact", href: "/contact", icon: Mail, description: "Talk to us" },
    ],
  },
];

const active = (pathname, href) => (href === "/docs" ? pathname === "/docs" || pathname === "/docs/" : pathname === href || pathname.startsWith(`${href}/`));
const groupActive = (pathname, entry) => (entry.items ? entry.items.some((item) => active(pathname, item.href)) : active(pathname, entry.href));

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const topLinkBase = `h-9 items-center gap-1 rounded-md px-3 text-sm font-medium transition-colors hover:bg-foreground/5 hover:text-foreground aria-[current=page]:bg-foreground/5 ${focusRing}`;
const topLink = `inline-flex ${topLinkBase}`;

function Dropdown({ entry, pathname, open, setOpen }) {
  const ref = useRef(null);
  const closeTimer = useRef(null);
  const id = `nav-${entry.label.toLowerCase()}`;

  // Hover opens on pointer devices; the button still works for keyboard and touch.
  const enter = () => {
    clearTimeout(closeTimer.current);
    setOpen(entry.label);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 120);
  };

  return (
    <div
      ref={ref}
      className="relative"
      onPointerEnter={(event) => event.pointerType === "mouse" && enter()}
      onPointerLeave={(event) => event.pointerType === "mouse" && leave()}
      onBlur={(event) => !ref.current.contains(event.relatedTarget) && setOpen(null)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(null);
          ref.current.querySelector("button").focus();
        }
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(open ? null : entry.label)}
        className={`${topLink} ${open || groupActive(pathname, entry) ? "text-foreground" : "text-secondary"}`}
      >
        {entry.label}
        <ChevronDown size={14} aria-hidden="true" className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {/* Always rendered so the links stay crawlable; invisible also removes them from the tab order. */}
      <div id={id} className={`absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 transition duration-150 ${open ? "visible opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
        <ul className={`grid gap-1 rounded-xl border border-border bg-background p-2 shadow-xl shadow-black/10 ${entry.items.length > 3 ? "w-[34rem] grid-cols-2" : "w-72"}`}>
          {entry.items.map(({ label, href, icon: Icon, description }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(null)}
                aria-current={active(pathname, href) ? "page" : undefined}
                className={`group flex gap-3 rounded-lg p-3 transition-colors hover:bg-foreground/5 aria-[current=page]:bg-primary/10 ${focusRing}`}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border text-secondary transition-colors group-hover:border-primary/40 group-hover:text-primary group-aria-[current=page]:text-primary">
                  <Icon size={16} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-medium text-foreground">{label}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-secondary">{description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname() || "/";
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event) => event.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);
  

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b text-foreground transition-colors duration-300 ${mobileOpen ? "border-border bg-background" : scrolled ? "border-border bg-background/85 backdrop-blur-md" : "border-transparent bg-transparent"}`}>
      <nav aria-label="Main" className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto] items-center gap-6 px-4 md:px-8 lg:grid-cols-[1fr_auto_1fr] xl:px-0">
        <Link href="/" onClick={closeMobile} className={`flex items-center gap-2 justify-self-start rounded-md ${focusRing}`}>
          <Logo className="h-4" />
          <span className="text-base font-bold tracking-tight">
            Neuctra <span className="text-primary">UI</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV.map((entry) => (
            <li key={entry.label}>
              {entry.items ? (
                <Dropdown entry={entry} pathname={pathname} open={openMenu === entry.label} setOpen={setOpenMenu} />
              ) : (
                <Link href={entry.href} aria-current={active(pathname, entry.href) ? "page" : undefined} className={`${topLink} text-secondary aria-[current=page]:text-foreground`}>
                  {entry.label}
                </Link>
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Light theme" : "Dark theme"}
            className={`flex size-9 items-center justify-center rounded-md text-secondary transition-colors hover:bg-foreground/5 hover:text-foreground ${focusRing}`}
          >
            {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <Link
            href="/dashboard"
            aria-label="Account"
            title="Account"
            aria-current={active(pathname, "/dashboard") ? "page" : undefined}
            className={`flex size-9 items-center justify-center rounded-md text-secondary transition-colors hover:bg-foreground/5 hover:text-foreground aria-[current=page]:bg-foreground/5 aria-[current=page]:text-foreground ${focusRing}`}
          >
            <CircleUser size={18} aria-hidden="true" />
          </Link>
          <Link
            href="/docs"
            className={`ml-1 hidden h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex ${focusRing}`}
          >
            Get started <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            className={`flex size-9 items-center justify-center rounded-md transition-colors hover:bg-foreground/5 lg:hidden ${focusRing}`}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-navigation"
        inert={!mobileOpen}
        className={`overflow-y-auto transition-[max-height] duration-300 lg:hidden ${mobileOpen ? "max-h-[calc(100dvh-4rem)]" : "max-h-0"}`}
      >
        <div className="mx-auto max-w-2xl space-y-6 px-4 pb-6 pt-2 sm:px-6">
          {NAV.map((entry) =>
            entry.items ? (
              <section key={entry.label}>
                <p className="px-3 text-xs font-semibold uppercase tracking-wider text-secondary">{entry.label}</p>
                <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                  {entry.items.map(({ label, href, icon: Icon }) => (
                    <li key={href}>
                      <Link href={href} onClick={closeMobile} aria-current={active(pathname, href) ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors hover:bg-foreground/5 aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary ${focusRing}`}>
                        <Icon size={16} aria-hidden="true" className="text-secondary" />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null,
          )}
          <ul className="grid gap-1 border-t border-border pt-4">
            {NAV.filter((entry) => !entry.items).map(({ label, href }) => (
              <li key={href}>
                <Link href={href} onClick={closeMobile} aria-current={active(pathname, href) ? "page" : undefined} className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors hover:bg-foreground/5 aria-[current=page]:text-primary ${focusRing}`}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/docs" onClick={closeMobile} className={`flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 ${focusRing}`}>
            Get started <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
