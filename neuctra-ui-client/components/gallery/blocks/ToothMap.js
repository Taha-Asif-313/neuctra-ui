"use client";

import { useState } from "react";

// Counted from the middle of the mouth to the back, the same on both sides.
const KINDS = [
  { teeth: [1, 2], name: "Front tooth", job: "Cuts food, and does most of the smiling.", age: "6 to 9 years", tip: "A small chip here can often be fixed in one visit." },
  { teeth: [3], name: "Eye tooth", job: "Holds and tears. It has the longest root of all.", age: "9 to 12 years", tip: "A worn, flat tip can mean you grind your teeth at night." },
  { teeth: [4, 5], name: "Small back tooth", job: "Crushes food before it moves further back.", age: "10 to 12 years", tip: "Floss here. Two of these touch, and a brush cannot reach between them." },
  { teeth: [6, 7], name: "Large back tooth", job: "Does the heavy chewing.", age: "6 to 13 years", tip: "The deep grooves catch food. We can seal them for children." },
  { teeth: [8], name: "Wisdom tooth", job: "Extra help for chewing, if there is room for it.", age: "17 to 25 years, or never", tip: "If it does not hurt and you can clean it, it can usually stay." },
];
const SIZES = [0, 6.6, 5.8, 6, 6, 6, 6.6, 6.6, 6.2]; // width in % of the map, by place. Wider ones overlap on a phone.

// 32 teeth on an oval, starting at the left and going over the top.
const TEETH = Array.from({ length: 32 }, (_, index) => {
  const angle = Math.PI + ((index + 0.5) / 32) * Math.PI * 2;
  const upper = index < 16;
  const place = Math.floor(Math.abs((index % 16) - 7.5) + 1);
  // You look at the mouth from the front, so its right side is on your left.
  const side = upper === index % 16 < 8 ? "right" : "left";
  return { index, place, label: `${upper ? "upper" : "lower"} ${side}`, x: +(50 + Math.cos(angle) * 44).toFixed(2), y: +(50 + Math.sin(angle) * 45).toFixed(2) };
});
const kindOf = (place) => KINDS.findIndex(({ teeth }) => teeth.includes(place));

export default function ToothMap() {
  const [chosen, setChosen] = useState(12);
  const kind = kindOf(TEETH[chosen].place);
  const { name, job, age, tip } = KINDS[kind];
  return (
    <section className="mx-auto max-w-7xl px-4 py-3 text-foreground sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <div className="grid flex-1 content-center items-center gap-2 rounded-3xl bg-muted p-2 sm:gap-10 sm:p-8 lg:grid-cols-2">
        <div className="relative mx-auto aspect-square w-full max-w-[clamp(17.5rem,calc(100svh-24rem),28rem)] lg:aspect-[4/5] lg:max-w-[min(26rem,calc((100svh-12.5rem)*0.8))]">
          {TEETH.map(({ index, place, label, x, y }) => (
            <button key={index} type="button" aria-pressed={index === chosen} aria-label={`${KINDS[kindOf(place)].name}, ${label}`} onClick={() => setChosen(index)} style={{ left: `${x}%`, top: `${y}%`, width: `${SIZES[place]}%` }} className={`absolute aspect-square -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-[38%] transition-all duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none ${index === chosen ? "z-10 bg-primary sm:scale-[1.4]" : kindOf(place) === kind ? "bg-foreground sm:scale-[1.2]" : "bg-background sm:scale-[1.2] sm:hover:scale-[1.35]"}`} />
          ))}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-content-center text-center"><p className="text-6xl font-semibold tabular-nums tracking-tight sm:text-7xl">{TEETH[chosen].place}</p><p className="mt-1 max-w-32 text-sm leading-5">from the middle to the back</p></div>
        </div>
        <div>
          <h2 className="text-balance text-3xl font-semibold leading-[1.04] tracking-tight sm:text-5xl">Press a tooth</h2>
          <div aria-live="polite" className="mt-2 rounded-2xl bg-background p-4 sm:mt-6 sm:rounded-3xl sm:p-7">
            <h3 className="text-xl sm:text-3xl font-semibold tracking-tight">{name}</h3>
            <p className="font-medium text-secondary first-letter:uppercase">{TEETH[chosen].label}</p>
            <p className="mt-2 leading-6 sm:mt-4 sm:text-lg sm:leading-7">{job}</p>
            <p className="mt-1 leading-6 sm:mt-3 sm:text-lg sm:leading-7">{tip}</p>
            <p className="mt-2 font-medium sm:mt-5 sm:inline-block sm:rounded-full sm:bg-muted sm:px-4 sm:py-2"><span>Comes through at </span><span>{age}</span></p>
          </div>
        </div>
      </div>
    </section>
  );
}
