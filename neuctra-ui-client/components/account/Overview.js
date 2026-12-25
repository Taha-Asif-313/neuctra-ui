"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Progress } from "@neuctra/ui";
import { ArrowRight, BookOpen, Check, KeyRound, Layers, Lightbulb, PartyPopper, Plug, Sparkles, Wand2, Zap } from "lucide-react";
import SiteThumb from "@/components/studio/SiteThumb";
import VerifyEmail from "@/components/account/VerifyEmail";
import { creditsLeft, formatLimit, hasStudio, isUnlimited } from "@/lib/limits";

const TIPS = [
  "Ask your assistant to “list the Neuctra UI sections” before it designs a page. It starts from blocks that are already finished.",
  "In Studio, colour and layout changes are free. Try a few accents before you spend a credit on wording.",
  "Say “validate this with Neuctra UI” after a big change. The MCP checks accessibility and PageSpeed rules for you.",
  "One API key per machine makes it easy to revoke a lost laptop without breaking everything else.",
  "Studio never invents reviews, prices or numbers. The more facts you give it, the better the site reads.",
  "Downloaded Studio sites are plain Vite + React. Run npm install, then npm run dev, and edit anything.",
];

const greeting = (hour) => (hour < 5 ? "Working late" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");

// Usage counters reset on the 1st (UTC), the same month key the server uses.
const daysToReset = (now = new Date()) => Math.max(1, Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1) - now) / 86400000));

function useCountUp(target, duration = 800) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = still ? 1 : Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

function StatCard({ href, icon: Icon, label, value, suffix, hint, meter }) {
  const shown = useCountUp(value);
  return (
    <Link href={href} className="group rounded-2xl border border-border p-5 transition hover:-translate-y-0.5 hover:border-primary/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      <span className="flex items-center justify-between">
        <span className="text-sm text-secondary">{label}</span>
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-110 motion-reduce:transition-none">
          <Icon size={17} aria-hidden="true" />
        </span>
      </span>
      <span className="mt-3 block text-3xl font-semibold tabular-nums tracking-tight">
        {shown.toLocaleString()}
        {suffix && <span className="ml-1 text-base font-normal text-secondary">{suffix}</span>}
      </span>
      {meter != null && (
        <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden="true">
          <span className="block h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${Math.min(100, meter * 100)}%` }} />
        </span>
      )}
      <span className="mt-2 block text-xs text-secondary">{hint}</span>
    </Link>
  );
}

function UsageRing({ used, limit, label }) {
  if (!isUnlimited(limit)) return <Progress variant="circular" size="lg" value={used} max={limit || 1} label={label} showValue />;
  return (
    <span role="img" aria-label={`${label}: ${used.toLocaleString()}, unlimited`} className="flex size-20 flex-col items-center justify-center rounded-full border-4 border-primary/30 text-primary">
      <span className="text-2xl leading-none" aria-hidden="true">∞</span>
      <span className="mt-0.5 text-[10px] tabular-nums text-secondary" aria-hidden="true">{used.toLocaleString()} used</span>
    </span>
  );
}

