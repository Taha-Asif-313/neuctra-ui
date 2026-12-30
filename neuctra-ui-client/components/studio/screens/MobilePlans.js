"use client";

import { useState } from "react";
import { Button, IconButton, Switch } from "@neuctra/ui";
import { Check, X } from "lucide-react";

const PLANS = [
  { name: "Solo", month: 6, year: 58, note: "One person", gives: ["Unlimited routes", "Offline maps for one country"] },
  { name: "Pair", month: 9, year: 86, note: "Two people, two phones", gives: ["Unlimited routes", "Offline maps for every country", "See each other on the map"] },
  { name: "Club", month: 24, year: 230, note: "Up to 12 people", gives: ["Everything in Pair", "Shared calendar of walks", "Print maps at any scale"] },
];

export default function MobilePlans() {
  const [plan, setPlan] = useState(1);
  const [yearly, setYearly] = useState(true);
  const [started, setStarted] = useState(false);
  const chosen = PLANS[plan];
  const price = yearly ? `$${chosen.year} a year` : `$${chosen.month} a month`;
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background px-5 pb-6 pt-4 text-foreground">
      <IconButton variant="ghost" size="lg" aria-label="Close" className="-ml-3" icon={<X size={22} aria-hidden="true" />} />
      <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight">Choose a plan</h1>
      <p className="mt-2 leading-6 text-secondary">Free for 14 days. We email you two days before it ends.</p>
      <div className="mt-5 border-y border-border py-3"><Switch label="Pay yearly" textClassName="text-base font-medium" checked={yearly} onCheckedChange={setYearly} /><p className="text-sm text-secondary">About two months less to pay</p></div>

      <div role="radiogroup" aria-label="Plan" className="mt-5 space-y-3">
        {PLANS.map((item, index) => {
          const on = index === plan;
          return (
            <button key={item.name} type="button" role="radio" aria-checked={on} onClick={() => { setPlan(index); setStarted(false); }} className={`block w-full rounded-2xl border-2 p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
              <span className="flex items-baseline justify-between"><span className="text-lg font-semibold">{item.name}</span><span className="text-lg font-semibold tabular-nums">${yearly ? item.year : item.month}</span></span>
              <span className={`flex justify-between text-sm ${on ? "" : "text-secondary"}`}><span>{item.note}</span><span>{yearly ? "a year" : "a month"}</span></span>
              {on && <span className="mt-4 block space-y-2 border-t border-primary-foreground/30 pt-4">{item.gives.map((gift) => <span key={gift} className="flex items-center gap-2 text-sm"><Check size={16} aria-hidden="true" />{gift}</span>)}</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-auto pt-6">
        <Button size="lg" fullWidth onClick={() => setStarted(true)}>{started ? "Trial started" : `Try ${chosen.name} free`}</Button>
        <p role="status" className="mt-3 text-center text-sm text-secondary">{started ? "You can cancel in Settings at any time." : `Then ${price}. Cancel any time.`}</p>
      </div>
    </div>
  );
}
