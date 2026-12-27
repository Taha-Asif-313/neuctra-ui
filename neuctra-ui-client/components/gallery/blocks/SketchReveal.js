"use client";

import { useState } from "react";
import { MoveHorizontal } from "lucide-react";

const WAVES = [300, 372, 444];
const wave = (y) => `M-60 ${y}${"q60 -70 120 0t120 0".repeat(6)}`;

// The same drawing twice: first as pencil lines with their guides, then in flat colour.
function Poster({ sketch }) {
  return (
    <svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
      {sketch && <g className="stroke-foreground" strokeWidth="1.5" strokeDasharray="6 8" opacity=".45"><path d="M0 90H1200M0 300H1200M0 444H1200M600 0V560M420 0V560M780 0V560M420 90L780 450M780 90L420 450" fill="none" /><circle cx="600" cy="210" r="180" fill="none" /></g>}
      <circle cx="600" cy="210" r="120" className={sketch ? "fill-none stroke-foreground" : "fill-background"} strokeWidth="3" />
      {WAVES.map((y, index) => <path key={y} d={wave(y)} fill="none" strokeLinecap="round" strokeWidth={sketch ? 3 : 46} className={sketch ? "stroke-foreground" : index === 1 ? "stroke-background" : "stroke-foreground"} />)}
      {sketch && WAVES.map((y) => <path key={y} d={wave(y - 22)} fill="none" strokeWidth="1.5" className="stroke-foreground" opacity=".5" />)}
    </svg>
  );
}

export default function SketchReveal() {
  const [cut, setCut] = useState(52);
  return (
    <section className="mx-auto max-w-7xl px-3 py-16 text-foreground sm:px-6 sm:py-24">
      <div className="flex flex-wrap items-end justify-between gap-6"><h2 className="max-w-3xl text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">It was a pencil line first</h2><p className="max-w-xs text-lg leading-8 text-secondary">Drag to go from the first sketch of the Tidal poster to the one on the wall.</p></div>
      <div className="relative mt-10 h-[clamp(20rem,60svh,36rem)] overflow-hidden rounded-3xl bg-muted has-focus-visible:outline-4 has-focus-visible:outline-offset-4 has-focus-visible:outline-primary">
        <Poster sketch />
        <div className="absolute inset-0 bg-primary" style={{ clipPath: `inset(0 0 0 ${cut}%)` }}><Poster /></div>
        <p aria-hidden="true" className="absolute left-4 top-4 rounded-full bg-background px-4 py-2 font-semibold">Monday</p><p aria-hidden="true" className="absolute right-4 top-4 rounded-full bg-background px-4 py-2 font-semibold">Five weeks later</p>
        <div aria-hidden="true" style={{ left: `${cut}%` }} className="absolute inset-y-0 w-1.5 -translate-x-1/2 bg-background"><span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-background"><MoveHorizontal size={24} /></span></div>
        <input type="range" min={0} max={100} value={cut} aria-label="Show more of the sketch" aria-valuetext={`${cut}% sketch`} onChange={(event) => setCut(Number(event.target.value))} className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
      </div>
    </section>
  );
}
