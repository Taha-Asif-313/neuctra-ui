"use client";

import { useState } from "react";
import { Button, Input } from "@neuctra/ui";
import { Heart } from "lucide-react";

const MEAL = 2.5; // what one warm meal costs
const AMOUNTS = [10, 25, 50, 100];
const CAUSES = [{ name: "Harbour Street" }, { name: "The food van" }, { name: "Saturday boxes" }, { name: "Bread school" }];

export default function GiveHero() {
  const [monthly, setMonthly] = useState(false);
  const [amount, setAmount] = useState(25);
  const [cause, setCause] = useState(0);
  const [done, setDone] = useState(false);
  const meals = Math.floor(amount / MEAL);
  const worth = `${meals} warm ${meals === 1 ? "meal" : "meals"}`;
  const chip = (on) => `min-h-11 cursor-pointer rounded-full px-4 font-semibold transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground ${on ? "bg-foreground text-background" : "bg-background text-foreground"}`;
  return (
    <section className="mx-auto max-w-7xl px-4 py-4 text-foreground sm:px-6 sm:py-6">
      <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <div className="relative min-h-[24rem] overflow-hidden rounded-3xl bg-muted">
          <img src="/gallery/photos/aid-hero.webp" alt="Two volunteers checking boxes full of vegetables" width={1800} height={1200} fetchPriority="high" className="absolute inset-0 size-full object-cover" />
          <h1 className="absolute inset-x-3 bottom-3 max-w-xl text-balance rounded-2xl bg-background p-6 text-4xl font-bold leading-[1.02] tracking-[-0.035em] sm:p-8 sm:text-6xl">Warm meals for anyone who is hungry</h1>
        </div>
        <div className="flex min-h-[35rem] flex-col justify-center rounded-3xl bg-muted p-5 sm:p-8">
          {done ? (
            <div role="status" className="text-center">
              <img src="/gallery/photos/aid-bread.webp" alt="Two hands sharing a dark loaf of bread" width={320} height={320} className="mx-auto size-40 rounded-full object-cover" />
              <p className="mt-6 text-4xl font-bold tracking-tight">Thank you!</p>
              <p className="mx-auto mt-2 max-w-xs text-lg leading-7 text-secondary">That is {worth} for {CAUSES[cause].name}. The receipt is on its way.</p>
              <Button variant="outline" className="mt-6 rounded-full" onClick={() => setDone(false)}>Give again</Button>
            </div>
          ) : (
            <form onSubmit={(event) => { event.preventDefault(); setDone(true); }} className="grid gap-5">
              <div role="group" aria-label="How often" className="grid grid-cols-2 gap-2"><button type="button" aria-pressed={!monthly} onClick={() => setMonthly(false)} className={chip(!monthly)}>Once</button><button type="button" aria-pressed={monthly} onClick={() => setMonthly(true)} className={chip(monthly)}>Every month</button></div>
              <Input label="Amount in dollars" type="number" min={1} max={5000} required value={amount || ""} onChange={(event) => setAmount(Number(event.target.value))} inputClassName="h-16 rounded-2xl! text-3xl! font-bold tabular-nums" />
              <div role="group" aria-label="Quick amounts" className="grid grid-cols-4 gap-2">{AMOUNTS.map((sum) => <button key={sum} type="button" aria-pressed={amount === sum} onClick={() => setAmount(sum)} className={chip(amount === sum)}>${sum}</button>)}</div>
              <fieldset><legend className="mb-2 font-semibold">For</legend><div className="flex flex-wrap gap-2">{CAUSES.map(({ name }, index) => <button key={name} type="button" aria-pressed={cause === index} onClick={() => setCause(index)} className={chip(cause === index)}>{name}</button>)}</div></fieldset>
              {/* One dot for every meal, up to forty. */}
              <div><p aria-live="polite" className="font-semibold">Pays for {worth}</p><div aria-hidden="true" className="mt-3 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1">{Array.from({ length: 40 }, (_, dot) => <span key={dot} style={{ transitionDelay: `${dot * 8}ms` }} className={`aspect-square rounded-full transition-[background-color,scale] duration-300 motion-reduce:transition-none ${dot < meals ? "bg-primary" : "scale-50 bg-foreground/25"}`} />)}</div></div>
              <Button type="submit" size="lg" fullWidth className="rounded-full" iconBefore={<Heart size={19} aria-hidden="true" />}>Give ${amount || 0}{monthly ? " a month" : ""}</Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
