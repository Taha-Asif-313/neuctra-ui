"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Sparkline } from "@neuctra/ui";
import { ArrowRight, BookOpen, Check, KeyRound, Layers, Lightbulb, Plug, Sparkles, Wand2, Zap } from "lucide-react";
import Panel from "@/components/dashboard/Panel";
import ProgressLine from "@/components/dashboard/ProgressLine";
import UsageCharts from "@/components/dashboard/UsageCharts";
import WavesBackdrop from "@/components/home/WavesBackdrop";
import { Spotlight } from "@/components/ui/spotlight";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import ProjectCard from "@/components/studio/ProjectCard";
import SiteThumb from "@/components/studio/SiteThumb";
import VerifyEmail from "@/components/account/VerifyEmail";
import { creditsLeft, formatLimit, hasStudio, isUnlimited, MAX_KEYS, MAX_SITES } from "@/lib/limits";
import { daySeries, monthProgress } from "@/lib/usage";
import { useLiteEffects } from "@/lib/use-lite-effects";

const TIPS = [
  "Ask your assistant to “list the Neuctra UI sections” before it designs a page. It starts from blocks that are already finished.",
  "In Studio, colour and layout changes are free. Try a few accents before you spend a credit on wording.",
  "Say “validate this with Neuctra UI” after a big change. The MCP checks accessibility and PageSpeed rules for you.",
  "One API key per machine makes it easy to revoke a lost laptop without breaking everything else.",
  "Studio never invents reviews, prices or numbers. The more facts you give it, the better the site reads.",
  "Downloaded Studio sites are plain Vite + React. Run npm install, then npm run dev, and edit anything.",
];

