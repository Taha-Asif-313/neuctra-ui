"use client";

import { useEffect, useState } from "react";
import { Button, IconButton, Slider } from "@neuctra/ui";
import { ChevronDown, ListMusic, Pause, Play, RotateCcw, RotateCw } from "lucide-react";

const LENGTH = 2280;
const CHAPTERS = [[0, "Leaving the harbour"], [410, "The first night"], [985, "Reading the clouds"], [1640, "Land again"]];
const clock = (value) => `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;

export default function MobilePlayer() {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(1124);
  const [speed, setSpeed] = useState(1);
  const [list, setList] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTime((now) => Math.min(LENGTH, now + 1)), 1000 / speed);
    return () => clearInterval(timer);
  }, [playing, speed]);
  const jump = (value) => setTime(Math.max(0, Math.min(LENGTH, value)));
  const chapter = CHAPTERS.filter(([start]) => start <= time).at(-1);
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background px-6 pb-7 pt-4 text-foreground">
      <header className="flex items-center justify-between">
        <IconButton variant="ghost" size="lg" aria-label="Close player" className="-ml-3" icon={<ChevronDown size={24} aria-hidden="true" />} />
        <p className="text-sm font-medium">Slow Boats, episode 12</p>
        <IconButton variant={list ? "soft" : "ghost"} size="lg" aria-label="Chapters" aria-pressed={list} onClick={() => setList(!list)} className="-mr-3" icon={<ListMusic size={21} aria-hidden="true" />} />
      </header>
      <div className="relative mt-4 min-h-64 flex-1">
        {list ? (
          <ol className="divide-y divide-border">
            {CHAPTERS.map((item) => <li key={item[1]}><button type="button" aria-current={item === chapter ? "true" : undefined} onClick={() => jump(item[0])} className="flex min-h-14 w-full items-center justify-between text-left aria-[current]:font-semibold aria-[current]:text-primary focus-visible:outline-2 focus-visible:outline-primary">{item[1]}<span className="text-sm tabular-nums text-secondary">{clock(item[0])}</span></button></li>)}
          </ol>
        ) : <img src="/gallery/photos/sky-sunrise.webp" alt="The sun low over a sea of cloud" className="absolute inset-0 size-full rounded-3xl object-cover" />}
      </div>
      <h1 className="mt-7 text-2xl font-semibold tracking-tight">Sailing by the sky</h1>
      <p aria-live="polite" className="mt-1 text-secondary">{chapter[1]}</p>
      <Slider aria-label="Position" className="mt-5 w-full" min={0} max={LENGTH} value={time} onChange={jump} />
      <div className="mt-1 flex justify-between text-sm tabular-nums text-secondary"><span>{clock(time)}</span><span>{clock(LENGTH - time)} left</span></div>
      <div className="mt-5 flex items-center justify-between">
        <Button variant="ghost" aria-label={`Speed ${speed}`} className="w-14 px-0 tabular-nums" onClick={() => setSpeed(speed === 2 ? 1 : speed + 0.5)}>{speed}×</Button>
        <IconButton variant="ghost" size="lg" aria-label="Back 15 seconds" onClick={() => jump(time - 15)} icon={<RotateCcw size={26} aria-hidden="true" />} />
        <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)} className="grid size-18 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">{playing ? <Pause size={30} className="fill-current" aria-hidden="true" /> : <Play size={30} className="translate-x-0.5 fill-current" aria-hidden="true" />}</button>
        <IconButton variant="ghost" size="lg" aria-label="Forward 30 seconds" onClick={() => jump(time + 30)} icon={<RotateCw size={26} aria-hidden="true" />} />
        <span className="w-14" />
      </div>
    </div>
  );
}