function Checklist({ steps }) {
  const done = steps.filter((step) => step.done).length;
  const complete = done === steps.length;
  return (
    <section aria-labelledby="setup-heading" className={`rounded-2xl border p-6 ${complete ? "border-primary/40 bg-primary/5" : "border-border"}`}>
      <div className="flex items-center gap-4">
        <Progress variant="circular" size="md" value={done} max={steps.length} label={`${done} of ${steps.length} setup steps done`} showValue />
        <div>
          <h2 id="setup-heading" className="text-lg font-semibold tracking-tight">{complete ? "You are all set" : "Get set up"}</h2>
          <p className="text-sm text-secondary">{complete ? "Everything is connected. Go build something." : `${steps.length - done} step${steps.length - done === 1 ? "" : "s"} to go`}</p>
        </div>
        {complete && <PartyPopper size={22} aria-hidden="true" className="ml-auto text-primary motion-safe:animate-bounce" />}
      </div>
      <ol className="mt-5 space-y-1">
        {steps.map((step) => (
          <li key={step.label}>
            <Link href={step.href} className="group flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-primary">
              <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${step.done ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                {step.done && <Check size={14} aria-hidden="true" />}
              </span>
              <span className={`flex-1 text-sm ${step.done ? "text-secondary line-through decoration-foreground/30" : "font-medium"}`}>
                {step.label}
                <span className="sr-only">{step.done ? " (done)" : " (to do)"}</span>
              </span>
              {!step.done && <ArrowRight size={16} aria-hidden="true" className="text-secondary transition-transform group-hover:translate-x-0.5" />}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function TipCard() {
  // Start on a tip that changes daily; the button flips through the rest.
  const [index, setIndex] = useState(() => Math.floor(Date.now() / 86400000) % TIPS.length);
  return (
    <section aria-labelledby="tip-heading" className="relative overflow-hidden rounded-2xl border border-border p-6">
      <h2 id="tip-heading" className="flex items-center gap-2 text-sm font-semibold">
        <Lightbulb size={16} aria-hidden="true" className="text-primary" /> Tip {index + 1} of {TIPS.length}
      </h2>
      <p aria-live="polite" className="mt-3 min-h-20 text-sm leading-6 text-secondary">{TIPS[index]}</p>
      <button type="button" onClick={() => setIndex((index + 1) % TIPS.length)} className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-md text-sm font-medium text-primary hover:underline underline-offset-4">
        Next tip <ArrowRight size={14} aria-hidden="true" />
      </button>
    </section>
  );
}

export default function Overview({ account, keys, sites, credits, onVerified }) {
  const { user, plan, usage } = account;
  const studio = hasStudio(plan);
  const firstName = user.name.split(" ")[0];
  const reset = daysToReset();

  const steps = [
    { label: "Verify your email", done: user.isVerified, href: "/dashboard" },
    { label: "Create an API key", done: (keys?.length || 0) > 0, href: "/dashboard/keys" },
    { label: "Connect your AI tool", done: usage.used > 0, href: "/dashboard/keys" },
    studio ? { label: "Create a website in Studio", done: (sites?.length || 0) > 0, href: "/studio#new" } : { label: "Unlock Studio with Pro", done: false, href: "/dashboard/plan" },
  ];

  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden rounded-3xl border border-border p-6 sm:p-8">
        <p className="text-sm text-secondary">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {greeting(new Date().getHours())}, {firstName}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-secondary">
          {usage.used > 0 ? `Your assistant has made ${usage.used.toLocaleString()} Neuctra UI tool calls this month.` : "Connect your AI tool and it will design with Neuctra UI components, sections and rules."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {studio ? (
            <Link href="/studio#new" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
              <Wand2 size={16} aria-hidden="true" /> New website
            </Link>
          ) : (
            <Link href="/dashboard/plan" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
              <Sparkles size={16} aria-hidden="true" /> Upgrade to Pro
            </Link>
          )}
          <Link href="/dashboard/keys" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border px-4 text-sm font-medium transition-colors hover:bg-foreground/5">
            <Plug size={16} aria-hidden="true" /> Connect AI tool
          </Link>
          <Link href="/docs/mcp-http" className="inline-flex min-h-10 items-center gap-2 rounded-md px-4 text-sm font-medium text-secondary transition-colors hover:bg-foreground/5 hover:text-foreground">
            <BookOpen size={16} aria-hidden="true" /> MCP docs
          </Link>
        </div>
      </header>

      {!user.isVerified && <VerifyEmail email={user.email} onVerified={onVerified} />}

      <section aria-label="This month" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard href="/dashboard/plan" icon={Zap} label="MCP tool calls" value={usage.used} suffix={`/ ${formatLimit(usage.limit)}`} meter={isUnlimited(usage.limit) ? null : usage.used / usage.limit} hint={isUnlimited(usage.limit) ? "No monthly limit" : `Resets in ${reset} day${reset === 1 ? "" : "s"}`} />
        {isUnlimited(credits.limit) ? (
          <StatCard href="/dashboard/websites" icon={Wand2} label="Studio credits used" value={credits.used} suffix="/ Unlimited" hint="No monthly limit" />
        ) : (
          <StatCard href={studio ? "/dashboard/websites" : "/dashboard/plan"} icon={Wand2} label="Studio credits left" value={creditsLeft(credits)} suffix={`/ ${credits.limit}`} meter={credits.limit ? creditsLeft(credits) / credits.limit : 0} hint={studio ? "One per site or AI change" : "Included with Pro"} />
        )}
        <StatCard href={studio ? "/dashboard/websites" : "/dashboard/plan"} icon={Layers} label="Saved sites" value={sites?.length || 0} hint={studio ? "Up to 20" : "Studio is part of Pro"} />
        <StatCard href="/dashboard/keys" icon={KeyRound} label="API keys" value={keys?.length || 0} hint="Up to 5" />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="recent-heading" className="rounded-2xl border border-border p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="recent-heading" className="text-lg font-semibold tracking-tight">{studio ? "Recent sites" : "Studio"}</h2>
            <Link href={studio ? "/dashboard/websites" : "/dashboard/plan"} className="text-sm font-medium text-primary underline-offset-4 hover:underline">{studio ? "All websites" : "See Pro"}</Link>
          </div>
          {studio && sites?.length ? (
            <ul className="mt-5 grid gap-5 sm:grid-cols-3">
              {sites.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <Link href={`/studio#${item.id}`} className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    <SiteThumb kind={item.kind} accent={item.accent} headline={item.headline} name={item.name} />
                    <span className="mt-2 block truncate px-1 text-sm font-medium">{item.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 grid items-center gap-6 sm:grid-cols-[1fr_12rem]">
              <p className="text-sm leading-6 text-secondary">
                {studio ? "Describe a business in a few sentences and Studio writes and designs the whole site. Change anything by asking, then download the project." : "Studio turns a few sentences about a business into a finished website you can edit by asking and download as code. It comes with Pro."}
              </p>
              <Link href={studio ? "/studio#new" : "/dashboard/plan"} className="group block" aria-label={studio ? "Create your first site" : "See Pro"}>
                <SiteThumb accent="violet" headline="Your next website, ready in a minute" name="Your business" />
              </Link>
            </div>
          )}
        </section>
        <Checklist steps={steps} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="usage-heading" className="rounded-2xl border border-border p-6">
          <h2 id="usage-heading" className="text-lg font-semibold tracking-tight">Usage this month</h2>
          <div className="mt-6 grid grid-cols-2 gap-6">
            <div className="flex flex-col items-center gap-3 text-center">
              <UsageRing used={usage.used} limit={usage.limit} label="Hosted MCP tool calls used" />
              <span className="text-sm text-secondary">MCP calls</span>
            </div>
            <div className="flex flex-col items-center gap-3 text-center">
              <UsageRing used={credits.used} limit={credits.limit} label="Studio credits used" />
              <span className="text-sm text-secondary">Studio credits</span>
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-secondary">{isUnlimited(usage.limit) ? "Your plan has no monthly limits." : `Both reset in ${reset} day${reset === 1 ? "" : "s"}.`}</p>
        </section>
        <TipCard />
      </div>
    </div>
  );
}
