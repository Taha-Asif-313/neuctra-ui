"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";

const PEOPLE = [
  { name: "Eli", photo: "/gallery/photos/person-2.webp" },
  { name: "Mia", photo: "/gallery/photos/person-1.webp" },
  { name: "Ravi", photo: "/gallery/photos/person-4.webp" },
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function DutyRota() {
  const [away, setAway] = useState(null);
  const others = PEOPLE.map((_, index) => index).filter((index) => index !== away);
  // People take turns. The nights of whoever is away go to the others, also in turn.
  const onDuty = DAYS.map((_, day) => (day % PEOPLE.length === away ? others[day % others.length] : day % PEOPLE.length));
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid items-end gap-6 lg:grid-cols-2">
        <h2 className="text-balance text-4xl font-bold leading-[1.02] tracking-tight text-foreground sm:text-6xl">One person on duty. The rest off it.</h2>
        <p className="max-w-md leading-7 text-secondary lg:justify-self-end">Someone goes on holiday? Mark them as away and their nights move to the others by themselves.</p>
      </div>
      <div className="mt-10 rounded-3xl bg-muted p-4 text-foreground sm:p-8">
        <div role="group" aria-label="Who is away" className="flex flex-wrap gap-2">
          {PEOPLE.map(({ name }, index) => <Button key={name} size="md" aria-pressed={away === index} className={`rounded-full ${away === index ? "" : "bg-background text-foreground hover:bg-background/70"}`} onClick={() => setAway(away === index ? null : index)}>{name} {away === index ? "is back" : "is away"}</Button>)}
        </div>
        <ol aria-live="polite" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {DAYS.map((day, index) => (
            <li key={day} className="rounded-2xl bg-background p-4 max-sm:last:col-span-2">
              <span className="text-sm font-semibold">{day}</span>
              {/* All the portraits are stacked; the strip slides to the person on duty. */}
              <span className="mt-3 block aspect-square overflow-hidden rounded-xl max-sm:in-[li:last-child]:aspect-[2/1]"><span className="block size-full transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ transform: `translateY(-${onDuty[index] * 100}%)`, transitionDelay: `${index * 40}ms` }}>{PEOPLE.map(({ name, photo }) => <img key={name} src={photo} alt="" width={300} height={300} loading="lazy" className="size-full object-cover" />)}</span></span>
              <p className="mt-3 text-lg font-bold">{PEOPLE[onDuty[index]].name}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
