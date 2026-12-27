"use client";

import { useState } from "react";
import { Switch } from "@neuctra/ui";

const REGIONS = [
  { name: "Dublin", speed: 38, x: 455, y: 69 },
  { name: "Virginia", speed: 91, x: 255, y: 111 },
  { name: "Tokyo", speed: 164, x: 858, y: 116 },
  { name: "São Paulo", speed: 187, x: 341, y: 280 },
  { name: "Sydney", speed: 212, x: 888, y: 308 },
];
const SITE = [561, 155];
const RESULTS = {
  up: ["Up in all five regions", "Press a region to cut it off, and see when we call."],
  odd: ["Still up. Nobody is woken.", "Only one region has trouble. We ask the others first."],
  down: ["Down. Calling Eli now.", "Two or more regions agree, so this is real."],
};

// Land as a grid of dots, one hex number per row, made from Natural Earth (public domain).
const LAND = `2a807ff80000180fc0c00 1fa781fe00000447ffc600 fffd4f60fe001f81dfffffff fffffe78e0c0777fffffffff fffff040c000efffffffffec 207ff078000067fffffff820 3ffefc000c1ffffffff060 1ffffe0005fffffffff800 ffff10007fffffffff800 fffe000035c7ffffff600 fffc0000cabffffffc400 fff80000b83ffffff4800 3ff00000fc0ffffff2000 3f100001fffffffff0000 e000003ffff9fffe0000 6080007fff7e7efc0000 7cf0003fffbc3cf80000 e00007ffff010700000 200003fffd010100000 fc001ffff008000000 7f00007fe000620000 ff00007fc0002f8000 ffe0007f8000375c00 fff8003f8000180600 fff0003f8000000000 7fe0003f8000007000 3fe0007fb00000fe01 1fe0003f300003ff00 1f80003f200003ff80 3f80001e000003ff80 3f00001c000003df80 3c0000000000000702 380000000000000002`.split(" ");
const DOTS = LAND.map((row, y) => [...BigInt(`0x${row}`).toString(2).padStart(97, "0")].map((dot, x) => (dot === "1" ? `M${x * 10 + 5} ${y * 10 + 5}h0` : "")).join("")).join("");

export default function OutageMap() {
  const [cut, setCut] = useState([]);
  const down = cut.length > 1;
  const [title, note] = RESULTS[down ? "down" : cut.length ? "odd" : "up"];
  const toggle = (name) => setCut(cut.includes(name) ? cut.filter((other) => other !== name) : [...cut, name]);
  return (
    <section id="try" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="text-balance text-4xl font-bold leading-[1.02] tracking-tight text-foreground sm:text-6xl">Go on, break it</h2>
        <p className="max-w-sm leading-7 text-secondary">One region with a bad connection is not an outage. See how many it takes before the phone rings.</p>
      </div>
      <div className="mt-10 rounded-3xl bg-muted p-4 text-foreground sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-5 p-2">
          <div aria-live="polite"><p className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</p><p className="mt-1.5 text-secondary">{note}</p></div>
          <Switch label="Break the whole site" textClassName="mr-3 font-semibold" switchClassName={cut.length === REGIONS.length ? "bg-destructive!" : "bg-foreground/50!"} checked={cut.length === REGIONS.length} onCheckedChange={(on) => setCut(on ? REGIONS.map(({ name }) => name) : [])} />
        </div>
        <svg viewBox="0 0 970 345" aria-hidden="true" className="my-6 w-full overflow-visible">
          <path d={DOTS} fill="none" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" opacity=".22" />
          {REGIONS.map(({ name, x, y }) => {
            const bad = cut.includes(name);
            return (
              <g key={name}>
                <path d={`M${x} ${y}Q${(x + SITE[0]) / 2} ${Math.min(y, SITE[1]) - 60} ${SITE[0]} ${SITE[1]}`} pathLength="100" fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray={bad ? "38 200" : "100 200"} className={`transition-all duration-700 ease-out motion-reduce:transition-none ${bad ? "stroke-destructive" : "stroke-foreground"}`} />
                <circle cx={x} cy={y} r="10" className={`transition-colors duration-300 ${bad ? "fill-destructive" : "fill-foreground"}`} />
                <text x={x} y={y + 33} textAnchor="middle" className="fill-foreground text-[19px] font-semibold max-sm:text-[26px]">{name}</text>
              </g>
            );
          })}
          <circle cx={SITE[0]} cy={SITE[1]} className={`transition-all duration-500 motion-reduce:transition-none ${down ? "fill-destructive" : "fill-primary"}`} style={{ r: down ? 26 : 17 }} />
          <circle cx={SITE[0]} cy={SITE[1]} r="7" className="fill-background" />
        </svg>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {REGIONS.map(({ name, speed }) => {
            const bad = cut.includes(name);
            return (
              <button key={name} type="button" aria-pressed={bad} onClick={() => toggle(name)} className={`cursor-pointer rounded-2xl p-4 text-left transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary max-sm:last:col-span-2 ${bad ? "bg-destructive text-destructive-foreground" : "bg-background"}`}>
                <span className="flex items-baseline justify-between gap-1 whitespace-nowrap text-sm font-bold sm:text-base"><span><span className="sr-only">Cut off </span>{name}</span><span className="text-xs font-semibold tabular-nums">{bad ? "Failed" : `${speed} ms`}</span></span>
                <span aria-hidden="true" className="mt-4 flex h-8 items-end gap-[3px]">{Array.from({ length: 18 }, (_, bar) => <span key={bar} className="h-full flex-1 origin-bottom rounded-full bg-current transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `scaleY(${bad ? (bar > 10 ? 1 : 0.25) : 0.35 + ((bar * 7 + speed) % 40) / 80})`, transitionDelay: `${bar * 15}ms` }} />)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
