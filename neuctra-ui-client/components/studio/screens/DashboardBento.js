"use client";

import { ActivityHeatmap, Avatar, Progress, Sparkline } from "@neuctra/ui";

const DAYS = Array.from({ length: 280 }, (_, i) => ({ date: new Date(Date.UTC(2026, 1, 24 + i)).toISOString().slice(0, 10), count: (i * 5) % 7 === 0 ? 0 : (i * 3) % 8 }));
const tile = "flex flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6";
const label = "text-sm text-secondary";

export default function DashboardBento() {
  return (
    <main className="min-h-dvh bg-background p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Good morning, Tom</h1>
        <p className={label}>Ekberg Cycles, week 20</p>
      </header>
      <div className="grid auto-rows-[minmax(10rem,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <section className={`${tile} sm:col-span-2 lg:row-span-2`}>
          <div><h2 className={label}>Workshop income this month</h2><p className="mt-2 text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">$18,420</p></div>
          <Sparkline responsive fill height={170} showLastPoint data={[6, 7, 6.5, 9, 8, 11, 10, 13, 12, 15, 16, 18.4]} ariaLabel="Income rising through the month" />
        </section>
        <section className={tile}><h2 className={label}>Repairs on the stand</h2><p className="text-5xl font-semibold text-foreground">11</p></section>
        <section className={`${tile} bg-primary/10`}><h2 className={label}>Ready to collect</h2><p className="text-5xl font-semibold text-primary">4</p></section>
        <section className={`${tile} sm:col-span-2`}>
          <h2 className={label}>Parts running low</h2>
          <div className="space-y-4">{[["Brake pads", 18], ["Inner tubes 700c", 34]].map(([part, left]) => <div key={part}><p className="mb-1.5 text-sm font-medium text-foreground">{part}</p><Progress label={part} value={left} showValue size="sm" /></div>)}</div>
        </section>
        <section className={`${tile} overflow-x-auto sm:col-span-2 lg:col-span-3`}><h2 className={label}>Jobs finished per day</h2><ActivityHeatmap data={DAYS} weeks={40} endDate="2026-11-30" showLegend={false} /></section>
        <section className={`${tile} sm:col-span-2 lg:col-span-1`}>
          <h2 className={label}>On shift</h2>
          <ul className="space-y-3">{[["Mia", "MK"], ["Jonas", "JL"]].map(([name, short]) => <li key={name} className="flex items-center gap-3 text-foreground"><Avatar fallback={short} size="sm" isOnline alt="" />{name}</li>)}</ul>
        </section>
      </div>
    </main>
  );
}
