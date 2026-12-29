"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";

const KINDS = [{ name: "Lift", photo: "/gallery/photos/gym-lift.webp" }, { name: "Row", photo: "/gallery/photos/gym-row.webp" }, { name: "Box", photo: "/gallery/photos/gym-box.webp" }, { name: "Hang", photo: "/gallery/photos/gym-pull.webp" }];
// kind: a place in KINDS. spots: places still free.
const WEEK = [
  { day: "Monday", classes: [{ time: "06:30", kind: 0, name: "Squat basics", text: "Marlon, 60 min", spots: 4 }, { time: "12:15", kind: 1, name: "Lunch row", text: "Piet, 40 min", spots: 9 }, { time: "18:00", kind: 2, name: "Boxing for beginners", text: "Ruben, 60 min", spots: 1 }, { time: "19:15", kind: 3, name: "First pull-up", text: "Marlon, 45 min", spots: 6 }] },
  { day: "Tuesday", classes: [{ time: "07:00", kind: 1, name: "Long and slow", text: "Piet, 50 min", spots: 11 }, { time: "17:30", kind: 0, name: "Deadlift", text: "Marlon, 60 min", spots: 0 }, { time: "19:00", kind: 2, name: "Bags and pads", text: "Ruben, 60 min", spots: 5 }] },
  { day: "Wednesday", classes: [{ time: "06:30", kind: 3, name: "Rings", text: "Marlon, 45 min", spots: 7 }, { time: "12:15", kind: 2, name: "Lunch boxing", text: "Ruben, 45 min", spots: 3 }, { time: "18:00", kind: 0, name: "Bench press", text: "Marlon, 60 min", spots: 5 }, { time: "19:15", kind: 1, name: "Sprints", text: "Piet, 40 min", spots: 8 }] },
  { day: "Thursday", classes: [{ time: "07:00", kind: 0, name: "Squat, heavier", text: "Marlon, 60 min", spots: 2 }, { time: "17:30", kind: 1, name: "Row and carry", text: "Piet, 50 min", spots: 10 }, { time: "19:00", kind: 2, name: "Sparring, light", text: "Ruben, 75 min", spots: 4 }] },
  { day: "Friday", classes: [{ time: "06:30", kind: 2, name: "Early bags", text: "Ruben, 45 min", spots: 8 }, { time: "12:15", kind: 0, name: "Lunch lift", text: "Marlon, 45 min", spots: 1 }, { time: "17:00", kind: 3, name: "Ropes and rings", text: "Piet, 45 min", spots: 6 }] },
  { day: "Saturday", classes: [{ time: "09:00", kind: 0, name: "Open platform", text: "Marlon, 120 min", spots: 12 }, { time: "10:00", kind: 2, name: "Fathers and sons", text: "Ruben, 60 min", spots: 3 }, { time: "11:30", kind: 1, name: "Team relay", text: "Piet, 60 min", spots: 14 }] },
];
const ALL = -1;
const CSS = `
@media (prefers-reduced-motion: no-preference) { .class-row { animation: class-row .45s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--wait); } }
@keyframes class-row { from { opacity: 0; transform: translateY(24px); } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export default function ClassWeek() {
  const [day, setDay] = useState(0);
  const [kind, setKind] = useState(ALL);
  const [booked, setBooked] = useState([]);
  const today = WEEK[day];
  const shown = today.classes.filter((item) => kind === ALL || item.kind === kind);
  const toggle = (id) => setBooked(booked.includes(id) ? booked.filter((item) => item !== id) : [...booked, id]);
  return (
    <section className="mx-auto max-w-7xl px-3 py-16 text-foreground sm:px-6 sm:py-20">
      <style>{CSS}</style>
      <div className="rounded-3xl bg-muted p-4 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="text-5xl font-extrabold leading-none tracking-[-0.05em] sm:text-7xl">Pick a class</h2>
          <div role="group" aria-label="Kind of class" className="flex flex-wrap gap-2">{[{ name: "All" }, ...KINDS].map(({ name }, index) => <button key={name} type="button" aria-pressed={kind === index - 1} onClick={() => setKind(index - 1)} className={`min-h-11 cursor-pointer rounded-full px-5 font-semibold transition-colors duration-300 ${focus} ${kind === index - 1 ? "bg-foreground text-background" : "bg-background"}`}>{name}</button>)}</div>
        </div>
        <div role="group" aria-label="Day" className="mt-8 grid grid-cols-6 gap-1 rounded-2xl bg-background p-1.5">{WEEK.map((item, index) => <button key={item.day} type="button" aria-label={item.day} aria-pressed={day === index} onClick={() => setDay(index)} className={`min-h-12 cursor-pointer rounded-xl font-bold transition-colors duration-300 sm:text-lg ${focus} ${day === index ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}><span className="lg:hidden">{item.day.slice(0, 3)}</span><span className="max-lg:hidden">{item.day}</span></button>)}</div>
        <ul className="mt-3 grid min-h-[25rem] content-start gap-2">
          {shown.map(({ time, kind: type, name, text, spots }, index) => {
            const id = `${day}-${time}`;
            const on = booked.includes(id);
            const left = spots - (on ? 1 : 0);
            return (
              <li key={id} style={{ "--wait": `${index * 50}ms` }} className={`class-row flex items-center gap-4 rounded-2xl p-3 transition-colors duration-300 sm:gap-6 ${on ? "bg-foreground text-background" : "bg-background"}`}>
                <img src={KINDS[type].photo} alt="" width={128} height={128} loading="lazy" className="size-16 shrink-0 rounded-xl object-cover max-sm:hidden" />
                <b className="w-14 text-xl font-extrabold tabular-nums tracking-tight sm:w-24 sm:text-3xl">{time}</b>
                <span className="min-w-0 flex-1"><b className="block text-lg font-bold leading-6 tracking-tight sm:text-2xl sm:leading-8">{name}</b><span>{text}</span></span>
                <span className="font-medium max-md:hidden">{left ? `${left} ${left > 1 ? "spots" : "spot"} left` : on ? "You got the last one" : "Full"}</span>
                <button type="button" disabled={!spots} aria-pressed={on} aria-label={spots ? `Book ${name}, ${today.day} ${time}` : `${name}, ${today.day} ${time}, full`} onClick={() => toggle(id)} className={`grid size-13 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:text-secondary ${on ? "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-background" : focus}`}>{on ? <Check size={22} aria-hidden="true" /> : <Plus size={22} aria-hidden="true" />}</button>
              </li>
            );
          })}
          {!shown.length && <li className="grid min-h-60 place-items-center text-center text-xl font-semibold">No {KINDS[kind].name.toLowerCase()} class on {today.day}. Try the next day.</li>}
        </ul>
        <p role="status" className="mt-4 text-lg font-medium">{booked.length ? `You booked ${booked.length} ${booked.length > 1 ? "classes" : "class"} this week.` : "Press the plus to keep a spot."}</p>
      </div>
    </section>
  );
}
