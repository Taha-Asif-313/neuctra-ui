"use client";

import { useState } from "react";
import { Slider } from "@neuctra/ui";

const money = (value) => `$${Math.round(value).toLocaleString("en-US")}`;

export default function CostBars() {
  const [sales, setSales] = useState(600);
  const [minutes, setMinutes] = useState(40);
  const rows = [
    { name: "A customer writes to you", minutes },
    { name: "A check every five minutes", minutes: 5 },
    { name: "Pingdeck", minutes: 0.5, ours: true },
  ];
  const most = Math.max(...rows.map((row) => row.minutes));
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-3 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col justify-between gap-10 rounded-3xl bg-muted p-7 text-foreground sm:p-10">
          <div><h2 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">Do the sums with your own numbers</h2><p className="mt-4 leading-7 text-secondary">Sales lost before anybody on your team knows, in the worst case.</p></div>
          <div className="space-y-8">
            <Slider label="Your sales in one hour" min={50} max={5000} step={50} value={sales} onChange={setSales} showValue formatValue={money} />
            <Slider label="Minutes until a customer tells you" min={5} max={120} step={5} value={minutes} onChange={setMinutes} showValue />
          </div>
        </div>
        <ul className="flex flex-col justify-between gap-8 rounded-3xl bg-foreground p-7 text-background sm:p-10">
          {rows.map((row) => (
            <li key={row.name}>
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1"><p className="font-bold"><span>{row.name}</span><span className="block text-sm font-medium">{row.minutes < 1 ? `${row.minutes * 60} seconds` : `${row.minutes} minutes`}</span></p><p className={`font-bold tabular-nums tracking-tight ${row.ours ? "text-5xl sm:text-6xl" : "text-3xl"}`}>{money((sales / 60) * row.minutes)}</p></div>
              <div className="mt-4 h-9 overflow-hidden rounded-full bg-background/15"><div style={{ width: `${Math.max(3, (row.minutes / most) * 100)}%` }} className={`h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${row.ours ? "bg-primary" : "bg-background"}`} /></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
