"use client";

import { useState } from "react";
import { ToggleGroup } from "@neuctra/ui";

const DAYS = 45;
const VIEWS = {
  good: { label: "A normal day", message: "Everything works", broken: -1 },
  bad: { label: "A bad night", message: "Paying does not work right now. We are fixing it.", broken: 1 }, // broken: which part, counted from 0
};
const PARTS = ["Website", "Checkout", "Emails"];

export default function StatusBoard() {
  const [view, setView] = useState("good");
  const { message, broken } = VIEWS[view];
  return (
    <section id="status" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-3 lg:grid-cols-[1fr_1.3fr]">
        <img src="/gallery/photos/shop-till.webp" alt="A shop owner smiling at the till while a customer pays by card" width={1000} height={667} loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover object-[60%_center] lg:aspect-auto lg:h-full" />
        <div className="rounded-3xl bg-foreground p-5 text-background sm:p-10">
          <h2 className="text-balance text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl">Say it before they ask</h2>
          <p className="mt-4 max-w-lg leading-7">A status page on your own domain. It updates itself when a check fails, in words your customers understand.</p>
          <ToggleGroup aria-label="Show the page on" value={view} onChange={(value) => value && setView(value)} options={Object.entries(VIEWS).map(([value, { label }]) => ({ value, label }))} className="mt-7 w-fit rounded-full border-0 bg-background/15 p-1" itemClassName="rounded-full border-0 px-5 font-semibold text-background! hover:bg-background/10 aria-pressed:bg-background! aria-pressed:text-foreground!" />
          <div className="mt-4 rounded-2xl bg-background p-5 text-foreground sm:p-7">
            <p aria-live="polite" className={`rounded-xl p-4 font-bold transition-colors duration-500 ${broken < 0 ? "bg-muted" : "bg-destructive text-destructive-foreground"}`}>{message}</p>
            <ul className="mt-6 space-y-6">
              {PARTS.map((part, row) => (
                <li key={part}>
                  <p className="flex justify-between text-sm font-bold"><span>{part}</span><span>{row === broken ? "Not working" : "Working"}</span></p>
                  <span aria-hidden="true" className="mt-2.5 flex h-9 items-center gap-[3px]">{Array.from({ length: DAYS }, (_, day) => <span key={day} className={`flex-1 rounded-full transition-all duration-500 motion-reduce:transition-none ${day < 20 ? "max-sm:hidden" : ""} ${row === broken && day === DAYS - 1 ? "h-1/2 bg-destructive" : "h-full bg-primary"}`} />)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-secondary">Sample data for the last 45 days</p>
          </div>
        </div>
      </div>
    </section>
  );
}
