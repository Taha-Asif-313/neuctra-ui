"use client";

import { useState } from "react";
import { Button, Slider } from "@neuctra/ui";
import { Minus } from "lucide-react";

const verdict = (parts) => (parts > 7 ? "Busy. Nobody could draw this from memory." : parts > 4 ? "Getting there. Take one more away." : parts > 2 ? "That is a mark. A child could draw it." : "Brave. We would show you this one too.");

function Mark({ parts, round, turn, className }) {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" className={className}>
      {Array.from({ length: parts }, (_, index) => <rect key={index} x="-9" y="-46" width="18" height="40" rx={(round / 100) * 9} style={{ transform: `rotate(${(360 / parts) * index}deg) skewX(${turn}deg)` }} className="fill-current transition-transform duration-500 ease-out motion-reduce:transition-none" />)}
    </svg>
  );
}

export default function MarkMaker() {
  const [parts, setParts] = useState(9);
  const [round, setRound] = useState(100);
  const [turn, setTurn] = useState(18);
  const mark = { parts, round, turn };
  return (
    <section className="mx-auto max-w-7xl px-3 py-16 text-foreground sm:px-6 sm:py-24">
      <div className="grid gap-3 lg:grid-cols-[1fr_1.3fr]">
        <div className="flex flex-col justify-between gap-8 rounded-3xl bg-muted p-6 sm:p-10">
          <div><h2 className="text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-6xl">Draw one with us</h2><p className="mt-5 max-w-sm text-lg leading-8 text-secondary">This is most of our job. Start with too much, then take parts away until it breaks. Go back one step.</p></div>
          <p aria-live="polite" className="min-h-16 text-balance text-2xl font-semibold leading-tight tracking-tight text-primary">{verdict(parts)}</p>
          <div className="space-y-5">
            <Slider label="Parts" min={2} max={12} value={parts} onChange={setParts} showValue />
            <Slider label="Round" min={0} max={100} value={round} onChange={setRound} />
            <Slider label="Lean" min={-40} max={40} value={turn} onChange={setTurn} />
            <Button size="lg" className="h-13 w-full rounded-full font-semibold" disabled={parts === 2} iconBefore={<Minus size={18} aria-hidden="true" />} onClick={() => setParts(parts - 1)}>Take one away</Button>
          </div>
        </div>
        {/* The same mark on a sign, a box and a screen. */}
        <div className="grid min-h-[34rem] grid-cols-2 grid-rows-[1.5fr_1fr] gap-3">
          <div className="col-span-2 grid place-items-center rounded-3xl bg-primary p-8 text-primary-foreground"><Mark {...mark} className="h-full max-h-80 w-full" /></div>
          <div className="relative overflow-hidden rounded-3xl"><img src="/gallery/photos/ceramics.webp" alt="Plain cups and a tall jar on a white shelf" width={1200} height={800} loading="lazy" className="absolute inset-0 size-full object-cover" /><Mark {...mark} className="absolute bottom-4 right-4 size-20 rounded-2xl bg-background p-3 text-primary" /></div>
          <div className="flex flex-col rounded-3xl bg-foreground p-4 text-background sm:p-5"><div className="flex items-center gap-2"><Mark {...mark} className="size-9" /><span className="text-lg font-semibold tracking-tight">Your name</span></div><div aria-hidden="true" className="mt-auto space-y-2"><p className="h-3 w-4/5 rounded-full bg-background/30" /><p className="h-3 w-3/5 rounded-full bg-background/30" /><p className="h-8 w-24 rounded-full bg-primary" /></div></div>
        </div>
      </div>
    </section>
  );
}
