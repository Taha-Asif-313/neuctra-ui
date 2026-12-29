"use client";

import { useEffect, useState } from "react";
import { Check, Coffee, LineChart, Palette, Sparkles } from "lucide-react";
import { useMotionPreference } from "@/components/patterns/MotionPreference";

// Each scene is one prompt and the site an AI tool builds from it.
const SCENES = [
  {
    kind: "Coffee", icon: Coffee, brand: "Brew & Bloom",
    prompt: "A cozy coffee shop site with online ordering",
    hero: "Fresh roasts, delivered warm", cards: ["Espresso bar", "Cold brew", "Pastries"], stats: ["4.9★", "12 min", "38 blends"], cta: "Order your first cup",
  },
  {
    kind: "Analytics", icon: LineChart, brand: "Metricly",
    prompt: "A SaaS landing page for a product analytics tool",
    hero: "Know why users stay", cards: ["Funnels", "Retention", "Live events"], stats: ["99.9%", "2.1s", "40+ SDKs"], cta: "Start a free trial",
  },
  {
    kind: "Studio", icon: Palette, brand: "Juno Studio",
    prompt: "A bold portfolio for an independent product designer",
    hero: "Interfaces people remember", cards: ["Case studies", "Process", "Contact"], stats: ["60+", "9 yrs", "3 awards"], cta: "Book a discovery call",
  },
];

// The Neuctra components each block is made of, shown as it lands.
const BLOCKS = ["Container · Button", "Badge · Text · Button", "Card × 3", "Stat × 3", "Callout banner"];
const TYPE_MS = 38;
const BLOCK_MS = 520;
const HOLD_MS = 2600;

