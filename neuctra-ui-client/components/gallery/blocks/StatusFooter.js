"use client";

import { useState } from "react";

const COLUMNS = [["Product", ["Queues", "Schedules", "Webhooks", "Pricing"]], ["Build", ["Quick start", "API", "Libraries", "Examples"]], ["Company", ["About", "Security", "Changelog", "Contact"]]];
// Sample data: minutes of trouble on each of the last 60 days. Replace it with your own status feed.
const DAYS = Array.from({ length: 60 }, (_, index) => ({ 14: 22, 37: 6, 38: 41 })[index] ?? 0);
const name = (index) => (index === DAYS.length - 1 ? "Today" : index === DAYS.length - 2 ? "Yesterday" : `${DAYS.length - 1 - index} days ago`);

/** Sixty days of service as sixty bars. Visitors run along them and read each day. */
export default function StatusFooter() {
  const [day, setDay] = useState(DAYS.length - 1);
  const bad = DAYS[day];
  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="text-2xl font-semibold tracking-tight">Service, last 60 days</h2><p aria-live="polite" className="text-lg"><span className="font-semibold">{name(day)}:</span> {bad ? `${bad} minutes of trouble` : "no trouble"}</p></div>
        <div className="relative mt-5 rounded has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-primary">
          <div aria-hidden="true" className="flex h-20 items-end gap-[2px] sm:gap-1">
            {DAYS.map((minutes, index) => <span key={index} style={{ height: index === day ? "100%" : minutes ? "82%" : "62%" }} className={`flex-1 rounded-sm transition-[height] duration-200 motion-reduce:transition-none ${minutes ? "bg-foreground" : "bg-primary"}`} />)}
          </div>
          <input type="range" min={0} max={DAYS.length - 1} value={day} onChange={(event) => setDay(Number(event.target.value))} onPointerMove={(event) => { const box = event.currentTarget.getBoundingClientRect(); setDay(Math.min(DAYS.length - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * DAYS.length)))); }} aria-label="Day" aria-valuetext={`${name(day)}, ${bad ? `${bad} minutes of trouble` : "no trouble"}`} className="absolute inset-0 size-full cursor-crosshair opacity-0" />
        </div>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm"><span className="flex items-center gap-2"><span className="h-4 w-1.5 rounded-sm bg-primary" />Normal</span><span className="flex items-center gap-2"><span className="h-4 w-1.5 rounded-sm bg-foreground" />Trouble</span><a href="#status" className="ml-auto py-1 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary">All incidents</a></p>
        <div className="mt-12 grid grid-cols-2 gap-8 border-t border-border pt-8 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="max-md:col-span-2"><p className="font-mono text-2xl font-bold tracking-tighter">queue/works</p><p className="mt-2 max-w-xs leading-7 text-secondary">Jobs that run once, on time, and tell you when they do not.</p></div>
          {COLUMNS.map(([title, links]) => <nav key={title} aria-label={title}><h3 className="font-semibold">{title}</h3><ul className="mt-2">{links.map((label) => <li key={label}><a href={`#${label.toLowerCase().replaceAll(" ", "-")}`} className="inline-block py-1.5 text-secondary underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">{label}</a></li>)}</ul></nav>)}
        </div>
      </div>
    </footer>
  );
}
