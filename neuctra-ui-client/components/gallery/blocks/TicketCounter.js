"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";
import { Minus, Plus, Ticket } from "lucide-react";

const TICKETS = [
  { name: "Both days", price: 320, text: "All talks, one workshop, two lunches, the dinner" },
  { name: "One day", price: 190, text: "Thursday or Friday, with lunch" },
  { name: "Student", price: 60, text: "Both days. Bring your card, not your excuse" },
];
const MOST = 9;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export default function TicketCounter() {
  const [counts, setCounts] = useState(TICKETS.map((_, index) => (index ? 0 : 1)));
  const total = TICKETS.reduce((sum, { price }, index) => sum + price * counts[index], 0);
  const many = counts.reduce((sum, count) => sum + count, 0);
  const change = (place, by) => setCounts(counts.map((count, index) => (index === place ? count + by : count)));
  return (
    <section className="mx-auto max-w-7xl px-3 py-16 sm:px-6 sm:py-20">
      <div className="rounded-3xl bg-primary p-3 pt-10 text-primary-foreground sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4 px-3 sm:px-0"><h2 className="text-5xl font-extrabold leading-none tracking-[-0.045em] sm:text-7xl">Tickets</h2><p className="text-lg font-semibold">17 and 18 September</p></div>
        <ul className="mt-8 grid gap-3">
          {TICKETS.map(({ name, price, text }, index) => (
            <li key={name} className="relative grid items-center gap-5 rounded-3xl bg-background p-6 text-foreground sm:grid-cols-[1fr_auto_auto] sm:gap-10 sm:px-12 sm:py-7">
              {/* The two bites a real ticket has. */}
              <span aria-hidden="true" className="absolute -left-4 top-1/2 size-8 -translate-y-1/2 rounded-full bg-primary" /><span aria-hidden="true" className="absolute -right-4 top-1/2 size-8 -translate-y-1/2 rounded-full bg-primary" />
              <div><h3 className="text-3xl font-bold tracking-tight">{name}</h3><p className="mt-1 text-secondary">{text}</p></div>
              <p className="text-5xl font-extrabold tabular-nums tracking-[-0.05em]">${price}</p>
              <div role="group" aria-label={`${name} tickets`} className="flex items-center gap-2"><button type="button" aria-label={`One ${name} ticket less`} disabled={!counts[index]} onClick={() => change(index, -1)} className={`grid size-12 cursor-pointer place-items-center rounded-full bg-muted disabled:cursor-default disabled:opacity-40 ${focus}`}><Minus size={18} aria-hidden="true" /></button><output className="w-8 text-center text-2xl font-bold tabular-nums">{counts[index]}</output><button type="button" aria-label={`One ${name} ticket more`} disabled={counts[index] >= MOST} onClick={() => change(index, 1)} className={`grid size-12 cursor-pointer place-items-center rounded-full bg-foreground text-background disabled:cursor-default disabled:opacity-40 ${focus}`}><Plus size={18} aria-hidden="true" /></button></div>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-5 px-3 pb-3 sm:px-0 sm:pb-0"><p aria-live="polite" className="text-xl font-semibold">{many === 1 ? "1 ticket" : `${many} tickets`}<span className="ml-4 text-5xl font-extrabold tabular-nums tracking-tight">${total.toLocaleString("en-US")}</span></p><Button size="lg" disabled={!many} className="rounded-full bg-background text-foreground hover:bg-background/90" iconBefore={<Ticket size={19} aria-hidden="true" />}>{many ? "Continue" : "Pick a ticket first"}</Button></div>
      </div>
    </section>
  );
}