const greeting = (hour) => (hour < 5 ? "Working late" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");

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

function Stat({ href, icon: Icon, label, value, suffix, hint, meter, trend }) {
  const shown = useCountUp(value);
  return (
    <Link href={href} className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border p-4 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      <Spotlight />
      <span className="flex items-center gap-2 text-xs text-secondary">
        <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Icon size={14} /></span> {label}
      </span>
      <span className="mt-3 text-2xl font-semibold tracking-tight">
        {shown.toLocaleString()}
        {suffix && <span className="ml-1.5 text-xs font-normal tracking-normal text-secondary">{suffix}</span>}
      </span>
      {/* A limited value fills a line; an unlimited one has no end, so it draws its days instead. */}
      <span className="mt-2 flex h-6 items-center" aria-hidden="true">
        {meter != null ? (
          <span className="block h-1.5 w-full overflow-hidden rounded-full bg-border">
            <span className="dash-grow block h-full rounded-full bg-primary" style={{ width: `${Math.min(100, meter * 100)}%` }} />
          </span>
        ) : (
          trend?.length > 1 && <Sparkline responsive fill height={24} min={0} max={Math.max(1, ...trend)} data={trend} />
        )}
      </span>
      <span className="mt-1 text-[11px] text-secondary">{hint}</span>
    </Link>
  );
}

function Checklist({ steps }) {
  const done = steps.filter((step) => step.done).length;
  return (
    <Panel aria-labelledby="setup-heading">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="setup-heading" className="text-sm font-semibold">Get set up</h2>
        <p className="text-xs text-secondary">{done} of {steps.length} done</p>
      </div>
      <div aria-hidden="true" className="mt-4 flex gap-1.5">
        {steps.map((step, index) => <span key={step.label} className={`h-1.5 flex-1 rounded-full ${index < done ? "bg-primary" : "bg-border"}`} />)}
      </div>
      <ol className="-mx-2 -mb-2 mt-4 space-y-1">
        {steps.map((step) => (
          <li key={step.label}>
            <Link href={step.href} className="group flex min-h-10 items-center gap-3 rounded-lg px-2 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">
              <span aria-hidden="true" className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${step.done ? "border-primary bg-primary text-primary-foreground" : "border-secondary"}`}>
                {step.done && <Check size={12} />}
              </span>
              <span className={`flex-1 text-xs ${step.done ? "text-secondary" : "font-medium"}`}>
                {step.label}
                <span className="sr-only">{step.done ? " (done)" : " (to do)"}</span>
              </span>
              {!step.done && <ArrowRight size={14} aria-hidden="true" className="text-primary transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />}
            </Link>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function Tip() {
  // Start on a tip that changes daily; the button flips through the rest.
  const [index, setIndex] = useState(() => Math.floor(Date.now() / 86400000) % TIPS.length);
  return (
    <section aria-label="Tip" className="flex flex-col gap-3 rounded-2xl border border-border p-4 sm:flex-row sm:items-center">
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Lightbulb size={15} /></span>
      <p aria-live="polite" className="min-h-10 flex-1 text-xs leading-5 sm:flex sm:items-center">{TIPS[index]}</p>
      <Button size="xs" variant="outline" className="self-start sm:self-center" onClick={() => setIndex((index + 1) % TIPS.length)} iconAfter={<ArrowRight size={13} aria-hidden="true" />}>Next tip</Button>
    </section>
  );
}

const primaryLink = "inline-flex min-h-9 items-center gap-2 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const outlineLink = "inline-flex min-h-9 items-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function Overview({ account, keys, sites, credits, history, onVerified }) {
  const { user, plan, usage } = account;
  const studio = hasStudio(plan);
  const firstName = user.name.split(" ")[0];
  const lite = useLiteEffects();
  const month = monthProgress();
  const resets = `Resets in ${month.left} day${month.left === 1 ? "" : "s"}`;
  const hello = `${greeting(new Date().getHours())}, ${firstName}`;
  const trend = (records) => records && daySeries(records.days).map(({ value }) => value);

  const steps = [
    { label: "Verify your email", done: user.isVerified, href: "/dashboard" },
    { label: "Create an API key", done: (keys?.length || 0) > 0, href: "/dashboard/keys" },
    { label: "Connect your AI tool", done: usage.used > 0, href: "/dashboard/keys" },
    studio ? { label: "Create a website in Studio", done: (sites?.length || 0) > 0, href: "/studio#new" } : { label: "Unlock Studio with Pro", done: false, href: "/dashboard/plan" },
  ];

  const ready = steps.every((step) => step.done);

  return (
    <div className="dash-enter space-y-4">
      <header className="relative isolate flex flex-wrap items-end justify-between gap-x-8 gap-y-5 overflow-hidden rounded-2xl border border-border p-5">
        <WavesBackdrop />
        <div>
          <p className="text-xs text-secondary">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{lite ? hello : <TextGenerateEffect words={hello} />}</h1>
          <p className="mt-1 text-xs leading-5 text-secondary">
            {usage.used > 0 ? `Your assistant has made ${usage.used.toLocaleString()} Neuctra UI tool calls this month.` : "Connect your AI tool and it will design with Neuctra UI components, sections and rules."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/docs/mcp-http" className={outlineLink}>
            <BookOpen size={14} aria-hidden="true" /> MCP docs
          </Link>
          <Link href="/dashboard/keys" className={outlineLink}>
            <Plug size={14} aria-hidden="true" /> Connect AI tool
          </Link>
          {studio ? (
            <Link href="/studio#new" className={`${primaryLink} max-sm:order-first`}>
              <Wand2 size={14} aria-hidden="true" /> New website
            </Link>
          ) : (
            <Link href="/dashboard/plan" className={`${primaryLink} max-sm:order-first`}>
              <Sparkles size={14} aria-hidden="true" /> Upgrade to Pro
            </Link>
          )}
        </div>
        <div className="w-full">
          <ProgressLine label={resets} used={month.day} limit={month.days} value={`Day ${month.day} of ${month.days}`} />
        </div>
      </header>

      {!user.isVerified && <VerifyEmail email={user.email} onVerified={onVerified} />}

      <section aria-label="This month" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat href="/dashboard/plan" icon={Zap} label="MCP tool calls" value={usage.used} trend={trend(history?.mcp)} suffix={isUnlimited(usage.limit) ? null : `of ${formatLimit(usage.limit)}`} meter={isUnlimited(usage.limit) ? null : usage.used / usage.limit} hint={isUnlimited(usage.limit) ? "This month, no limit" : resets} />
        {isUnlimited(credits.limit) ? (
          <Stat href="/dashboard/websites" icon={Wand2} label="Studio credits used" value={credits.used} trend={trend(history?.studio)} hint="This month, no limit" />
        ) : (
          <Stat href={studio ? "/dashboard/websites" : "/dashboard/plan"} icon={Wand2} label="Studio credits left" value={creditsLeft(credits)} suffix={credits.limit ? `of ${credits.limit}` : null} meter={credits.limit ? creditsLeft(credits) / credits.limit : null} hint={studio ? resets : "Included with Pro"} />
        )}
        <Stat href={studio ? "/dashboard/websites" : "/dashboard/plan"} icon={Layers} label="Projects" value={sites?.length || 0} suffix={studio ? `of ${MAX_SITES}` : null} meter={studio ? (sites?.length || 0) / MAX_SITES : null} hint={studio ? `Room for ${MAX_SITES - (sites?.length || 0)} more` : "Studio is part of Pro"} />
        <Stat href="/dashboard/keys" icon={KeyRound} label="API keys" value={keys?.length || 0} suffix={`of ${MAX_KEYS}`} meter={(keys?.length || 0) / MAX_KEYS} hint="One per tool or machine" />
      </section>

      <UsageCharts history={history} studio={studio} />

      <div className={`grid gap-4 ${ready ? "" : "xl:grid-cols-[1fr_22rem]"}`}>
        <Panel aria-labelledby="recent-heading">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="recent-heading" className="text-sm font-semibold">{studio ? "Recent projects" : "Studio"}</h2>
            <Link href={studio ? "/dashboard/websites" : "/dashboard/plan"} className="text-xs font-medium text-primary underline-offset-4 hover:underline">{studio ? "All projects" : "See Pro"}</Link>
          </div>
          {studio && sites?.length ? (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sites.slice(0, 3).map((item) => <li key={item.id}><ProjectCard item={item} /></li>)}
            </ul>
          ) : (
            <div className="mt-4 grid items-center gap-6 sm:grid-cols-[1fr_16rem]">
              <div>
                <p className="max-w-md text-xs leading-5 text-secondary">
                  {studio ? "Drag sections onto a page, or describe a business and let the AI build it. Change anything, then download the code." : "Build a website by hand or by asking, then download the code. Studio comes with Pro."}
                </p>
                <Link href={studio ? "/studio#new" : "/dashboard/plan"} className={`mt-5 ${outlineLink}`}>{studio ? "Start your first project" : "See what Pro includes"}</Link>
              </div>
              <SiteThumb accent="violet" headline="Your next website" name="Your business" />
            </div>
          )}
        </Panel>
        {!ready && <Checklist steps={steps} />}
      </div>

      <Tip />
    </div>
  );
}
