"use client";

import { useState } from "react";
import { ArrowRight, Check, Plus } from "lucide-react";

const PARTS = [
  { name: "Identity", text: "Name, mark, two typefaces, two rules", price: 9000, weeks: 5 },
  { name: "Packaging", text: "Up to three boxes, ready for the printer", price: 7500, weeks: 4 },
  { name: "Signs", text: "One building, inside and out", price: 8000, weeks: 5 },
  { name: "Website", text: "Up to six pages you can edit yourself", price: 11000, weeks: 6 },
];
const START = 3000; // talking, travel and three weeks of drawing are in every project
const START_WEEKS = 3;

export default function ScopePicker() {
  const [chosen, setChosen] = useState([0]);
  const total = chosen.reduce((sum, index) => sum + PARTS[index].price, START);
  const weeks = chosen.reduce((sum, index) => sum + PARTS[index].weeks, START_WEEKS);
  const toggle = (index) => setChosen(chosen.includes(index) ? chosen.filter((other) => other !== index) : [...chosen, index].sort());
  return (
    <section id="price" className="mx-auto max-w-7xl scroll-mt-20 px-3 py-16 text-foreground sm:px-6 sm:py-24">
      <h2 className="max-w-4xl text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">Pick what you need, see what it costs</h2>
      <div className="mt-10 grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <div role="group" aria-label="Parts of the project" className="grid gap-3 sm:grid-cols-2">
          {PARTS.map(({ name, text, price, weeks: time }, index) => {
            const on = chosen.includes(index);
            return (
              <button key={name} type="button" aria-pressed={on} onClick={() => toggle(index)} className={`group flex min-h-36 cursor-pointer flex-col justify-between rounded-3xl p-5 text-left transition-colors duration-500 sm:min-h-52 sm:p-6 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-primary ${on ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                <span className="flex w-full items-start justify-between gap-4"><span className="text-3xl font-semibold tracking-tight">{name}</span><span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-full bg-background text-foreground transition-transform duration-500 motion-reduce:transition-none ${on ? "rotate-[360deg]" : "group-hover:rotate-90"}`}>{on ? <Check size={20} /> : <Plus size={20} />}</span></span>
                <span><span className="block leading-6">{text}</span><span className="mt-3 block text-lg font-semibold tabular-nums">${price.toLocaleString("en-US")}, {time} weeks</span></span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-col justify-between gap-8 rounded-3xl bg-foreground p-6 text-background sm:p-9">
          <div aria-live="polite"><p className="text-lg">Your project</p><p className="mt-2 text-6xl font-semibold tabular-nums tracking-[-0.045em] sm:text-8xl">${total.toLocaleString("en-US")}</p><p className="mt-2 text-lg">and about {weeks} weeks</p></div>
          {/* A year in weeks. The coloured ones are yours. */}
          <div aria-hidden="true" className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1.5">{Array.from({ length: 52 }, (_, index) => <span key={index} style={{ transitionDelay: `${(index % 13) * 20}ms` }} className={`aspect-square rounded-[30%] transition-colors duration-500 motion-reduce:transition-none ${index < weeks ? "bg-primary" : "bg-background/20"}`} />)}</div>
          <div><p className="leading-7">Every project starts with $3,000 and three weeks for listening and drawing. The price is fixed after that, even if we need longer.</p><a href="#contact" className="group mt-6 flex min-h-14 items-center justify-center gap-2 rounded-full bg-background px-6 text-lg font-semibold text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-background"><span>Ask for these dates</span><ArrowRight size={20} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" /></a></div>
        </div>
      </div>
    </section>
  );
}
