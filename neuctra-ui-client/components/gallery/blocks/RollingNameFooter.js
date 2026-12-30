"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

const LINKS = [["Listen", "#listen"], ["Concerts", "#concerts"], ["Records", "#records"], ["Book us", "#book"], ["Press", "#press"]];
const CSS = `
.rolling { animation: rolling 22s linear infinite; }
.rolling[data-still="true"] { animation-play-state: paused; }
@keyframes rolling { to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) { .rolling { animation: none; } }`;

/** The name rolls past without an end, on a belt visitors can stop. */
export default function RollingNameFooter() {
  const [still, setStill] = useState(false);
  return (
    <footer className="overflow-hidden bg-background pt-12 text-foreground">
      <style>{CSS}</style>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-12 sm:px-6 md:grid-cols-[1fr_auto] md:items-end">
        <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-8 text-2xl font-semibold tracking-tight sm:text-3xl">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-2 decoration-primary decoration-3 underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-primary">{label}</a></li>)}</ul></nav>
        <p className="text-lg leading-7 md:text-right">Next: Friday 14 May, Paradiso<br /><a href="mailto:band@example.com" className="inline-block py-1 underline underline-offset-4">band@example.com</a></p>
      </div>
      <div className="relative bg-primary text-primary-foreground">
        <p className="sr-only">Night Tram</p>
        <div aria-hidden="true" data-still={still} className="rolling flex w-max select-none">
          {[0, 1].map((half) => <span key={half} className="flex shrink-0 items-center">{[0, 1].map((copy) => <span key={copy} className="flex items-center whitespace-nowrap text-[22vw] font-black uppercase leading-[0.95] tracking-[-0.06em]">Night Tram<span className="mx-[3vw] h-[3vw] w-[9vw] bg-current" /></span>)}</span>)}
        </div>
        <button type="button" onClick={() => setStill(!still)} aria-label={still ? "Start the moving name" : "Stop the moving name"} className="absolute bottom-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-foreground text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-reduce:hidden">{still ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}</button>
      </div>
    </footer>
  );
}
