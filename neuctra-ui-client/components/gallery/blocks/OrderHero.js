"use client";

import { useState } from "react";
import { Button, ToggleGroup } from "@neuctra/ui";
import { ArrowRight, Clock } from "lucide-react";

const WAYS = [
  { value: "delivery", label: "Delivery", note: "35 to 45 minutes within 5 km. Free over $40." },
  { value: "pickup", label: "Pickup", note: "Ready in 20 minutes at 12 Mill Lane." },
];

export default function OrderHero() {
  const [way, setWay] = useState("delivery");
  return (
    <section className="mx-auto grid max-w-7xl gap-3 p-3 lg:grid-cols-[1.15fr_1fr]">
      <div className="flex flex-col justify-between gap-10 rounded-[2rem] bg-foreground p-7 text-background sm:p-12 lg:min-h-[36rem]">
        <h1 className="text-balance text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">Fire-grilled burgers and pizza, delivered hot</h1>
        <div>
          <p className="max-w-md leading-7 sm:text-lg">Burgers, pizza and slow ribs from one open hearth. Order for tonight, or plan dinner for any day this month.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ToggleGroup
              aria-label="How you want your food" value={way} onChange={(value) => value && setWay(value)} options={WAYS.map(({ value, label }) => ({ value, label }))} className="rounded-full border-0 bg-background/15 p-1"
              itemClassName="rounded-full border-0 px-5 font-semibold text-background! hover:bg-background/10 aria-pressed:bg-background! aria-pressed:text-foreground!"
            />
            <Button size="lg" className="rounded-full font-bold" iconAfter={<ArrowRight size={18} aria-hidden="true" />}>See the menu</Button>
          </div>
          <p aria-live="polite" className="mt-5 flex items-center gap-2 text-sm font-medium"><Clock size={16} aria-hidden="true" />{WAYS.find(({ value }) => value === way).note}</p>
        </div>
      </div>
      <img src="/gallery/photos/burger-fries.webp" alt="Tall burger with red onion and lettuce, next to a steel cup of fries" width={1200} height={800} className="h-full max-h-[36rem] min-h-72 w-full rounded-[2rem] object-cover lg:max-h-none" />
    </section>
  );
}
