"use client";

import { useRef, useState } from "react";
import { Button } from "@neuctra/ui";
import { SprayCan } from "lucide-react";

const PHOTO = "/gallery/photos/clean-light.webp";
const FACTS = ["Free visit within a week", "Your keys stay without an address", "Stop any time, two days before"];

/** Pull the squeegee. The left side is clean, the right side is waiting. */
export default function WipeHero() {
  const [at, setAt] = useState(46);
  const box = useRef(null);
  const follow = (event) => {
    if (event.type === "pointermove" && event.pointerType !== "mouse" && !event.buttons) return;
    const edge = box.current.getBoundingClientRect();
    setAt(Math.min(100, Math.max(0, ((event.clientX - edge.left) / edge.width) * 100)));
  };
  const word = at > 97 ? "All clean" : at < 3 ? "Quite a mess" : `${Math.round(at)}% clean`;
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 text-foreground sm:px-6 sm:py-12">
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-12">
        <div>
          <h1 className="text-balance text-5xl font-bold leading-[0.98] tracking-[-0.04em] sm:text-7xl">Weekly home cleaning</h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-secondary">The same careful person, every week or two, from $43 a visit. Pull the squeegee to see what they do.</p>
          <div className="mt-7 flex flex-wrap gap-2"><Button size="lg" className="rounded-full">See your price</Button><Button size="lg" variant="outline" className="rounded-full">Call 020 555 010</Button></div>
        </div>
        <div>
          <div ref={box} onPointerDown={follow} onPointerMove={follow} className="relative h-80 cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-3xl bg-muted sm:h-[31rem]">
            <img src={PHOTO} alt="A bright living room with a white sofa" width={1280} height={720} fetchPriority="high" draggable={false} className="absolute inset-0 size-full object-cover" />
            <div aria-hidden="true" style={{ clipPath: `inset(0 0 0 ${at}%)` }} className="absolute inset-0">
              <img src={PHOTO} alt="" width={1280} height={720} draggable={false} className="size-full object-cover [filter:sepia(0.75)_brightness(0.62)_contrast(0.9)]" />
              <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full text-[#3b2e1a]">
                {Array.from({ length: 70 }, (_, dot) => <circle key={dot} cx={(dot * 97) % 600} cy={(dot * 61 + dot * dot * 7) % 400} r={1.5 + (dot % 5) * 1.6} fill="currentColor" opacity={0.35 + (dot % 4) * 0.12} />)}
              </svg>
            </div>
            <div aria-hidden="true" style={{ left: `${at}%` }} className="absolute inset-y-0 w-0">
              <span className="absolute inset-y-4 -left-1.5 w-3 rounded-full bg-foreground" />
              <span className="absolute left-0 top-1/2 h-3 w-16 -translate-y-1/2 rounded-r-full bg-primary" />
              <span className="absolute left-14 top-1/2 grid size-14 -translate-y-1/2 place-items-center rounded-full bg-primary text-primary-foreground"><SprayCan size={22} /></span>
            </div>
            <p aria-hidden="true" className="absolute bottom-4 left-4 rounded-full bg-background px-4 py-2 text-sm font-semibold tabular-nums">{word}</p>
          </div>
          <input type="range" min={0} max={100} value={Math.round(at)} onChange={(event) => setAt(Number(event.target.value))} aria-label="Wipe the room clean" aria-valuetext={word} className="mt-4 h-6 w-full cursor-pointer accent-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground" />
        </div>
      </div>
      <ul className="mt-6 grid gap-2 sm:grid-cols-3">{FACTS.map((fact) => <li key={fact} className="rounded-2xl bg-muted px-5 py-4 font-medium">{fact}</li>)}</ul>
    </section>
  );
}
