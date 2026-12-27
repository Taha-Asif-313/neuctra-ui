"use client";

import { useEffect, useState } from "react";
import { Button } from "@neuctra/ui";
import { Play } from "lucide-react";

const TOTAL = 30;
const MOMENTS = [
  { at: 0, title: "A check fails", text: "Dublin asks for your home page and gets an error. Nobody is woken for one bad answer." },
  { at: 10, title: "A second region agrees", text: "Virginia tries the same page. It fails there too, so the network in Dublin is not to blame." },
  { at: 25, title: "One phone rings", text: "The person on duty gets a call that says what broke, where, and since when." },
  { at: 30, title: "Customers can read why", text: "Your status page changes by itself, so your inbox stays quiet while you work." },
];

export default function SecondsDial() {
  const [second, setSecond] = useState(10);
  const [playing, setPlaying] = useState(false);
  const active = MOMENTS.findLastIndex(({ at }) => at <= second);

  // Three times faster than life, and it stops by itself at the end.
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => (second < TOTAL ? setSecond(second + 1) : setPlaying(false)), 330);
    return () => clearTimeout(timer);
  }, [playing, second]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="flex flex-col gap-8">
          <h2 className="text-balance text-4xl font-bold leading-[1.02] tracking-tight text-foreground sm:text-6xl">The first thirty seconds</h2>
          <div className="flex flex-1 flex-col items-center justify-center gap-8 rounded-3xl bg-foreground p-8 text-background">
            <div className="relative w-56 sm:w-72">
              <svg viewBox="0 0 200 200" aria-hidden="true" className="-rotate-90">
                {Array.from({ length: TOTAL }, (_, tick) => <path key={tick} d="M100 6V17" transform={`rotate(${(tick * 360) / TOTAL} 100 100)`} stroke="currentColor" strokeOpacity={tick < second ? 1 : 0.35} strokeWidth="3" strokeLinecap="round" />)}
                <circle cx="100" cy="100" r="74" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="14" />
                <circle cx="100" cy="100" r="74" pathLength={TOTAL} fill="none" strokeWidth="14" strokeDasharray={`${second} 100`} className="stroke-primary transition-all duration-300 ease-linear motion-reduce:transition-none" />
              </svg>
              <span className="absolute inset-0 grid place-items-center text-7xl font-bold tabular-nums tracking-tight sm:text-8xl">{second}</span>
            </div>
            <Button size="lg" className="rounded-full" disabled={playing} iconBefore={<Play size={17} aria-hidden="true" />} onClick={() => { setSecond(0); setPlaying(true); }}>Play the 30 seconds</Button>
          </div>
        </div>
        <ol className="grid gap-3">
          {MOMENTS.map((moment, index) => (
            <li key={moment.title}>
              <button type="button" aria-current={index === active ? "step" : undefined} onClick={() => { setPlaying(false); setSecond(moment.at); }} className={`flex size-full cursor-pointer gap-5 rounded-3xl p-6 text-left transition-colors duration-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-7 ${index === active ? "bg-foreground text-background" : "bg-muted text-foreground"}`}>
                <span className="w-14 shrink-0 whitespace-nowrap text-2xl font-bold tabular-nums">{moment.at} s</span>
                <span><span className="block text-2xl font-bold tracking-tight">{moment.title}</span><span className="mt-2 block leading-7">{moment.text}</span></span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
