"use client";

import { useEffect, useState } from "react";
import { Button } from "@neuctra/ui";
import { Pause, Play } from "lucide-react";

const CORNERS = ["Top left", "Top right", "Bottom right", "Bottom left"];
const EACH = 30; // seconds in every corner of the mouth
const TOTAL = EACH * CORNERS.length;

export default function BrushTimer() {
  const [second, setSecond] = useState(0);
  const [running, setRunning] = useState(false);
  const done = second === TOTAL;
  const corner = Math.min(Math.floor(second / EACH), CORNERS.length - 1);
  const left = TOTAL - second;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => { setSecond(second + 1); if (second + 1 === TOTAL) setRunning(false); }, 1000);
    return () => clearTimeout(timer);
  }, [running, second]);

  return (
    <section id="brush" className="mx-auto max-w-7xl scroll-mt-17 px-4 py-3 sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <div className="grid flex-1 grid-rows-[auto_1fr] overflow-hidden rounded-3xl bg-primary text-primary-foreground lg:grid-cols-2 lg:grid-rows-1">
        <div className="flex flex-col justify-between gap-5 p-6 sm:gap-10 sm:p-12">
          <div><h2 className="text-balance text-3xl font-semibold leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">Two minutes feels longer than you think</h2><p className="mt-3 max-w-md text-lg font-medium leading-7 sm:mt-5 sm:text-xl">Fetch your brush. Thirty seconds in each corner, and we keep the time.</p></div>
          <div className="flex flex-wrap items-center gap-4">
            <Button size="lg" className="h-13 rounded-full bg-background px-7 text-foreground hover:bg-background/90" iconBefore={running ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />} onClick={() => { if (done) setSecond(0); setRunning(!running); }}>{running ? "Pause" : done ? "Again" : second ? "Go on" : "Start brushing"}</Button>
            <p role="status" className="text-xl font-semibold">{done ? "Done. Spit, do not rinse." : running ? CORNERS[corner] : ""}</p>
          </div>
        </div>
        <div className="relative min-h-64">
          <img src="/gallery/photos/toothbrushes.webp" alt="Bamboo toothbrushes in a glass" width={1000} height={1000} loading="lazy" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="relative size-60 rounded-full bg-background text-foreground sm:size-80">
              <svg viewBox="0 0 200 200" aria-hidden="true" className="size-full -rotate-90">
                {CORNERS.map((name, index) => {
                  const filled = Math.min(EACH, Math.max(0, second - index * EACH));
                  const arc = { cx: 100, cy: 100, r: 80, fill: "none", strokeWidth: 16, pathLength: 120, strokeLinecap: "round", transform: `rotate(${index * 90 - 90 + 9} 100 100)` };
                  return <g key={name}><circle {...arc} strokeDasharray="24 200" className="stroke-muted" />{filled > 0 && <circle {...arc} strokeDasharray={`${(filled / EACH) * 24} 200`} className="stroke-primary transition-all duration-1000 ease-linear motion-reduce:transition-none" />}</g>;
                })}
              </svg>
              <p className="absolute inset-0 grid place-items-center text-6xl font-semibold tabular-nums tracking-tight sm:text-7xl">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
