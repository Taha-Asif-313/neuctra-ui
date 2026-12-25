"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AppShell, Avatar, Badge, Skeleton } from "@neuctra/ui";
import { ArrowUpRight, BookOpen, Bot, Cpu, Gauge, Home, KeyRound, LayoutDashboard, LogOut, Moon, Newspaper, Plus, Sparkles, Sun, Tag, Wand2 } from "lucide-react";
import FormError from "@/components/account/FormError";
import { useTheme } from "@/contexts/ThemeContext";
import { api } from "@/lib/account-api";
import { creditsLeft, hasStudio, isUnlimited, isUsedUp } from "@/lib/limits";

// The signed-in app: its own shell (sidebar + top bar), never the public Navbar and Footer.
// Account data loads once here and every dashboard page reads it with useDashboard().

const WORKSPACE = [
  { href: "/dashboard", label: "Overview", Icon: LayoutDashboard },
  { href: "/dashboard/websites", label: "Projects", Icon: Wand2, count: "sites" },
  { href: "/dashboard/keys", label: "API keys", Icon: KeyRound, count: "keys" },
  { href: "/dashboard/ai", label: "AI model", Icon: Cpu },
  { href: "/dashboard/plan", label: "Plan & usage", Icon: Gauge },
];
// Public pages, reachable from the app without its own navbar.
const EXPLORE = [
  { href: "/docs", label: "Docs", Icon: BookOpen },
  { href: "/docs/ai-assistant", label: "AI Assistant", Icon: Bot },
  { href: "/pricing", label: "Pricing", Icon: Tag },
  { href: "/blog", label: "Blog", Icon: Newspaper },
  { href: "/", label: "Neuctra UI website", Icon: Home },
];

const DashboardContext = createContext(null);
export const useDashboard = () => useContext(DashboardContext);

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
const isCurrent = (pathname, href) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));
const linkClass =
  "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-secondary transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground aria-[current=page]:hover:bg-primary/90 aria-[current=page]:hover:text-primary-foreground";

