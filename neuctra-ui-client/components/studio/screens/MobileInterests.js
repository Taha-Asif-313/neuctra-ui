"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";
import { Check } from "lucide-react";

const NEEDED = 3;
const TOPICS = [
  { name: "Pottery", photo: "/gallery/photos/clay-bowl.webp", tall: true },
  { name: "Baking", photo: "/gallery/photos/bread.webp" },
  { name: "Drawing", photo: "/gallery/photos/drawing-hands.webp" },
  { name: "Cooking", photo: "/gallery/photos/noodles.webp", tall: true },
  { name: "Swimming", photo: "/gallery/photos/swim.webp", tall: true },
  { name: "Printing", photo: "/gallery/photos/print-frame.webp" },
  { name: "Plants", photo: "/gallery/photos/calm-field.webp" },
  { name: "Cycling", photo: "/gallery/photos/bike.webp", tall: true },
];

export default function MobileInterests() {
  const [chosen, setChosen] = useState(["Pottery", "Drawing"]);
  const toggle = (name) => setChosen((now) => (now.includes(name) ? now.filter((item) => item !== name) : [...now, name]));
  const left = Math.max(0, NEEDED - chosen.length);
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <div className="px-5 pt-8">
        <p className="text-sm text-secondary">Step 2 of 3</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">What do you want to try?</h1>
        <p className="mt-2 text-sm leading-6 text-secondary">Choose at least {NEEDED}. We show classes for these first.</p>
      </div>
      <div className="columns-2 gap-3 px-5 py-6">
        {TOPICS.map((topic) => {
          const on = chosen.includes(topic.name);
          return (
            <button key={topic.name} type="button" aria-pressed={on} onClick={() => toggle(topic.name)} className="mb-3 block w-full break-inside-avoid rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <span className={`relative block overflow-hidden rounded-2xl border-[3px] ${topic.tall ? "h-44" : "h-28"} ${on ? "border-primary" : "border-transparent"}`}>
                <img src={topic.photo} alt="" className="size-full object-cover" />
                {on && <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={16} aria-hidden="true" /></span>}
              </span>
              <span className="mt-1.5 block px-1 text-sm font-medium">{topic.name}</span>
            </button>
          );
        })}
      </div>
      <div className="sticky bottom-0 mt-auto border-t border-border bg-background px-5 py-4">
        <Button size="lg" fullWidth disabled={left > 0}>{left ? `Choose ${left} more` : `Continue with ${chosen.length}`}</Button>
      </div>
    </div>
  );
}
