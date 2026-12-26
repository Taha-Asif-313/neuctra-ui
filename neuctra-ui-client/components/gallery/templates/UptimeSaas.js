"use client";

import { useState } from "react";
import { Accordion, Button, Price, Switch, Timeline } from "@neuctra/ui";
import { ArrowRight, BellRing, Check } from "lucide-react";

const THEME =
  "[--primary:#1d4ed8] [--color-primary:#1d4ed8] [--color-primary-foreground:#fff] [--primary-foreground:#fff] dark:[--primary:#7aa2ff] dark:[--color-primary:#7aa2ff] dark:[--color-primary-foreground:#050b1f] dark:[--primary-foreground:#050b1f] dark:[--color-background:#070a14] dark:[--background:#070a14] dark:[--color-card:#0d1322] dark:[--color-border:#1e2740] dark:[--border:#1e2740]";

const REGIONS = ["Dublin", "Virginia", "Tokyo", "São Paulo", "Sydney"];
const WAKE = [
  { title: "Two regions fail the same check", time: "0 s", status: "done" },
  { title: "Pingdeck checks again from a third", time: "10 s", status: "done" },
  { title: "One person gets a call", description: "The one on duty. Not the whole team.", time: "25 s", status: "active" },
  { title: "Your status page updates itself", time: "30 s", status: "pending" },
];
const FAQ = [
  { title: "Do I install anything?", content: "No. Paste a web address and the first check runs within a minute." },
  { title: "What counts as down?", content: "Two regions must fail twice. A slow network in one place never wakes you." },
  { title: "Can customers see the status page?", content: "Yes, on your own domain. You choose which services are listed." },
];

/** 60 checks for one region. Turning the failure on breaks the last few. */
function CheckRow({ name, index, down }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr_4rem] items-center gap-3 py-2.5 text-sm">
      <span className="text-foreground">{name}</span>
      <span aria-hidden="true" className="flex h-7 items-end gap-[2px] overflow-hidden">
        {Array.from({ length: 60 }, (_, i) => {
          const failed = down && i > 53 - index;
          return <span key={i} style={{ height: failed ? "100%" : `${45 + ((i * 7 + index * 13) % 40)}%`, transitionDelay: failed ? `${(i - 50) * 40}ms` : "0ms" }} className={`min-w-[2px] flex-1 rounded-sm transition-all duration-300 motion-reduce:transition-none ${failed ? "bg-destructive" : "bg-primary/70"} ${i < 30 ? "max-sm:hidden" : ""}`} />;
        })}
      </span>
      <span className={`text-right tabular-nums ${down ? "font-medium text-foreground" : "text-secondary"}`}>{down ? "Failed" : `${38 + index * 21} ms`}</span>
    </div>
  );
}

export default function UptimeSaas() {
  const [down, setDown] = useState(false);
  return (
    <div className={`${THEME} bg-background text-foreground`}>
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-5"><a href="#top" className="font-bold tracking-tight">Pingdeck</a><nav aria-label="Main" className="hidden gap-6 text-sm text-secondary sm:flex"><a href="#how" className="hover:text-foreground">How it works</a><a href="#pricing" className="hover:text-foreground">Pricing</a><a href="#faq" className="hover:text-foreground">Questions</a></nav><Button className="ml-auto">Start free</Button></div>
      </header>

      <main id="top">
        <section className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:pt-24">
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end"><h1 className="text-5xl font-semibold leading-[0.98] tracking-tight sm:text-7xl">Know it broke before the first email.</h1><div><p className="text-lg leading-8 text-secondary">Pingdeck checks your site from five regions every ten seconds, and wakes one person when it matters.</p><Button size="lg" className="mt-6" iconAfter={<ArrowRight size={16} />}>Watch my site</Button></div></div>
          <div className="mt-14 rounded-2xl border border-border bg-card p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5"><div><p className="font-semibold">shop.example.com</p><p aria-live="polite" className={`mt-1 text-sm ${down ? "font-medium text-foreground" : "text-secondary"}`}>{down ? "Down in 5 regions. Calling Eli." : "Up in 5 regions"}</p></div><Switch label="Break the site" textClassName="mr-3" checked={down} onCheckedChange={setDown} /></div>
            <div className="divide-y divide-border pt-3">{REGIONS.map((name, index) => <CheckRow key={name} name={name} index={index} down={down} />)}</div>
          </div>
        </section>

        <section id="how" className="scroll-mt-16 border-y border-border bg-card">
          <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 lg:grid-cols-2 lg:py-28">
            <div className="flex flex-col justify-between gap-10"><h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Thirty seconds, from failure to phone call</h2><p className="flex max-w-sm items-start gap-4 border-t border-border pt-6 leading-7 text-secondary"><BellRing size={22} aria-hidden="true" className="mt-1 shrink-0 text-primary" /> Quiet hours still ring for real outages. Slow pages wait until morning.</p></div>
            <div className="space-y-10"><img src="/gallery/photos/team.webp" alt="Five people working on laptops around one wooden table" width={1200} height={800} loading="lazy" className="aspect-[16/9] w-full rounded-2xl object-cover" /><Timeline items={WAKE} /></div>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-20 lg:py-28">
          <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Two plans. Both wake you up.</h2>
          <div className="mt-12 grid gap-4 md:grid-cols-[1fr_1.6fr]">
            <div className="flex flex-col justify-between gap-10 rounded-2xl border border-border p-8"><div><h3 className="font-semibold">Side project</h3><Price value={0} fractionDigits={0} size="lg" className="mt-4" /><p className="mt-4 text-secondary">3 sites, checked every minute, alerts by email.</p></div><Button variant="outline" size="lg">Start free</Button></div>
            <div className="grid gap-8 rounded-2xl bg-primary p-8 text-primary-foreground sm:grid-cols-2"><div className="flex flex-col justify-between gap-8"><div><h3 className="font-semibold">On call</h3><p className="mt-4 text-5xl font-semibold">$24</p><p className="mt-2 text-sm">a month, for the whole team</p></div><Button size="lg" variant="outline" className="border-primary-foreground bg-primary-foreground text-primary hover:bg-primary-foreground/90 hover:text-primary">Try it for 14 days</Button></div><ul className="space-y-3 self-center text-sm">{["50 sites, every 10 seconds", "Phone calls and texts", "On-duty rota", "Status page on your domain"].map((item) => <li key={item} className="flex gap-3"><Check size={16} aria-hidden="true" className="mt-0.5 shrink-0" />{item}</li>)}</ul></div>
          </div>
        </section>

        <section id="faq" className="mx-auto grid max-w-6xl scroll-mt-16 gap-10 px-5 pb-24 lg:grid-cols-[1fr_1.6fr]"><h2 className="text-3xl font-semibold tracking-tight">Before you ask</h2><Accordion items={FAQ} defaultOpen={[0]} /></section>
      </main>
      <footer className="border-t border-border"><div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-8 text-sm text-secondary"><p>Pingdeck, 2026</p><p>All systems working</p></div></footer>
    </div>
  );
}