function NavSection({ title, items, pathname, counts, external }) {
  return (
    <div>
      <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-secondary/80">{title}</p>
      <ul className="mt-2 space-y-0.5">
        {items.map(({ href, label, Icon, count }) => (
          <li key={href}>
            <Link href={href} aria-current={!external && isCurrent(pathname, href) ? "page" : undefined} className={`group ${linkClass}`}>
              <Icon size={17} aria-hidden="true" />
              <span className="truncate">{label}</span>
              {count && counts[count] ? <span className="ml-auto flex size-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-[11px] font-semibold leading-none text-white tabular-nums">{counts[count]}</span> : null}
              {external && <ArrowUpRight size={14} aria-hidden="true" className="ml-auto opacity-0 transition-opacity group-hover:opacity-60" />}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SidebarContent({ account, counts, credits, pathname, onSignOut }) {
  const { user, plan } = account;
  return (
    <div className="flex h-full flex-col gap-5 overflow-hidden rounded-2xl border border-border bg-background p-4">
      <Link href="/dashboard" className="flex items-center gap-2 rounded-md px-1 focus-visible:outline-2 focus-visible:outline-primary">
        <img src="/logo.png" width={32} height={32} className="size-8 invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0" alt="" />
        <span className="text-base font-bold tracking-tight">
          Neuctra <span className="text-primary">UI</span>
        </span>
        <Badge text="Dashboard" variant="outline" size="sm" className="ml-auto" />
      </Link>

      <div className="flex items-center gap-3 rounded-2xl border border-border bg-background p-3">
        <Avatar fallback={initials(user.name)} size="md" alt="" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <Badge text={plan.name} variant={plan.id === "free" ? "soft" : "solid"} size="sm" />
        </div>
      </div>


      <nav aria-label="Dashboard" className="-mr-2 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pr-2 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-primary supports-[-moz-appearance:none]:[scrollbar-color:var(--primary)_transparent] supports-[-moz-appearance:none]:[scrollbar-width:thin]">
        <NavSection title="Workspace" items={WORKSPACE} pathname={pathname} counts={counts} />
        <NavSection title="Explore" items={EXPLORE} pathname={pathname} counts={counts} external />
      </nav>

      {plan.id === "free" ? (
        <Link href="/dashboard/plan" className="rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm transition-colors hover:bg-primary/10">
          <span className="flex items-center gap-2 font-semibold text-foreground">
            <Sparkles size={15} aria-hidden="true" className="text-primary" /> Upgrade to Pro
          </span>
          <span className="mt-1 block text-xs leading-5 text-secondary">Studio websites and Pro sections.</span>
        </Link>
      ) : (
        hasStudio(plan) && (
          <div className="rounded-xl border border-border p-3 text-xs text-secondary">
            <span className="font-medium text-foreground">Studio credits</span>
            <span className="mt-1 block">{isUnlimited(credits.limit) ? "Unlimited" : `${creditsLeft(credits)} of ${credits.limit} left this month`}</span>
            {!isUnlimited(credits.limit) && (
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden="true">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${credits.limit ? (creditsLeft(credits) / credits.limit) * 100 : 0}%` }} />
              </span>
            )}
          </div>
        )
      )}

      <div className="border-t border-border pt-3">
        <button type="button" onClick={onSignOut} className={`w-full ${linkClass}`}>
          <LogOut size={17} aria-hidden="true" /> Sign out
        </button>
      </div>
    </div>
  );
}

/** Title, description and actions at the top of a dashboard page. */
export function PageHeader({ title, description, children }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-2 text-sm text-secondary">{description}</p>}
      </div>
      {children}
    </header>
  );
}

export default function DashboardShell({ children }) {
  const router = useRouter();
  const pathname = usePathname() || "/dashboard";
  const { isDark, toggleTheme } = useTheme();
  const [account, setAccount] = useState(null);
  const [keys, setKeys] = useState(null);
  const [sites, setSites] = useState(null);
  const [credits, setCredits] = useState({ used: 0, limit: 0 });
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const loadKeys = useCallback(() => api("/keys").then(({ keys: list }) => setKeys(list)).catch(() => setKeys([])), []);
  const loadSites = useCallback(() => api("/studio/sites").then(({ sites: list }) => setSites(list)).catch(() => setSites([])), []);
  const load = useCallback(() => {
    api("/auth/me")
      .then(async (data) => {
        if (!data.user) return router.replace("/login");
        setAccount(data);
        loadKeys();
        if (hasStudio(data.plan)) {
          loadSites();
          const { credits: balance } = await api("/studio/credits");
          setCredits(balance);
        } else {
          setSites([]);
        }
      })
      .catch((err) => setError(err.message));
  }, [router, loadKeys, loadSites]);

  useEffect(() => {
    load();
  }, [load]);

  async function signOut() {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
  }

  if (error) {
    return (
      <main className="mx-auto max-w-xl px-4 py-24">
        <FormError error={error} />
      </main>
    );
  }
  if (!account) {
    // The layout's outline only (sidebar, top bar, page blocks), so nothing jumps when it loads.
    const block = (className) => <Skeleton variant="rectangular" className={`rounded-2xl ${className}`} />;
    return (
      <div className="flex min-h-dvh bg-background" role="status" aria-label="Loading your dashboard">
        <div className="sticky top-0 hidden h-dvh w-72 shrink-0 p-3 pr-0 lg:block">
          <div className="flex h-full flex-col gap-4 rounded-2xl border border-border p-4">
            {block("h-8 w-36 rounded-lg")}
            {block("h-16")}
            <div className="space-y-2 pt-2">
              {[0, 1, 2, 3].map((n) => (
                <Skeleton key={n} variant="rectangular" className="h-10 rounded-lg" />
              ))}
            </div>
            {block("mt-auto h-10 rounded-lg")}
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="px-3 pt-3">{block("h-15")}</div>
          <div className="space-y-6 px-3 py-6">
            {block("h-48 rounded-3xl")}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((n) => (
                <Skeleton key={n} variant="rectangular" className="h-32 rounded-2xl" />
              ))}
            </div>
            <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
              {block("h-64")}
              {block("h-64")}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const counts = { sites: sites?.length || null, keys: keys?.length || null };
  const page = WORKSPACE.find((item) => isCurrent(pathname, item.href));
  const sidebar = <SidebarContent account={account} counts={counts} credits={credits} pathname={pathname} onSignOut={signOut} />;

  return (
    <DashboardContext.Provider value={{ account, keys, sites, credits, reload: load, reloadKeys: loadKeys, reloadSites: loadSites }}>
      <AppShell
        sidebar={sidebar}
        maxWidth="max-w-none"
        mobileSidebarOpen={menuOpen}
        onMobileSidebarOpenChange={setMenuOpen}
        mobileNavLabel="Dashboard navigation"
        // Close the mobile drawer when a link inside it is followed.
        onClickCapture={(event) => event.target.closest?.("a") && setMenuOpen(false)}
        // Sidebar and top bar are separate cards; pages sit straight on the background.
        // ! beats AppShell's own edge-to-edge classes; [&>div] styles its header row.
        sidebarClassName="w-72! border-r-0! bg-transparent! p-3 pr-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        mobileSidebarClassName="p-3"
        headerClassName="border-b-0! bg-background! px-3 pt-3 [&>div]:rounded-2xl [&>div]:border [&>div]:border-border [&>div]:bg-background"
        mainClassName="px-3! py-6!"
        header={
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <p className="truncate text-sm font-semibold">{page?.label || "Dashboard"}</p>
            <div className="ml-auto flex items-center gap-2">
              {hasStudio(account.plan) && account.user.isVerified && (
                <Link href="/studio#new" className="flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  <Plus size={16} aria-hidden="true" />
                  <span className="hidden sm:inline">New project</span>
                  <span className="sr-only sm:hidden">New project</span>
                </Link>
              )}
              {hasStudio(account.plan) && !isUnlimited(credits.limit) && <Badge text={`${creditsLeft(credits)} credits left`} variant={isUsedUp(credits) ? "outline" : "soft"} size="sm" className="hidden sm:inline-flex" />}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                title={isDark ? "Light theme" : "Dark theme"}
                className="flex size-9 items-center justify-center rounded-md text-secondary transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
              >
                {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              </button>
              <Link href="/dashboard/plan" aria-label="Your plan" className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <Avatar fallback={initials(account.user.name)} size="sm" alt="" />
              </Link>
            </div>
          </div>
        }
      >
        {children}
      </AppShell>
    </DashboardContext.Provider>
  );
}
