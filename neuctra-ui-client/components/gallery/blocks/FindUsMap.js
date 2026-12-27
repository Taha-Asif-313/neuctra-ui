"use client";

import { useState } from "react";
import { Bus, Car, Footprints } from "lucide-react";

const WAYS = [
  { name: "On foot", icon: Footprints, time: "6 minutes", text: "From Central Station, walk through the park. The path ends at our door.", line: "M70 400 C130 330 150 250 250 235 S400 250 452 172" },
  { name: "By bus", icon: Bus, time: "Lines 4 and 11", text: "Get off at Library. We are the next door along, with the green step.", line: "M20 90 H300 V130 H452 V172" },
  { name: "By car", icon: Car, time: "2 free spaces", text: "Behind the building, from Mill Street. One of them is wide enough for a wheelchair.", line: "M580 400 V300 H500 V172 H452" },
];
const HOURS = [["Monday to Friday", "08:30 to 17:30"], ["Night and weekend", "Call, and we answer"]];

export default function FindUsMap() {
  const [way, setWay] = useState(0);
  return (
    <section id="find" className="mx-auto max-w-7xl scroll-mt-17 px-4 py-3 text-foreground sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <div className="grid flex-1 grid-rows-[auto_1fr] gap-2 sm:gap-3 lg:grid-cols-[1fr_1.5fr] lg:grid-rows-1">
        <div className="flex flex-col justify-between gap-3 rounded-3xl bg-muted p-5 sm:gap-10 sm:p-10">
          <div><h2 className="text-balance text-3xl font-semibold leading-[1.04] tracking-tight sm:text-5xl">Next to the library</h2><address className="mt-2 not-italic leading-7 max-sm:flex max-sm:gap-4 sm:mt-5 sm:text-lg"><span className="block">40 Park Row</span><a href="tel:+15550123" className="underline-offset-4 hover:underline">555 0123</a></address></div>
          <dl className="grid gap-1 sm:gap-4">{HOURS.map(([day, time]) => <div key={day} className="flex flex-wrap justify-between gap-x-6"><dt>{day}</dt><dd className="font-semibold tabular-nums">{time}</dd></div>)}</dl>
        </div>
        <div className="flex flex-col rounded-3xl bg-muted p-2 sm:p-3">
          <div role="group" aria-label="How you travel" className="flex gap-1">{WAYS.map(({ name, icon: Icon }, index) => <button key={name} type="button" aria-pressed={index === way} onClick={() => setWay(index)} className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl px-2 text-sm font-semibold transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-primary sm:text-base ${index === way ? "bg-foreground text-background" : "hover:text-primary"}`}><Icon size={18} aria-hidden="true" /><span>{name}</span></button>)}</div>
          <div className="relative mt-2 min-h-52 flex-1 overflow-hidden rounded-2xl bg-background sm:mt-3"><svg viewBox="0 0 640 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
            {/* Blocks of houses, the park, then the three routes. Only the chosen route is drawn. */}
            <g className="fill-muted"><rect x="30" y="-20" width="250" height="88" rx="18" /><rect x="322" y="-20" width="156" height="128" rx="18" /><rect x="522" y="-20" width="160" height="298" rx="18" /><rect x="322" y="322" width="236" height="140" rx="18" /><rect x="604" y="322" width="80" height="140" rx="18" /></g>
            <path d="M30 130Q30 112 48 112H262Q280 112 280 130V150H460Q478 150 478 168V260Q478 278 460 278H298Q280 278 280 296V460H30Z" className="fill-primary" opacity=".16" />
            {[[90, 180], [160, 160], [230, 190], [110, 290], [200, 320], [230, 400], [340, 200], [400, 245]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="13" className="fill-primary" opacity=".35" />)}
            {WAYS.map(({ name, line }, index) => <path key={name} d={line} pathLength="100" fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="100 200" strokeDashoffset={index === way ? 0 : 100} className={`stroke-foreground motion-reduce:transition-none ${index === way ? "transition-[stroke-dashoffset] duration-1000 ease-out" : "opacity-0"}`} />)}
            <g className="fill-primary"><rect x="404" y="120" width="96" height="56" rx="16" /></g><text x="452" y="155" textAnchor="middle" className="fill-primary-foreground text-[17px] font-semibold">Clinic</text>
          </svg></div>
          <div aria-live="polite" className="min-h-26 p-3 sm:min-h-20 sm:flex sm:p-4 sm:items-baseline sm:gap-6"><p className="shrink-0 text-2xl font-semibold tracking-tight">{WAYS[way].time}</p><p className="leading-6 text-secondary">{WAYS[way].text}</p></div>
        </div>
      </div>
    </section>
  );
}
