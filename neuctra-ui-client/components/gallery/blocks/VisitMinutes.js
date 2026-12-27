"use client";

import { useState } from "react";

const PARTS = [
  { minutes: 5, title: "Hello", text: "We ask what bothers you, what you take, and what you never want to hear again." },
  { minutes: 12, title: "Look", text: "Photos and X-rays. They appear on the screen in front of you while we explain." },
  { minutes: 15, title: "Clean", text: "Scale and polish. Raise a hand at any time and we stop." },
  { minutes: 8, title: "Plan", text: "What needs doing, what can wait, and the price of each. You get it on paper." },
  { minutes: 5, title: "Leave", text: "Book the next step or go home and think. Nobody calls to push you." },
];
const TOTAL = PARTS.reduce((sum, part) => sum + part.minutes, 0);

export default function VisitMinutes() {
  const [open, setOpen] = useState(1);
  const before = PARTS.slice(0, open).reduce((sum, part) => sum + part.minutes, 0);
  return (
    <section id="first-visit" className="mx-auto max-w-7xl scroll-mt-17 px-4 py-3 sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <div className="flex flex-1 flex-col rounded-3xl bg-foreground p-5 text-background sm:p-10">
        <h2 className="text-balance text-4xl font-semibold leading-[1.04] tracking-tight max-sm:p-2 sm:text-5xl lg:text-6xl">Your first visit, minute by minute</h2>
        {/* Every part is as wide as it is long. The open one grows a little so its name fits. */}
        <div role="group" aria-label="Parts of the visit" className="mt-6 flex min-h-28 flex-1 gap-1.5 sm:mt-10 sm:gap-2">
          {PARTS.map((part, index) => (
            <button key={part.title} type="button" aria-pressed={index === open} onClick={() => setOpen(index)} style={{ flexGrow: part.minutes + (index === open ? 6 : 0) }} className={`flex min-w-12 basis-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl p-2 text-left transition-all duration-500 ease-out focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-background motion-reduce:transition-none sm:rounded-3xl sm:p-5 ${index === open ? "bg-primary text-primary-foreground" : "bg-background/15 hover:bg-background/25"}`}>
              <span className="text-xl font-semibold tabular-nums sm:text-3xl">{part.minutes}</span><span className="text-xs font-semibold sm:text-lg">{part.title}</span>
            </button>
          ))}
        </div>
        <div aria-live="polite" className="mt-6 grid min-h-36 content-start gap-x-10 gap-y-2 sm:mt-8 sm:min-h-18 sm:grid-cols-[auto_1fr] sm:items-baseline">
          <p className="text-2xl font-semibold tabular-nums sm:text-3xl">Minute {before} to {before + PARTS[open].minutes}</p>
          <p className="max-w-2xl text-lg leading-7 sm:text-2xl sm:leading-9">{PARTS[open].text}</p>
        </div>
        <p className="mt-4 sm:mt-6">{TOTAL} minutes in all, and we book nobody else in that time.</p>
      </div>
    </section>
  );
}
