"use client";

import { useState } from "react";
import { Slider } from "@neuctra/ui";

const LISTS = [
  { name: "Visits", fees: [["First visit, 45 minutes", 110], ["Check-up and clean", 85], ["Same-day visit for pain", 60], ["Child under six", 0]] },
  { name: "Repair", fees: [["White filling, small", 140], ["White filling, large", 210], ["Crown", 890], ["Root treatment", 640]] },
  { name: "Look", fees: [["Whitening at home", 260], ["Bonding, one tooth", 180], ["Clear aligners", 2400], ["Retainer", 150]] },
];
const money = (value) => (value ? `$${value.toLocaleString("en-US")}` : "Free");

export default function FeeTabs() {
  const [open, setOpen] = useState(0);
  const [bill, setBill] = useState(890);
  const [months, setMonths] = useState(6);
  return (
    <section id="fees" className="mx-auto max-w-7xl scroll-mt-17 px-4 py-3 text-foreground sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <h2 className="text-balance text-4xl font-semibold leading-[1.04] tracking-tight sm:text-6xl">No surprise at the desk</h2>
      <div className="mt-4 grid flex-1 grid-rows-[1fr_auto] gap-2 sm:mt-8 sm:gap-3 lg:grid-cols-[1.4fr_1fr] lg:grid-rows-1">
        <div className="flex flex-col rounded-3xl bg-muted p-2 sm:p-3">
          <div role="group" aria-label="Price list" className="flex gap-1">{LISTS.map(({ name }, index) => <button key={name} type="button" aria-pressed={index === open} onClick={() => setOpen(index)} className={`min-h-11 flex-1 cursor-pointer rounded-2xl px-3 font-semibold transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-primary ${index === open ? "bg-foreground text-background" : "hover:text-primary"}`}>{name}</button>)}</div>
          <dl className="mt-2 grid flex-1 gap-1.5 sm:gap-2">{LISTS[open].fees.map(([name, fee]) => <div key={name} className="flex items-center justify-between gap-4 rounded-2xl bg-background px-4 py-2 sm:px-6"><dt className="sm:text-lg">{name}</dt><dd className="text-lg font-semibold tabular-nums tracking-tight sm:text-2xl">{money(fee)}</dd></div>)}</dl>
        </div>
        <div className="flex flex-col justify-between gap-3 rounded-3xl bg-foreground p-4 text-background sm:gap-5 sm:p-7">
          <div className="max-sm:flex max-sm:flex-wrap max-sm:items-baseline max-sm:gap-x-2"><h3 className="w-full font-semibold tracking-tight sm:text-2xl">Spread it, no interest</h3><p className="text-4xl sm:mt-3 sm:text-6xl font-semibold tabular-nums tracking-tight">${Math.ceil(bill / months).toLocaleString("en-US")}</p><p className="sm:mt-1 sm:text-lg">a month, for {months} months</p></div>
          {/* One block for every month. */}
          <div aria-hidden="true" className="flex h-10 gap-1.5 max-sm:hidden">{Array.from({ length: 12 }, (_, index) => <span key={index} className={`flex-1 rounded-lg transition-all duration-500 ease-out motion-reduce:transition-none ${index < months ? "bg-primary" : "scale-y-50 bg-background/20"}`} />)}</div>
          <div className="space-y-3 rounded-2xl bg-background p-4 sm:space-y-5 sm:p-5 text-foreground">
            <Slider label="The bill" min={200} max={4000} step={10} value={bill} onChange={setBill} showValue formatValue={money} />
            <Slider label="Months" min={2} max={12} step={1} value={months} onChange={setMonths} showValue />
          </div>
        </div>
      </div>
    </section>
  );
}
