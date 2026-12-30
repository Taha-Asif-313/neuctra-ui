"use client";

import { useState } from "react";
import { Checkbox, IconButton, Input } from "@neuctra/ui";
import { Plus } from "lucide-react";

const DAYS = [["Mon", 4], ["Tue", 5], ["Wed", 6], ["Thu", 7], ["Fri", 8], ["Sat", 9]];
const PLAN = {
  4: [["09:00", "Order paper stock"], ["15:00", "Call the framer"]],
  5: [["10:30", "Proofs to the client"]],
  6: [["08:30", "Water the plants"], ["09:30", "Team check-in, room 2"], ["11:00", "Finish the poster layout"], ["14:00", "Dentist, 40 Quay Street"], ["17:30", "Collect the prints"]],
  7: [["09:00", "Invoice March work"], ["16:00", "Pick up Noor from school"]],
  8: [["12:30", "Lunch with Ravi"]],
  9: [],
};

export default function MobileDay() {
  const [day, setDay] = useState(6);
  const [plan, setPlan] = useState(PLAN);
  const [done, setDone] = useState(["6-Water the plants", "6-Team check-in, room 2"]);
  const [text, setText] = useState("");
  const items = plan[day];
  const toggle = (key) => setDone((now) => (now.includes(key) ? now.filter((item) => item !== key) : [...now, key]));
  const finished = items.filter(([, name]) => done.includes(`${day}-${name}`)).length;
  const add = (event) => {
    event.preventDefault();
    const name = text.trim();
    if (name && !items.some((item) => item[1] === name)) setPlan({ ...plan, [day]: [...items, ["Any time", name]] });
    setText("");
  };
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <header className="px-5 pt-7">
        <h1 className="text-2xl font-semibold tracking-tight">May</h1>
        <div role="group" aria-label="Day" className="mt-4 grid grid-cols-6 gap-1.5">
          {DAYS.map(([name, number]) => (
            <button key={number} type="button" aria-pressed={day === number} onClick={() => setDay(number)} className="flex flex-col items-center rounded-2xl py-2.5 text-xs text-secondary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              {name}<span className="mt-0.5 text-xl font-semibold tabular-nums">{number}</span>
              <span aria-hidden="true" className={`mt-1 size-1.5 rounded-full ${plan[number].length ? "bg-current" : ""}`} />
            </button>
          ))}
        </div>
        <p role="status" className="mt-6 text-sm text-secondary">{items.length ? `${finished} of ${items.length} done` : "Nothing planned"}</p>
      </header>
      <ul className="px-5 py-3">
        {items.map(([time, name]) => {
          const key = `${day}-${name}`;
          const off = done.includes(key);
          return (
            <li key={key} className="grid grid-cols-[3.75rem_1fr] gap-3">
              <span className="pt-4 text-sm tabular-nums text-secondary">{time}</span>
              <div className="border-l-2 border-border py-2 pl-4"><div className={`rounded-xl px-4 py-3 ${off ? "text-secondary line-through" : "bg-muted font-medium"}`}><Checkbox label={name} checked={off} onCheckedChange={() => toggle(key)} /></div></div>
            </li>
          );
        })}
      </ul>
      {!items.length && <p className="px-5 text-lg font-medium">A free day. Add something below if you want to.</p>}
      <form onSubmit={add} className="sticky bottom-0 mt-auto flex items-center gap-2 border-t border-border bg-background px-5 py-4">
        <div className="min-w-0 flex-1"><Input label="New task" wrapperClassName="space-y-0!" labelClassName="sr-only" placeholder="Add a task" value={text} onChange={(event) => setText(event.target.value)} /></div>
        <IconButton type="submit" size="lg" aria-label="Add task" icon={<Plus size={20} className="text-primary-foreground" aria-hidden="true" />} />
      </form>
    </div>
  );
}
