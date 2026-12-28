"use client";

import { useEffect, useState } from "react";
import { Check, ChevronRight, RotateCcw } from "lucide-react";

const COMMAND = "npx shipkit deploy";
const ADDRESS = "orbit.example.com";
const STEPS = [["Build", "14 pages"], ["Upload", "6 regions"], ["Check", "All working"]];
const LIVE = STEPS.length + 1;
const WAIT = [1700, 1050, 1050, 1250]; // milliseconds before each next step: typing, then the three steps
const CSS = `
.ship-key { animation: ship-key .35s ease-out backwards; }
@keyframes ship-key { from { opacity: 0; transform: translateY(.35em); } }
@media (prefers-reduced-motion: reduce) { .ship-key { animation: none; } }`;
const EASE = "duration-1000 ease-[cubic-bezier(.65,0,.15,1)] motion-reduce:transition-none";

export default function TerminalHero() {
  const [step, setStep] = useState(0); // 0 types the command, 1 to 3 run it, LIVE shows the site
  const live = step === LIVE;

  useEffect(() => {
    if (live) return undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setStep(still ? LIVE : step + 1), still ? 0 : WAIT[step]);
    return () => clearTimeout(timer);
  }, [step, live]);

  return (
    <section className="flex min-h-[max(35rem,calc(100svh-0.5rem))] flex-col p-3 text-foreground">
      <style>{CSS}</style>
      <h1 className="sr-only">Your site is one command away.</h1>
      <div className="relative flex-1 overflow-clip rounded-[2rem] bg-muted sm:rounded-[2.5rem]">
        <p className="sr-only">Running {COMMAND} builds 14 pages, uploads them to 6 regions, checks them, and puts the site live at {ADDRESS}.</p>

        {/* The command bar: it starts in the middle, moves up to run, and ends as the site's address bar. */}
        <div className={`absolute left-1/2 z-10 flex -translate-x-1/2 items-center rounded-full bg-foreground pl-5 pr-2 text-background transition-[top,width,height,translate] sm:pl-7 ${EASE} ${step ? "top-2 h-13 w-[calc(100%-1rem)] sm:top-3 sm:h-14 sm:w-[calc(100%-1.5rem)]" : "top-1/2 h-22 w-[calc(100%-1.5rem)] -translate-y-1/2 sm:h-36 sm:w-[min(44rem,calc(100%-3rem))] lg:h-48 lg:w-[min(62rem,calc(100%-6rem))]"}`}>
          {/* Scaled, not resized, so the large command shrinks into the bar without a jump. */}
          <div className={`flex min-w-0 flex-1 origin-left items-center gap-3 transition-[scale] ${EASE} ${step ? "" : "scale-[1.1] min-[360px]:scale-[1.35] sm:scale-[2.3] lg:scale-[3.6]"}`}>
            {live ? <Check size={22} aria-hidden="true" className="shrink-0" /> : <ChevronRight size={22} aria-hidden="true" className="shrink-0" />}
            <div aria-hidden="true" className="relative h-8 flex-1 overflow-clip text-lg font-medium leading-8 tracking-tight sm:text-xl sm:leading-8">
              <p className={`absolute inset-0 whitespace-pre transition-[translate,opacity] ${EASE} ${live ? "-translate-y-full opacity-0" : ""}`}>
                {[...COMMAND].map((letter, index) => <span key={index} className={`inline-block ${step ? "" : "ship-key"}`} style={{ animationDelay: `${300 + index * 55}ms` }}>{letter}</span>)}
              </p>
              <p className={`absolute inset-0 transition-[translate,opacity] ${EASE} ${live ? "" : "translate-y-full opacity-0"}`}>{ADDRESS}</p>
            </div>
          </div>
          <button type="button" aria-label="Run the command again" disabled={!live} onClick={() => setStep(0)} className={`grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-background text-foreground transition-[opacity,scale,rotate] hover:-rotate-90 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary motion-reduce:hidden ${EASE} ${live ? "" : "scale-50 opacity-0"}`}><RotateCcw size={17} aria-hidden="true" /></button>
        </div>

        <div aria-hidden="true" className="absolute inset-x-2 bottom-2 top-17 grid grid-rows-3 gap-2 sm:inset-x-3 sm:bottom-3 sm:top-20 sm:grid-cols-3 sm:grid-rows-1">
          {STEPS.map(([name, result], index) => {
            const done = step > index + 1;
            return (
              <div key={name} className={`flex items-center justify-between gap-3 rounded-[1.5rem] bg-background px-5 transition-[translate,opacity] sm:flex-col sm:items-stretch sm:rounded-[1.9rem] sm:p-7 ${EASE} ${step > index ? "" : "translate-y-[60%] opacity-0"}`}>
                <div className="flex flex-1 items-center justify-between gap-3 sm:flex-none">
                  <p className="text-xl font-semibold tracking-tight sm:text-2xl lg:text-3xl">{name}</p>
                  <span className={`grid size-8 place-items-center rounded-full bg-primary text-primary-foreground transition-[scale] duration-500 ease-[cubic-bezier(.3,1.5,.5,1)] motion-reduce:transition-none sm:size-10 ${done ? "" : "scale-0"}`}><Check size={18} /></span>
                </div>
                <div className="w-32 sm:w-auto">
                  <p className="text-base font-medium sm:text-[clamp(1.75rem,4.4vw,6rem)] sm:font-semibold sm:leading-none sm:tracking-[-0.045em]">{result}</p>
                  <div className="mt-1.5 h-1.5 overflow-clip rounded-full bg-muted sm:mt-5 sm:h-2"><div className={`h-full origin-left rounded-full bg-primary transition-transform duration-1000 ease-in-out motion-reduce:transition-none ${step > index ? "" : "scale-x-0"}`} /></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* The finished site opens over the three steps. */}
        <div aria-hidden="true" className={`absolute inset-x-2 bottom-2 top-17 overflow-clip transition-[clip-path,visibility] sm:inset-x-3 sm:bottom-3 sm:top-20 ${EASE} ${live ? "[clip-path:inset(0_round_1.9rem)]" : "invisible [clip-path:inset(100%_30%_0_30%_round_1.9rem)]"}`}>
          <img src="/gallery/photos/pottery.webp" alt="" width={1200} height={800} className={`absolute inset-0 size-full object-cover object-[25%_80%] sm:object-[50%_80%] transition-transform duration-1500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${live ? "" : "scale-125"}`} />
          <div className="relative flex h-full flex-col justify-between p-5 text-white sm:p-8">
            <p className="text-lg font-semibold sm:text-xl">Orbit Ceramics</p>
            <div>
              <p className="max-w-[8ch] text-[clamp(2.75rem,7vw,8.5rem)] font-semibold leading-[0.95] tracking-[-0.05em]">Bottles for one stem.</p>
              <p className="mt-5 w-fit rounded-full bg-white px-5 py-3 text-sm font-semibold text-black">Shop the shelf</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
