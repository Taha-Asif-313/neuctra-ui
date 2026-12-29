"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";
import { Bath, Check, Clock, House, Minus, Plus } from "lucide-react";

const HOURLY = 35;
// rate: what the hourly price is multiplied by.
const OFTEN = [{ name: "Weekly", rate: 0.85 }, { name: "Every two weeks", rate: 1 }, { name: "Once", rate: 1.25 }];
const EXTRAS = [{ name: "Oven inside" }, { name: "Fridge inside" }, { name: "Windows" }, { name: "Ironing" }];
const CSS = `
@media (prefers-reduced-motion: no-preference) { .visit-room { animation: visit-room .4s cubic-bezier(.34,1.56,.64,1) both; } }
@keyframes visit-room { from { transform: scale(0); } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";
const chip = (on) => `flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 font-semibold transition-colors duration-300 ${focus} ${on ? "bg-foreground text-background" : "bg-background"}`;

function Stepper({ label, icon: Icon, count, onChange, max }) {
  const button = `grid size-11 cursor-pointer place-items-center rounded-full bg-muted disabled:cursor-default disabled:opacity-40 ${focus}`;
  return (
    <div role="group" aria-label={label} className="flex items-center justify-between rounded-2xl bg-background p-3 pl-5">
      <span className="flex items-center gap-3 font-semibold"><Icon size={20} aria-hidden="true" className="text-primary" />{label}</span>
      <span className="flex items-center gap-1"><button type="button" aria-label={`Fewer: ${label}`} disabled={count <= 1} onClick={() => onChange(count - 1)} className={button}><Minus size={18} aria-hidden="true" /></button><output className="w-8 text-center text-xl font-bold tabular-nums">{count}</output><button type="button" aria-label={`More: ${label}`} disabled={count >= max} onClick={() => onChange(count + 1)} className={button}><Plus size={18} aria-hidden="true" /></button></span>
    </div>
  );
}

export default function VisitPrice() {
  const [rooms, setRooms] = useState(3);
  const [baths, setBaths] = useState(1);
  const [often, setOften] = useState(1);
  const [extras, setExtras] = useState([]);
  const minutes = 40 + rooms * 25 + baths * 30 + extras.length * 25;
  const price = Math.round((minutes / 60) * HOURLY * OFTEN[often].rate);
  const toggle = (index) => setExtras(extras.includes(index) ? extras.filter((item) => item !== index) : [...extras, index]);
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <style>{CSS}</style>
      <div className="grid gap-3 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-3xl bg-muted p-5 sm:p-10">
          <h2 className="text-balance text-4xl font-bold leading-none tracking-[-0.04em] sm:text-6xl">Your price, right now</h2>
          <p className="mt-4 text-lg text-secondary">No call, no visit first. This is what you pay.</p>
          <div className="mt-8 grid gap-2 sm:grid-cols-2"><Stepper label="Rooms" icon={House} count={rooms} onChange={setRooms} max={9} /><Stepper label="Bathrooms" icon={Bath} count={baths} onChange={setBaths} max={4} /></div>
          <h3 className="mb-3 mt-7 font-semibold">How often?</h3>
          <div role="group" aria-label="How often" className="flex flex-wrap gap-2">{OFTEN.map(({ name }, index) => <button key={name} type="button" aria-pressed={often === index} onClick={() => setOften(index)} className={chip(often === index)}>{name}</button>)}</div>
          <h3 className="mb-3 mt-7 font-semibold">Anything extra?</h3>
          <div role="group" aria-label="Extras" className="flex flex-wrap gap-2">{EXTRAS.map(({ name }, index) => { const on = extras.includes(index); return <button key={name} type="button" aria-pressed={on} onClick={() => toggle(index)} className={chip(on)}>{on ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}{name}</button>; })}</div>
        </div>
        <div className="flex flex-col justify-between gap-8 rounded-3xl bg-primary p-6 text-primary-foreground sm:p-10">
          <div aria-live="polite"><p className="text-lg font-semibold">{OFTEN[often].name}</p><p className="mt-2 text-8xl font-bold leading-none tracking-[-0.05em] tabular-nums sm:text-9xl">${price}</p><p className="mt-4 flex items-center gap-2 font-medium"><Clock size={18} aria-hidden="true" />{Math.floor(minutes / 60)} hours {minutes % 60 ? `${minutes % 60} minutes` : ""}, products included</p></div>
          {/* Each room is a tile that pops in. */}
          <ul aria-hidden="true" className="flex min-h-26 flex-wrap content-end gap-2">{Array.from({ length: rooms + baths }, (_, index) => <li key={index < rooms ? `room-${index}` : `bath-${index - rooms}`} className="visit-room grid size-12 place-items-center rounded-2xl bg-background text-foreground">{index < rooms ? <House size={20} /> : <Bath size={20} />}</li>)}</ul>
          <Button size="lg" fullWidth className="rounded-full bg-background text-foreground hover:bg-background/90">Book this visit</Button>
        </div>
      </div>
    </section>
  );
}
