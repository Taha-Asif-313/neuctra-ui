"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";

const DAYS = ["Mon 11", "Tue 12", "Wed 13", "Thu 14", "Fri 15"];
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16];
const EVENTS = [
  { id: 1, day: 0, start: 9, length: 2, title: "Planning", place: "Big table" },
  { id: 2, day: 1, start: 11, length: 1, title: "Call with Form", place: "Online" },
  { id: 3, day: 2, start: 10, length: 3, title: "Photo shoot", place: "Studio 2" },
  { id: 4, day: 3, start: 14, length: 2, title: "Design review", place: "Big table" },
  { id: 5, day: 4, start: 12, length: 1, title: "Team lunch", place: "Olive & Ember" },
];

export default function AppCalendar() {
  const [day, setDay] = useState(1);
  const [open, setOpen] = useState(EVENTS[1]);
  return (
    <main className="flex min-h-dvh flex-col bg-background lg:flex-row">
      <section className="min-w-0 flex-1 p-5">
        <div className="flex items-center justify-between"><h1 className="text-xl font-semibold text-foreground">May 2026</h1><Button>New event</Button></div>
        <div className="mt-5 flex gap-1 md:hidden" role="group" aria-label="Day">{DAYS.map((name, i) => <Button key={name} size="xs" variant={day === i ? "default" : "ghost"} aria-pressed={day === i} onClick={() => setDay(i)} className="flex-1">{name.split(" ")[1]}</Button>)}</div>
        <div className="mt-5 grid grid-cols-[3rem_1fr] md:grid-cols-[3rem_repeat(5,1fr)]" style={{ gridTemplateRows: `2.5rem repeat(${HOURS.length}, 4rem)` }}>
          {HOURS.map((hour, i) => <span key={hour} style={{ gridRow: i + 2 }} className="col-start-1 -translate-y-2.5 text-xs tabular-nums text-secondary">{hour}:00</span>)}
          {DAYS.map((name, i) => (
            <div key={name} className={`col-start-2 row-span-full grid grid-rows-subgrid border-l border-border md:col-start-(--col) ${day === i ? "" : "max-md:hidden"}`} style={{ "--col": i + 2, gridRow: "1 / -1" }}>
              <h2 className={`px-2 text-sm font-medium ${i === 1 ? "text-primary" : "text-foreground"}`}>{name}</h2>
              {HOURS.map((hour, row) => <span key={hour} aria-hidden="true" style={{ gridRow: row + 2, gridColumn: 1 }} className="border-t border-border" />)}
              {EVENTS.filter((event) => event.day === i).map((event) => (
                <button key={event.id} type="button" aria-pressed={open.id === event.id} onClick={() => setOpen(event)} style={{ gridRow: `${event.start - HOURS[0] + 2} / span ${event.length}`, gridColumn: 1 }} className="z-10 m-1 rounded-lg border-l-4 border-primary bg-primary/10 p-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">{event.title}</button>
              ))}
            </div>
          ))}
        </div>
      </section>
      <aside aria-live="polite" className="border-border bg-card p-6 max-lg:border-t lg:w-72 lg:border-l">
        <p className="text-sm text-secondary">{DAYS[open.day]} May</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{open.title}</h2>
        <dl className="mt-6 space-y-4 text-sm"><div><dt className="text-secondary">When</dt><dd className="mt-1 text-foreground">{open.start}:00 to {open.start + open.length}:00</dd></div><div><dt className="text-secondary">Where</dt><dd className="mt-1 text-foreground">{open.place}</dd></div></dl>
        <Button variant="outline" fullWidth className="mt-8">Edit event</Button>
      </aside>
    </main>
  );
}
