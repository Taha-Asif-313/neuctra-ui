import { createElement, useState } from "react";
import { Avatar, Button, Input, Switch } from "@neuctra/ui";
import {
  Bell, BookOpen, Calendar, Camera, Car, ChartBar, ChevronLeft, ChevronRight, Clock, CreditCard, Dumbbell, Gift, Heart, Home,
  Image, Leaf, MapPin, MessageCircle, Music, PawPrint, Plane, Play, Search, Settings, ShoppingBag, Sparkles, Star, Stethoscope,
  User, Users, Utensils, Wallet,
} from "lucide-react";
import { ACCENTS } from "../site/options";

// A mobile app design rendered from a Neuctra Studio app plan.
// Portable on purpose: plain React, @neuctra/ui and theme tokens, no framework APIs,
// so the same file runs in the Studio preview (inside a phone frame) and in the downloaded project.
// Keep the icon and block names in sync with neuctra-ui-server/src/studio-kinds.js.

export const APP_ICONS = {
  Home, Search, User, Settings, Bell, Heart, Star, Calendar, MessageCircle, ShoppingBag, CreditCard, MapPin, Camera, Image, Music,
  Play, BookOpen, Dumbbell, Utensils, Car, Plane, Wallet, ChartBar, Clock, Users, Sparkles, Leaf, Stethoscope, PawPrint, Gift,
};
const iconOf = (name) => APP_ICONS[name] ?? Sparkles;
const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("") || "?";

// A plan's icon by name: a lookup in APP_ICONS, never a new component.
const PlanIcon = ({ name, size }) => createElement(iconOf(name), { size, "aria-hidden": true });

function Tile({ name }) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--app-radius)] bg-primary/10 text-primary">
      <PlanIcon name={name} size={19} />
    </span>
  );
}

