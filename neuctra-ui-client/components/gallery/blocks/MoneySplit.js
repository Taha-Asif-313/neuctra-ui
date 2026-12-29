"use client";

import { useState } from "react";

// share: dollars out of every hundred. Together they make 100.
const SPLIT = [
  { name: "Food", share: 71, text: "Bought in bulk, mostly from farms within an hour." },
  { name: "Kitchens and vans", share: 19, text: "Rent, gas, repairs and fuel." },
  { name: "Two salaries", share: 8, text: "One cook, one person who plans the shifts." },
  { name: "Office", share: 2, text: "Bank fees and stamps." },
];

export default function MoneySplit() {
  const [open, setOpen] = useState(0);
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end"><h2 className="max-w-3xl text-balance text-4xl font-bold leading-[1.02] tracking-[-0.04em] sm:text-6xl">Where one hundred dollars go</h2><p aria-live="polite" className="min-h-14 w-full max-w-sm text-lg leading-7 text-secondary lg:w-96">{SPLIT[open].text}</p></div>
      {/* Every part is as wide as its share. The small ones get enough room for their name. */}
      <div className="mt-10 flex flex-col gap-2 lg:h-96 lg:flex-row">
        {SPLIT.map(({ name, share, text }, index) => (
          <button key={name} type="button" aria-pressed={open === index} aria-label={`${name}, ${share} dollars. ${text}`} onClick={() => setOpen(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(index)} style={{ flexGrow: Math.max(share, 11) }} className={`flex min-h-24 cursor-pointer flex-col justify-between rounded-3xl p-5 text-left transition-colors duration-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground lg:min-w-0 lg:basis-0 lg:p-7 ${open === index ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
            <span className="text-lg font-semibold leading-6">{name}</span><span className={`font-bold leading-none tracking-[-0.06em] tabular-nums ${index ? "text-5xl lg:text-6xl" : "text-7xl lg:text-[11rem]"}`}>{share}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