export default function BuildShowcase({ name = "", celebrate = false }) {
  // The site-wide motion preference: reduced motion, or the pause button.
  const { reduced, paused } = useMotionPreference();
  const [scene, setScene] = useState(0);
  const [typed, setTyped] = useState(0);
  const [built, setBuilt] = useState(0);

  const current = SCENES[scene];
  const still = reduced || paused || celebrate;
  // Under reduced motion the finished site shows at once.
  const shownTyped = reduced ? current.prompt.length : typed;
  const shownBuilt = reduced ? BLOCKS.length : built;

  useEffect(() => {
    if (still) return undefined;
    let timer;
    if (typed < current.prompt.length) timer = setTimeout(() => setTyped((n) => n + 1), TYPE_MS);
    else if (built < BLOCKS.length) timer = setTimeout(() => setBuilt((n) => n + 1), built === 0 ? 400 : BLOCK_MS);
    else timer = setTimeout(() => pick((scene + 1) % SCENES.length), HOLD_MS);
    return () => clearTimeout(timer);
  }, [still, typed, built, scene, current.prompt.length]);

  function pick(index) {
    setScene(index);
    setTyped(0);
    setBuilt(0);
  }

  const first = name.trim().split(/\s+/)[0]?.slice(0, 18);
  const brand = first ? `${first}'s ${current.kind}` : current.brand;
  const show = (index) => shownBuilt > index;
  const block = (index) =>
    `transition-all duration-500 ease-out motion-reduce:transition-none ${show(index) ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-[0.97] opacity-0"}`;

  return (
    <aside aria-label="Example of an AI tool building with Neuctra UI" className="relative m-4 ml-0 hidden flex-col overflow-hidden rounded-[2rem] border border-border bg-background p-8 lg:flex xl:p-10">

      <div className="relative flex items-start justify-between gap-6">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 py-1 text-xs font-medium text-secondary backdrop-blur">
            <Sparkles size={12} className="text-primary" aria-hidden="true" /> Neuctra UI in your AI tool
          </p>
          <h2 className="mt-3 max-w-md text-2xl font-semibold leading-tight tracking-tight xl:text-3xl">
            Describe a site. Your AI builds it with Neuctra.
          </h2>
          <p className="mt-2 text-sm text-secondary">
            {first ? <>Building for <span className="font-medium text-foreground">{first}</span>. Try another name.</> : "Every block is a real Neuctra UI component."}
          </p>
        </div>
      </div>

      {/* Prompt bar */}
      <div aria-hidden="true" className="relative mt-6 flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 shadow-sm">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Sparkles size={14} /></span>
        <p className="min-w-0 flex-1 truncate text-sm text-foreground">
          {current.prompt.slice(0, shownTyped)}
          {shownTyped < current.prompt.length && <span className="auth-caret ml-px inline-block h-4 w-0.5 translate-y-0.5 bg-primary" />}
        </p>
        <span className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${shownBuilt === BLOCKS.length ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
          {shownBuilt === BLOCKS.length ? "Done" : shownTyped < current.prompt.length ? "Typing" : `Building ${shownBuilt}/${BLOCKS.length}`}
        </span>
      </div>

      {/* The site being built */}
      <div aria-hidden="true" className="relative mt-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-lg">
        <div className="flex items-center gap-1.5 border-b border-border px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          <span className="ml-3 truncate rounded-md bg-muted px-3 py-0.5 text-[11px] text-muted-foreground">
            {brand.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-4 xl:gap-4 xl:p-5">
          <div className={`flex items-center justify-between ${block(0)}`}>
            <span className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground"><current.icon size={13} /></span>
              {brand}
            </span>
            <span className="hidden items-center gap-3 xl:flex">
              {[10, 12, 9].map((w) => <span key={w} className="h-1.5 rounded-full bg-muted" style={{ width: `${w * 4}px` }} />)}
            </span>
            <span className="rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground">Get started</span>
          </div>

          <div className={`rounded-xl border border-border p-4 xl:p-5 ${block(1)}`}>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">New</span>
            <p className="mt-2 text-lg font-semibold leading-tight tracking-tight xl:text-xl">{current.hero}</p>
            <span className="mt-2 block h-1.5 w-3/4 rounded-full bg-muted" />
            <span className="mt-1.5 block h-1.5 w-1/2 rounded-full bg-muted" />
            <span className="mt-3 flex gap-2">
              <span className="rounded-md bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground">{current.cta}</span>
              <span className="rounded-md border border-border px-3 py-1.5 text-[11px] text-secondary">Learn more</span>
            </span>
          </div>

          <div className={`grid grid-cols-3 gap-2 xl:gap-3 ${block(2)}`}>
            {current.cards.map((card) => (
              <span key={card} className="rounded-xl border border-border p-3">
                <span className="block size-6 rounded-md bg-primary/10" />
                <span className="mt-2 block truncate text-xs font-medium">{card}</span>
                <span className="mt-1.5 block h-1 w-4/5 rounded-full bg-muted" />
              </span>
            ))}
          </div>

          <div className={`grid grid-cols-3 gap-2 xl:gap-3 ${block(3)}`}>
            {current.stats.map((stat) => (
              <span key={stat} className="rounded-xl bg-muted/60 px-3 py-2 text-center">
                <span className="block text-sm font-semibold text-foreground">{stat}</span>
                <span className="mx-auto mt-1 block h-1 w-1/2 rounded-full bg-muted-foreground/20" />
              </span>
            ))}
          </div>

          <div className={`mt-auto flex items-center justify-between rounded-xl bg-foreground px-4 py-3 text-background ${block(4)}`}>
            <span className="text-xs font-medium">{current.cta}</span>
            <span className="rounded-md bg-background/15 px-2.5 py-1 text-[11px]">Go</span>
          </div>
        </div>

        {/* The component that just landed */}
        {shownBuilt > 0 && shownBuilt <= BLOCKS.length && !reduced && (
          <span key={`${scene}-${shownBuilt}`} className="auth-pop absolute bottom-4 right-4 rounded-full border border-border bg-background px-3 py-1 font-mono text-[11px] text-primary shadow-sm">
            + {BLOCKS[shownBuilt - 1]}
          </span>
        )}

        {celebrate && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/85 backdrop-blur-sm">
            <span className="relative flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground auth-pop">
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} className="auth-burst absolute size-1.5 rounded-full" style={{ background: "var(--primary)", "--angle": `${i * 36}deg` }} />
              ))}
              <Check size={30} strokeWidth={3} />
            </span>
            <p className="mt-4 text-lg font-semibold">Your workspace is ready</p>
          </div>
        )}
      </div>

      <div className="relative mt-5 flex items-center justify-between gap-4">
        <div className="flex gap-2" role="group" aria-label="Preview examples">
          {SCENES.map((s, i) => (
            <button
              key={s.kind}
              type="button"
              onClick={() => pick(i)}
              aria-pressed={i === scene}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${i === scene ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-secondary hover:border-primary/50 hover:text-foreground"}`}
            >
              <s.icon size={12} aria-hidden="true" /> {s.kind}
            </button>
          ))}
        </div>
        <p className="hidden text-xs text-muted-foreground xl:block">77 components · light & dark · AI-ready MCP</p>
      </div>
    </aside>
  );
}
