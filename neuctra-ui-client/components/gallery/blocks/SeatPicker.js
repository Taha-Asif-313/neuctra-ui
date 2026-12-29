"use client";

import { useState } from "react";
import { Button, Select } from "@neuctra/ui";
import { Check } from "lucide-react";

const TRIP = { from: "Lisbon", to: "Madrid", text: "Coach, tomorrow at 06:30", price: 31 };
const TABLE = { rows: 2, price: 6 }; // the first rows have a table and cost more
const ROWS = 10;
const COLUMNS = ["A", "B", "", "C", "D"]; // the empty one is the aisle
const TAKEN = ["2A", "6A", "10A", "3B", "7B", "1C", "5C", "9C", "4D", "5D", "8D"];
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** The coach from above. The front is on the left, and on top on phones. */
export default function SeatPicker() {
  const [people, setPeople] = useState(2);
  const [seats, setSeats] = useState(["3A"]);
  const [held, setHeld] = useState(false);
  const chosen = seats.slice(-people); // the oldest pick gives way
  const missing = people - chosen.length;
  const extra = chosen.filter((seat) => parseInt(seat, 10) <= TABLE.rows).length * TABLE.price;
  const toggle = (seat) => { setHeld(false); setSeats(chosen.includes(seat) ? chosen.filter((item) => item !== seat) : [...chosen, seat]); };
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="text-4xl font-semibold leading-none tracking-[-0.05em] sm:text-6xl">Sit where you like</h2>
        <div className="w-44"><Select label="Travellers" value={String(people)} onValueChange={(value) => { setPeople(Number(value)); setHeld(false); }} options={["1", "2", "3", "4"].map((count) => ({ value: count, label: count }))} /></div>
      </div>
      <div className="mt-10 rounded-3xl rounded-t-[4rem] border-2 border-foreground bg-muted p-4 pt-14 sm:rounded-3xl sm:rounded-l-[7rem] sm:p-6 sm:pl-24">
        <div role="group" aria-label="Seats" className="grid gap-2 max-sm:grid-cols-[1fr_1fr_2rem_1fr_1fr]">
          {COLUMNS.map((column) => (column ? (
            <div key={column} className="grid gap-2 sm:grid-cols-10">
              {Array.from({ length: ROWS }, (_, row) => {
                const seat = `${row + 1}${column}`;
                const taken = TAKEN.includes(seat);
                const on = chosen.includes(seat);
                return <button key={seat} type="button" aria-label={`Seat ${seat}${taken ? ", taken" : ""}`} aria-pressed={on} disabled={taken} onClick={() => toggle(seat)} className={`grid h-11 cursor-pointer place-items-center rounded-xl font-bold transition-colors duration-200 disabled:cursor-not-allowed disabled:border-transparent disabled:bg-foreground/15 max-sm:border-b-4 sm:h-14 sm:border-r-8 ${focus} ${on ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/40 bg-background hover:border-primary"}`}>{on ? <Check size={18} aria-hidden="true" /> : taken ? null : seat}</button>;
              })}
            </div>
          ) : <p key="aisle" className="self-center py-2 max-sm:justify-self-center max-sm:[writing-mode:vertical-rl]">Rows 1 and {TABLE.rows} have a table, ${TABLE.price} more</p>))}
        </div>
      </div>
      <div className="mt-3 grid gap-5 rounded-3xl bg-foreground p-6 text-background sm:p-8 lg:grid-cols-[1.4fr_1fr_auto] lg:items-center">
        <div><p className="text-3xl font-semibold tracking-tight">{TRIP.from} to {TRIP.to}</p><p className="mt-1 text-lg">{TRIP.text}</p></div>
        <p aria-live="polite" className="text-lg">{chosen.length ? `Seat ${[...chosen].sort((a, b) => parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b)).join(", ")}` : "No seat yet"}{missing > 0 && <span className="block">Choose {missing} more</span>}</p>
        <div className="flex flex-wrap items-center gap-5"><p className="text-5xl font-semibold tabular-nums tracking-[-0.05em]">${TRIP.price * people + extra}</p><Button size="lg" disabled={missing > 0} onClick={() => setHeld(true)} className="rounded-full bg-background text-foreground hover:bg-background/90">{held ? "Seats held for you" : "Hold these seats"}</Button></div>
      </div>
    </section>
  );
}
