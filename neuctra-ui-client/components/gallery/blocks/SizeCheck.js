"use client";

import { useState } from "react";
import { Slider, ToggleGroup } from "@neuctra/ui";

// Everything in this drawing is in millimetres.
const PHONES = [{ name: "Slab", w: 78, h: 163, price: 699, text: "Two hands for typing. Best for films and maps." }, { name: "Glass", w: 71, h: 147, price: 449, text: "One thumb reaches every corner." }];
const THINGS = [{ name: "Bank card", w: 54, h: 85.6, r: 3.2 }, { name: "Passport", w: 88, h: 125, r: 4 }, { name: "Jeans pocket", w: 140, h: 155, r: 14 }];
const move = "transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none";

// The controls use the ink colour, so they stay readable whatever the brand colour is.
export default function SizeCheck() {
  const [name, setName] = useState("Slab");
  const [thing, setThing] = useState("Bank card");
  const [mine, setMine] = useState(150);
  const phone = PHONES.find((item) => item.name === name);
  const other = THINGS.find((item) => item.name === thing);
  const gap = phone.h - mine;
  const floor = 180;
  return (
    <section id="size" className="@container scroll-mt-18 px-3 py-6 text-foreground sm:px-5">
      <div className="grid overflow-hidden rounded-[2.5rem] bg-muted @4xl:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-6 p-6 @4xl:p-10">
          <h2 className="max-w-lg text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">Will it fit your hand?</h2>
          <p className="max-w-md text-lg leading-7 text-secondary">Drawn to scale. Put our phone next to something you know, then set the height of the one you have now.</p>
          <div className="mt-auto grid gap-5 [--color-primary:var(--foreground)] [--primary:var(--foreground)]">
            <div><p className="mb-2 font-medium">Our phone</p><ToggleGroup aria-label="Our phone" value={name} onChange={(value) => value && setName(value)} options={PHONES.map((item) => ({ value: item.name, label: item.name }))} /></div>
            <div><p className="mb-2 font-medium">Next to a</p><div className="max-w-full overflow-x-auto"><ToggleGroup aria-label="Next to" value={thing} onChange={(value) => value && setThing(value)} options={THINGS.map((item) => ({ value: item.name, label: item.name }))} /></div></div>
            <div className="max-w-md"><p className="mb-2 flex justify-between font-medium"><span>Your phone now</span><span className="tabular-nums">{mine} mm tall</span></p><Slider aria-label="Height of your phone in millimetres" min={120} max={172} value={mine} onChange={setMine} /></div>
          </div>
        </div>
        <div className="relative m-2 flex flex-col justify-between rounded-[2.1rem] bg-primary p-6 text-primary-foreground">
          <svg viewBox="0 0 292 184" role="img" aria-label={`${phone.name} is ${phone.w} by ${phone.h} millimetres, drawn beside a ${thing.toLowerCase()} and an outline ${mine} millimetres tall`} className="w-full">
            <rect x={138} y={floor - other.h} width={other.w} height={other.h} rx={other.r} fill="currentColor" className={move} style={{ opacity: 0.22 }} />
            <g className={move}>
              <rect x={40} y={floor - phone.h} width={phone.w} height={phone.h} rx={11} fill="currentColor" className={move} />
              <rect x={43} y={floor - phone.h + 3} width={phone.w - 6} height={phone.h - 6} rx={8.5} className={`fill-primary ${move}`} style={{ opacity: 0.16 }} />
              <circle cx={40 + phone.w / 2} cy={floor - phone.h + 9} r={2.2} className={`fill-primary ${move}`} />
            </g>
            <rect x={40} y={floor - mine} width={mine * 0.482} height={mine} rx={10} fill="none" stroke="currentColor" strokeWidth={1.6} strokeDasharray="5 4" className={move} style={{ transform: "translate(-14px, 0)" }} />
            <line x1={8} x2={284} y1={floor + 1.5} y2={floor + 1.5} stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" />
          </svg>
          <p aria-live="polite" className="mt-6"><span className="block text-3xl font-semibold tracking-tight sm:text-4xl">{Math.abs(gap) < 3 ? "About the same as yours" : `${Math.abs(gap)} mm ${gap > 0 ? "taller" : "shorter"} than yours`}</span><span className="mt-1 block text-lg">{phone.text}</span></p>
        </div>
      </div>
    </section>
  );
}
