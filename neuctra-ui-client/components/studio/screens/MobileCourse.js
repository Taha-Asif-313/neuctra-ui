"use client";

import { useState } from "react";
import { Button, Progress } from "@neuctra/ui";
import { Check, ChevronDown, Lock, Play } from "lucide-react";

const UNITS = [
  { name: "Before you print", lessons: [["Choosing paper", 6], ["Inks and drying times", 9]] },
  { name: "Your first screen", lessons: [["Stretching the mesh", 11], ["Coating in the dark", 8], ["Exposing the image", 12]] },
  { name: "Two colours", lessons: [["Lining up layers", 14], ["Fixing a bad pull", 7]] },
];
const ALL = UNITS.flatMap((unit) => unit.lessons.map(([name]) => name));

export default function MobileCourse() {
  const [done, setDone] = useState(3);
  const [open, setOpen] = useState(1);
  const next = ALL[done];
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <div className="relative">
        <img src="/gallery/photos/print-frame.webp" alt="A printer lifting a screen from fresh yellow ink" className="h-56 w-full object-cover" />
        <button type="button" aria-label={next ? `Play ${next}` : "Watch again"} className="absolute inset-0 m-auto grid size-16 place-items-center rounded-full bg-background text-primary focus-visible:outline-4 focus-visible:outline-primary"><Play size={26} className="translate-x-0.5 fill-current" aria-hidden="true" /></button>
      </div>
      <div className="px-5 pt-5">
        <h1 className="text-2xl font-semibold tracking-tight">Screen printing at home</h1>
        <p className="mt-1 text-sm text-secondary">Taught by Lena Marsh</p>
        <div className="mt-5 flex justify-between text-sm"><span className="font-medium">{done} of {ALL.length} lessons</span><span className="tabular-nums text-secondary">{Math.round((done / ALL.length) * 100)}%</span></div>
        <Progress value={done} max={ALL.length} label="Course progress" className="mt-2" />
      </div>
      <ol className="mt-4 divide-y divide-border px-5 pb-6">
        {UNITS.map((unit, index) => (
          <li key={unit.name} className="py-1">
            <h2><button type="button" aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)} className="flex min-h-13 w-full items-center gap-3 text-left font-semibold focus-visible:outline-2 focus-visible:outline-primary"><span className="w-4 tabular-nums text-primary">{index + 1}</span><span className="flex-1">{unit.name}</span><ChevronDown size={18} aria-hidden="true" className={`transition-transform ${open === index ? "rotate-180" : ""}`} /></button></h2>
            {open === index && (
              <ul className="pb-3">
                {unit.lessons.map(([name, minutes]) => {
                  const place = ALL.indexOf(name);
                  return (
                    <li key={name} className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm ${place === done ? "bg-muted font-medium" : ""} ${place > done ? "text-secondary" : ""}`}>
                      <span className={`grid size-7 place-items-center rounded-full ${place < done ? "bg-primary text-primary-foreground" : "border border-border"}`}>{place < done ? <Check size={15} aria-label="Done" /> : place === done ? <Play size={13} className="fill-current text-primary" aria-label="Next" /> : <Lock size={13} aria-label="Locked" />}</span>
                      <span className="flex-1">{name}</span><span className="tabular-nums text-secondary">{minutes} min</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        ))}
      </ol>
      <div className="sticky bottom-0 mt-auto border-t border-border bg-background px-5 py-4">
        <Button size="lg" fullWidth onClick={() => setDone(next ? done + 1 : 0)}>{next ? `Finish: ${next}` : "Start again"}</Button>
      </div>
    </div>
  );
}
