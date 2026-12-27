"use client";

import { useState } from "react";
import { Mail, MessageCircle, MessageSquareText, Newspaper, PanelsTopLeft, PhoneCall } from "lucide-react";

// "to" holds the places in CHANNELS that hear about the problem, counted from 0.
const PROBLEMS = [
  { label: "Site is down", to: [0, 1, 2] },
  { label: "Site is slow", to: [3, 5] },
  { label: "Certificate runs out", to: [4, 5] },
];
const CHANNELS = [
  { label: "Phone call", icon: PhoneCall },
  { label: "Text message", icon: MessageSquareText },
  { label: "Status page", icon: PanelsTopLeft },
  { label: "Team chat", icon: MessageCircle },
  { label: "Email", icon: Mail },
  { label: "Morning summary", icon: Newspaper },
];
const ROW = 76; // one channel with its gap, in px
const HEIGHT = CHANNELS.length * ROW - 12;
const channelY = (index) => index * ROW + 32;
const problemY = (index) => (HEIGHT / PROBLEMS.length) * (index + 0.5);

export default function AlertRoutes() {
  const [chosen, setChosen] = useState(0);
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="rounded-3xl bg-muted p-4 text-foreground sm:p-12">
        <h2 className="max-w-3xl text-balance text-4xl font-bold leading-[1.02] tracking-tight max-sm:p-2 sm:text-6xl">Loud when it matters, quiet when it can wait</h2>
        <div className="mt-8 grid grid-cols-[1fr_2.5rem_1fr] grid-rows-1 sm:mt-14 sm:grid-cols-[1fr_1.1fr_1fr]" style={{ height: HEIGHT }}>
          <div role="group" aria-label="Problem" className="flex flex-col justify-around">
            {PROBLEMS.map(({ label }, index) => <button key={label} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)} className={`min-h-16 cursor-pointer rounded-2xl px-3 py-3 text-left text-sm font-bold leading-5 transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-6 sm:text-lg ${index === chosen ? "bg-foreground text-background" : "bg-background"}`}>{label}</button>)}
          </div>
          <svg viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true" className="size-full overflow-visible">
            {PROBLEMS.map(({ to }, index) => (
              <g key={index} className={`motion-reduce:transition-none ${index === chosen ? "transition-[clip-path] duration-700 ease-out [clip-path:inset(-4px_0_-4px_0)]" : "[clip-path:inset(-4px_100%_-4px_0)]"}`}>
                {to.map((channel) => <path key={channel} d={`M0 ${problemY(index)}C50 ${problemY(index)} 50 ${channelY(channel)} 100 ${channelY(channel)}`} fill="none" strokeWidth="4" vectorEffect="non-scaling-stroke" className="stroke-primary" />)}
              </g>
            ))}
          </svg>
          <ul aria-live="polite" className="flex flex-col gap-3">
            {CHANNELS.map(({ label, icon: Icon }, index) => {
              const on = PROBLEMS[chosen].to.includes(index);
              return <li key={label} className={`flex h-16 items-center gap-2 rounded-2xl px-3 text-sm font-bold leading-4 transition-all duration-500 motion-reduce:transition-none sm:gap-4 sm:px-6 sm:text-base ${on ? "bg-foreground text-background delay-300" : "scale-95 bg-background"}`}><Icon size={19} aria-hidden="true" className="shrink-0" /><span>{label}</span>{on && <span className="sr-only">, used</span>}</li>;
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
