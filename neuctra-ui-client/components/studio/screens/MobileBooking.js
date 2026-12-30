"use client";

import { useState } from "react";
import { Button, Calendar } from "@neuctra/ui";

const PEOPLE = [["Any", ""], ["Daniel", "/gallery/photos/person-4.webp"], ["Marcus", "/gallery/photos/person-2.webp"], ["Rob", "/gallery/photos/person-5.webp"]];
const TIMES = ["09:00", "09:45", "10:30", "11:15", "13:00", "13:45", "15:15", "16:00"];
const TAKEN = ["09:45", "13:00"];

export default function MobileBooking() {
  const [today] = useState(() => new Date());
  const [person, setPerson] = useState("Marcus");
  const [day, setDay] = useState(today);
  const [time, setTime] = useState("10:30");
  const [booked, setBooked] = useState(false);
  const pick = (set) => (value) => { set(value); setBooked(false); };
  const date = day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <div className="px-5 pb-6 pt-7">
        <h1 className="text-2xl font-semibold tracking-tight">Book a haircut</h1>
        <p className="mt-1 text-sm text-secondary">45 minutes, $34, pay in the shop</p>

        <div role="radiogroup" aria-label="Barber" className="mt-5 grid grid-cols-4 gap-2">
          {PEOPLE.map(([name, photo]) => (
            <button key={name} type="button" role="radio" aria-checked={person === name} onClick={() => pick(setPerson)(name)} className="group rounded-xl text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary">
              <span className="mx-auto grid size-16 place-items-center overflow-hidden rounded-full border-[3px] border-transparent bg-muted text-lg group-aria-checked:border-primary">{photo ? <img src={photo} alt="" className="size-full object-cover" /> : "3"}</span>
              <span className="mt-1.5 block group-aria-checked:text-primary">{name}</span>
            </button>
          ))}
        </div>

        <Calendar className="mt-6 w-full max-w-none" value={day} onChange={pick(setDay)} minDate={today} locale="en-GB" />

        <h2 className="mt-6 font-semibold">{date}</h2>
        <div role="radiogroup" aria-label="Time" className="mt-3 grid grid-cols-4 gap-2">
          {TIMES.map((item) => <button key={item} type="button" role="radio" aria-checked={time === item} disabled={TAKEN.includes(item)} onClick={() => pick(setTime)(item)} className="min-h-11 rounded-lg border border-border text-sm font-medium tabular-nums aria-checked:border-primary aria-checked:bg-primary aria-checked:text-primary-foreground disabled:border-transparent disabled:bg-muted disabled:text-secondary disabled:line-through focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{item}</button>)}
        </div>
      </div>
      <div className="sticky bottom-0 mt-auto border-t border-border bg-background px-5 py-4">
        <p role="status" className="sr-only">{booked && `Booked for ${date} at ${time}`}</p>
        <Button size="lg" fullWidth onClick={() => setBooked(true)}>{booked ? "Booked" : `Book ${date}, ${time}`}</Button>
      </div>
    </div>
  );
}
