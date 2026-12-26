"use client";

import { useState } from "react";
import { Badge, Button, Sparkline, ToggleGroup } from "@neuctra/ui";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

const RANGES = { "1W": [40, 41, 40.5, 42, 43, 42.6, 44], "1M": [36, 37, 36, 38, 39, 41, 40, 43, 44], "1Y": [21, 24, 23, 27, 30, 28, 33, 35, 34, 39, 41, 44] };
const MOVES = [["Salary", "Orbit Ltd", 3200], ["Rent", "Canal Homes", -1150], ["Groceries", "Corner Market", -64], ["Refund", "Hearth & Pine", 42]];

export default function DashboardFocus() {
  const [range, setRange] = useState("1M");
  const data = RANGES[range];
  const change = ((data.at(-1) / data[0] - 1) * 100).toFixed(1);
  return (
    <main className="mx-auto min-h-dvh max-w-5xl bg-background px-5 py-10">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h1 className="text-secondary">Everything you own</h1>
          <p className="mt-2 text-5xl font-semibold tabular-nums tracking-tight text-foreground sm:text-7xl">$44,018</p>
          <p className="mt-3"><Badge text={`Up ${change}% in ${range}`} variant="soft" /></p>
        </div>
        <ToggleGroup value={range} onChange={(value) => value && setRange(value)} options={Object.keys(RANGES).map((value) => ({ value, label: value }))} />
      </div>
      <div className="-mx-5 mt-10 border-b border-border"><Sparkline key={range} data={data} responsive fill showLastPoint height={280} ariaLabel={`Net worth over ${range}`} /></div>
      <div className="mt-10 grid gap-10 md:grid-cols-[1.6fr_1fr]">
        <section>
          <h2 className="font-semibold text-foreground">Latest moves</h2>
          <ul className="mt-4 divide-y divide-border">
            {MOVES.map(([title, who, amount]) => (
              <li key={title} className="flex items-center gap-4 py-4">
                {amount > 0 ? <ArrowDownLeft size={18} aria-hidden="true" className="text-primary" /> : <ArrowUpRight size={18} aria-hidden="true" className="text-secondary" />}
                <span className="flex-1"><span className="block text-foreground">{title}</span><span className="text-sm text-secondary">{who}</span></span>
                <span className="tabular-nums text-foreground">{amount > 0 ? "+" : "−"}${Math.abs(amount).toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-3"><h2 className="mb-1 font-semibold text-foreground">Move money</h2><Button size="lg" fullWidth>Send</Button><Button size="lg" variant="outline" fullWidth>Request</Button><Button size="lg" variant="outline" fullWidth>Move between accounts</Button></section>
      </div>
    </main>
  );
}