function Block({ block, onOpen }) {
  switch (block.type) {
    case "header":
      return (
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{block.title}</h1>
          {block.subtitle && <p className="mt-1 text-sm text-secondary">{block.subtitle}</p>}
        </div>
      );
    case "hero":
      return (
        <div className="rounded-[var(--app-radius)] bg-primary p-5 text-primary-foreground">
          {block.title && <p className="text-lg font-semibold leading-6">{block.title}</p>}
          {block.body && <p className="mt-1.5 text-sm leading-5 opacity-90">{block.body}</p>}
          {block.cta && (
            <button type="button" onClick={onOpen} className="mt-4 min-h-10 rounded-full bg-primary-foreground px-4 text-sm font-semibold text-primary">
              {block.cta}
            </button>
          )}
        </div>
      );
    case "search":
      return <Input type="search" label={block.placeholder} placeholder={block.placeholder} prefixIcon={Search} className="[&_label]:sr-only" />;
    case "chips":
      return (
        <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
          {block.items.map((item, index) => (
            <li key={item} className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${index === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-secondary"}`}>
              {item}
            </li>
          ))}
        </ul>
      );
    case "stats":
      return (
        <ul className="grid grid-cols-2 gap-3">
          {block.items.map((item) => (
            <li key={item.label} className="rounded-[var(--app-radius)] border border-border p-4">
              <p className="text-xl font-bold text-foreground">{item.value || "—"}</p>
              <p className="mt-0.5 text-xs text-secondary">{item.label}</p>
            </li>
          ))}
        </ul>
      );
    case "cards":
      return (
        <section>
          {block.title && <h2 className="mb-3 text-base font-semibold text-foreground">{block.title}</h2>}
          <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
            {block.items.map((item) => (
              <li key={item.title} className="w-40 shrink-0">
                <button type="button" onClick={onOpen} className="block w-full rounded-[var(--app-radius)] border border-border p-3 text-left transition-colors hover:border-primary">
                  <span className="flex aspect-[4/3] items-center justify-center rounded-[calc(var(--app-radius)-4px)] bg-primary/10 text-primary">
                    <PlanIcon name={item.icon} size={26} />
                  </span>
                  <span className="mt-2.5 block truncate text-sm font-semibold text-foreground">{item.title}</span>
                  {item.subtitle && <span className="block truncate text-xs text-secondary">{item.subtitle}</span>}
                  {item.meta && <span className="mt-1 block text-xs font-semibold text-primary">{item.meta}</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      );
    case "list":
      return (
        <section>
          {block.title && <h2 className="mb-2 text-base font-semibold text-foreground">{block.title}</h2>}
          <ul className="divide-y divide-border">
            {block.items.map((item) => (
              <li key={item.title}>
                <button type="button" onClick={onOpen} className="flex w-full items-center gap-3 py-3 text-left">
                  <Tile name={item.icon} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-foreground">{item.title}</span>
                    {item.subtitle && <span className="block truncate text-xs text-secondary">{item.subtitle}</span>}
                  </span>
                  {item.meta && <span className="shrink-0 text-xs font-semibold text-primary">{item.meta}</span>}
                  <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-secondary" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      );
    case "form":
      return (
        <form className="space-y-3" onSubmit={(event) => event.preventDefault()}>
          {block.fields.map((field) =>
            field.type === "toggle" ? (
              <Switch key={field.label} label={field.label} />
            ) : (
              <Input key={field.label} label={field.label} placeholder={field.type === "date" ? "DD / MM / YYYY" : undefined} type={field.type === "date" ? "text" : field.type} />
            ),
          )}
          <Button type="submit" fullWidth>{block.submit}</Button>
        </form>
      );
    case "text":
      return <p className="text-sm leading-6 text-secondary">{block.body}</p>;
    case "button":
      return (
        <Button fullWidth variant={block.variant === "secondary" ? "outline" : "default"} onClick={onOpen}>
          {block.label}
        </Button>
      );
    case "profile":
      return (
        <section>
          <div className="flex items-center gap-3">
            <Avatar fallback={initials(block.name)} size="lg" alt="" />
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-foreground">{block.name}</p>
              {block.subtitle && <p className="truncate text-xs text-secondary">{block.subtitle}</p>}
            </div>
          </div>
          {block.rows.length > 0 && (
            <ul className="mt-4 divide-y divide-border rounded-[var(--app-radius)] border border-border">
              {block.rows.map((row) => (
                <li key={row} className="flex min-h-12 items-center justify-between px-4 text-sm text-foreground">
                  {row}
                  <ChevronRight size={16} aria-hidden="true" className="text-secondary" />
                </li>
              ))}
            </ul>
          )}
        </section>
      );
    default:
      return null;
  }
}

/** One screen of the app. A tap on a list or card item opens the plan's first detail (non-tab) screen. */
export function AppScreen({ spec, screen, onNavigate }) {
  const tabs = spec.screens.filter((item) => item.tab);
  const detail = spec.screens.find((item) => !item.tab && item.id !== screen.id);
  const open = detail ? () => onNavigate?.(detail.id) : undefined;
  return (
    <div className="flex h-full flex-col bg-background text-foreground">
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 pb-6 pt-4 [scrollbar-width:none]">
        {!screen.tab && tabs[0] && (
          <button type="button" onClick={() => onNavigate?.(tabs[0].id)} aria-label="Back" className="-ml-2 flex size-9 items-center justify-center rounded-full text-foreground hover:bg-muted">
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
        )}
        {screen.blocks.map((block, index) => (
          <Block key={index} block={block} onOpen={open} />
        ))}
      </div>
      {tabs.length > 1 && (
        <nav aria-label="App" className="shrink-0 border-t border-border bg-background px-2 pb-3 pt-2">
          <ul className="flex">
            {tabs.map((tab) => {
              const current = tab.id === screen.id;
              return (
                <li key={tab.id} className="flex-1">
                  <button type="button" onClick={() => onNavigate?.(tab.id)} aria-current={current ? "page" : undefined} className={`flex w-full flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium ${current ? "text-primary" : "text-secondary"}`}>
                    <PlanIcon name={tab.icon} size={20} />
                    {tab.title}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}

/** Theme wrapper: the plan's accent, light or dark, and corner radius as CSS variables. */
export function AppTheme({ spec, className = "", children }) {
  const accent = ACCENTS[spec.style.accent] ?? ACCENTS.violet;
  return (
    <div
      className={`${spec.style.theme === "dark" ? "dark" : "light"} h-full ${className}`}
      style={{ "--primary": accent, "--primary-foreground": "#ffffff", "--ring": accent, "--color-primary": accent, "--color-primary-foreground": "#ffffff", "--color-ring": accent, "--app-radius": spec.style.corners === "sharp" ? "8px" : "18px" }}
    >
      {children}
    </div>
  );
}

/** The whole app, full screen: what the downloaded project renders. */
export default function App({ spec }) {
  const [current, setCurrent] = useState(spec.screens[0].id);
  const screen = spec.screens.find((item) => item.id === current) ?? spec.screens[0];
  return (
    <AppTheme spec={spec} className="mx-auto h-dvh max-w-md">
      <AppScreen spec={spec} screen={screen} onNavigate={setCurrent} />
    </AppTheme>
  );
}
