"use client";

import { useState } from "react";
import { Switch, ToggleGroup } from "@neuctra/ui";

const PLACES = [
  { name: "Bus", level: 78, seed: 3, text: "The engine goes. You still hear your stop, just." },
  { name: "Cafe", level: 70, seed: 7, text: "Cups and chairs go. Voices drop to a murmur." },
  { name: "Plane", level: 84, seed: 5, text: "The long low roar is what these do best." },
  { name: "Office", level: 62, seed: 11, text: "Fans and keyboards go. The person next to you does not." },
];
const CUT = 30; // decibels taken away
const BARS = Array.from({ length: 44 }, (_, index) => index);
const height = (index, { level, seed }) => (0.35 + 0.65 * Math.abs(Math.sin(index * seed * 0.37) * Math.cos(index * 0.21 + seed))) * (level - 40) * 2.2;

// The controls use the ink colour, so they stay readable whatever the brand colour is.
export default function QuietSwitch() {
  const [name, setName] = useState("Bus");
  const [quiet, setQuiet] = useState(false);
  const place = PLACES.find((item) => item.name === name);
  return (
    <section id="quiet" className="@container scroll-mt-18 px-3 py-6 sm:px-5">
      <div className="grid gap-3 @4xl:grid-cols-[1fr_1.5fr]">
        <div className="relative min-h-80 overflow-hidden rounded-[2.5rem]">
          <img src="/gallery/photos/store-listen.webp" alt="A man in red headphones looking to the side" width={1500} height={844} loading="lazy" className={`absolute inset-0 size-full object-cover object-[42%_50%] transition-transform duration-1000 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${quiet ? "scale-110" : ""}`} />
        </div>
        <div className="flex flex-col justify-between gap-8 rounded-[2.5rem] bg-foreground p-6 text-background @4xl:p-10">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <h2 className="max-w-md text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">Turn the {name.toLowerCase()} off</h2>
            <div className="rounded-full bg-background px-5 py-3 text-foreground [--color-primary:var(--foreground)] [--primary:var(--foreground)]"><Switch label="Quiet mode" checked={quiet} onCheckedChange={setQuiet} labelClassName="gap-3!" textClassName="text-base! font-semibold! text-foreground!" /></div>
          </div>
          <div aria-hidden="true" className="flex h-40 items-center justify-between gap-[3px] sm:h-52 sm:gap-1.5">
            {BARS.map((index) => <span key={index} className={`h-full flex-1 rounded-full transition-[scale,background-color] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${quiet ? "bg-primary" : "bg-background"} ${index % 2 ? "max-sm:hidden" : ""}`} style={{ scale: `1 ${Math.max(0.04, (height(index, place) / 100) * (quiet ? 0.16 : 1)).toFixed(3)}`, transitionDelay: `${index * 9}ms` }} />)}
          </div>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <p aria-live="polite" className="max-w-sm"><span className="block text-5xl font-semibold tabular-nums tracking-tight">{quiet ? place.level - CUT : place.level} dB</span><span className="mt-2 block text-lg leading-7">{quiet ? place.text : `That is a normal ${name.toLowerCase()}. Switch on quiet mode in Hush.`}</span></p>
            <div className="max-w-full overflow-x-auto rounded-2xl bg-background p-1.5 text-foreground [--color-primary:var(--foreground)] [--primary:var(--foreground)]"><ToggleGroup aria-label="Place" value={name} onChange={(value) => value && setName(value)} options={PLACES.map((item) => ({ value: item.name, label: item.name }))} /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
