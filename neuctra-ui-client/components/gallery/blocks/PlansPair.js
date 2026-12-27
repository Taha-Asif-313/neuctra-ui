"use client";

import { useState } from "react";
import { Button, ToggleGroup } from "@neuctra/ui";
import { Check } from "lucide-react";

// "month" is the price paid monthly, "year" the price for one month when paid yearly.
const PLANS = [
  { name: "Side project", month: 0, year: 0, text: "For the site you run in the evenings.", items: ["3 sites", "A check every minute", "Alerts by email", "Raw data as CSV"], action: "Start free" },
  { name: "On call", month: 24, year: 19, text: "For the site that pays the bills. One price for the whole team.", items: ["50 sites", "A check every 10 seconds", "Phone calls and texts", "On-duty rota", "Status page on your domain", "Raw data as CSV"], action: "Try it for 14 days", main: true },
];

export default function PlansPair() {
  const [billing, setBilling] = useState("month");
  const yearly = billing === "year";
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-2xl text-balance text-4xl font-bold leading-[1.02] tracking-tight text-foreground sm:text-6xl">Two plans. Both keep watch.</h2>
        <ToggleGroup aria-label="Billing" value={billing} onChange={(value) => value && setBilling(value)} options={[{ value: "month", label: "Monthly" }, { value: "year", label: "Yearly" }]} className="rounded-full border-0 bg-muted p-1" itemClassName="rounded-full border-0 px-5 font-semibold text-foreground! aria-pressed:bg-foreground! aria-pressed:text-background!" />
      </div>
      <div className="mt-10 grid gap-3 md:grid-cols-[1fr_1.5fr]">
        {PLANS.map((plan) => (
          <div key={plan.name} className={`flex flex-col gap-8 rounded-3xl p-7 sm:p-10 ${plan.main ? "bg-foreground text-background" : "bg-muted text-foreground"}`}>
            <div><h3 className="text-2xl font-bold tracking-tight">{plan.name}</h3><p className="mt-2 max-w-sm leading-7">{plan.text}</p></div>
            <div className="flex items-end gap-3">
              <p className="sr-only" aria-live="polite">${yearly ? plan.year : plan.month}</p>
              {/* Both prices sit in one strip that slides. */}
              <p aria-hidden="true" className="h-[1em] overflow-hidden text-7xl font-bold leading-none tracking-tighter tabular-nums sm:text-8xl"><span className={`block transition-transform duration-500 ease-out motion-reduce:transition-none ${yearly ? "-translate-y-1/2" : ""}`}><span className="block h-[1em]">${plan.month}</span><span className="block h-[1em]">${plan.year}</span></span></p>
              <p className="pb-1 font-medium leading-5">{plan.month ? (yearly ? "a month, paid yearly" : "a month, paid monthly") : "for good"}</p>
            </div>
            <ul className={`grid flex-1 content-start gap-3 ${plan.main ? "sm:grid-cols-2" : ""}`}>{plan.items.map((item) => <li key={item} className="flex gap-3 font-medium"><Check size={20} aria-hidden="true" className="mt-0.5 shrink-0" /><span>{item}</span></li>)}</ul>
            <Button size="lg" fullWidth className={`rounded-full ${plan.main ? "" : "bg-background text-foreground hover:bg-background/70"}`}>{plan.action}</Button>
          </div>
        ))}
      </div>
    </section>
  );
}
