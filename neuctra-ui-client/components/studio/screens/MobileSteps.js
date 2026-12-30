"use client";

import { useState } from "react";
import { Flame, MapPin, Timer } from "lucide-react";

const GOAL = 8000;
const WEEK = [
  { day: "Monday", steps: 6240, km: 4.4, minutes: 52, energy: 248 },
  { day: "Tuesday", steps: 9110, km: 6.5, minutes: 74, energy: 361 },
  { day: "Wednesday", steps: 4380, km: 3.1, minutes: 38, energy: 170 },
  { day: "Thursday", steps: 8420, km: 6, minutes: 69, energy: 334 },
  { day: "Friday", steps: 7015, km: 5, minutes: 58, energy: 279 },
  { day: "Saturday", steps: 11260, km: 8.1, minutes: 96, energy: 448 },
  { day: "Sunday", steps: 5630, km: 4, minutes: 47, energy: 221 },
];
const ROUND = 2 * Math.PI * 88;

export default function MobileSteps() {
  const [at, setAt] = useState(4);
  const today = WEEK[at];
  const left = GOAL - today.steps;
  const most = Math.max(...WEEK.map((item) => item.steps));
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background px-5 pb-6 pt-7 text-foreground">
      <h1 className="text-2xl font-semibold tracking-tight">{today.day}</h1>
      <p aria-live="polite" className="mt-1 text-secondary">{left > 0 ? `${left.toLocaleString("en-US")} steps to your goal` : "Goal reached"}</p>

      <div className="relative mx-auto my-6 size-56">
        <svg viewBox="0 0 200 200" aria-hidden="true" className="size-full -rotate-90">
          <circle className="stroke-muted" cx="100" cy="100" r="88" fill="none" strokeWidth="18" />
          <circle className="stroke-primary transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none" cx="100" cy="100" r="88" fill="none" strokeWidth="18" strokeLinecap="round" strokeDasharray={ROUND} strokeDashoffset={ROUND * (1 - Math.min(1, today.steps / GOAL))} />
        </svg>
        <p className="absolute inset-0 grid place-content-center text-center"><span className="text-4xl font-semibold tabular-nums tracking-tight">{today.steps.toLocaleString("en-US")}</span><span className="text-sm text-secondary">of {GOAL.toLocaleString("en-US")} steps</span></p>
      </div>

      <dl className="grid grid-cols-3 divide-x divide-border border-y border-border py-4 text-center">
        {[["Distance", `${today.km} km`, MapPin], ["Moving", `${today.minutes} min`, Timer], ["Energy", `${today.energy} kcal`, Flame]].map(([name, value, Icon]) => <div key={name}><dt className="flex items-center justify-center gap-1.5 text-sm text-secondary"><Icon size={15} className="text-primary" aria-hidden="true" />{name}</dt><dd className="mt-1 text-lg font-semibold tabular-nums">{value}</dd></div>)}
      </dl>

      <h2 className="mt-7 font-semibold">This week</h2>
      <div role="group" aria-label="Choose a day" className="mt-4 grid min-h-44 flex-1 grid-cols-7 gap-2">
        {WEEK.map((item, index) => (
          <button key={item.day} type="button" aria-label={`${item.day}, ${item.steps} steps`} aria-pressed={index === at} onClick={() => setAt(index)} className="group flex flex-col items-center justify-end gap-2 rounded-lg text-sm text-secondary aria-pressed:font-semibold aria-pressed:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
            <span className="flex w-full flex-1 items-end"><span style={{ height: `${(item.steps / most) * 100}%` }} className="w-full rounded-lg bg-primary/25 transition-colors group-hover:bg-primary/40 group-aria-pressed:bg-primary" /></span>
            {item.day[0]}
          </button>
        ))}
      </div>
    </div>
  );
}
