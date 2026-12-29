"use client";

import { useState } from "react";

const WEEKS = [
  { left: "8", name: "Tell us the date", text: "The last days of a month go first.", photo: "/gallery/photos/move-talk.webp" },
  { left: "7", name: "Sell and give away", text: "If you did not touch it last year, it does not need a van.", photo: "/gallery/photos/move-chair.webp" },
  { left: "6", name: "Tell the landlord", text: "And ask for a time to hand over the keys.", photo: "/gallery/photos/move-keys.webp" },
  { left: "5", name: "Fold the boxes", text: "We bring them for free. Forty for two rooms is a good guess.", photo: "/gallery/photos/move-flat.webp" },
  { left: "4", name: "New address", text: "Bank, doctor, insurance, internet. Internet first.", photo: "/gallery/photos/laptop-hands.webp" },
  { left: "3", name: "Pack the cellar", text: "And everything you only use at Christmas.", photo: "/gallery/photos/move-stuff.webp" },
  { left: "2", name: "Keep the street free", text: "We put up the parking signs. You tell the neighbours.", photo: "/gallery/photos/move-vest.webp" },
  { left: "1", name: "Pack the kitchen", text: "Keep two plates, two forks and the coffee maker.", photo: "/gallery/photos/move-wrap.webp" },
  { left: "0", name: "Moving day", text: "Have breakfast, open the doors, point at things.", photo: "/gallery/photos/move-van.webp" },
];

/** Nine photos in a row, one of them open. */
export default function WeekCountdown() {
  const [open, setOpen] = useState(3);
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6"><h2 className="text-balance text-4xl font-semibold leading-none tracking-[-0.045em] sm:text-6xl">Eight weeks to go</h2><p className="max-w-sm text-lg leading-7 text-secondary">One small thing a week, and moving day is just a day.</p></div>
      <ol className="mt-10 flex flex-col gap-2 lg:h-[33rem] lg:flex-row">
        {WEEKS.map(({ left, name, text, photo }, index) => {
          const on = open === index;
          return (
            <li key={left} className={`relative min-w-0 overflow-hidden rounded-3xl bg-muted transition-[flex-grow,height] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none max-lg:flex-none lg:h-auto lg:basis-0 ${on ? "h-96 lg:grow-[8]" : "h-16 lg:grow"}`}>
              <img src={photo} alt="" width={1280} height={853} loading="lazy" className="absolute left-1/2 top-1/2 h-96 w-full max-w-none -translate-x-1/2 -translate-y-1/2 object-cover lg:h-full lg:w-[46rem]" />
              <button type="button" aria-expanded={on} aria-label={Number(left) ? `${left} ${left === "1" ? "week" : "weeks"} left: ${name}` : name} onClick={() => setOpen(index)} className="absolute inset-0 cursor-pointer rounded-3xl focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary">
                <span className={`absolute left-3 top-2.5 grid place-items-center rounded-full font-semibold tabular-nums transition-all duration-500 motion-reduce:transition-none lg:top-3 ${on ? "size-20 bg-primary text-5xl text-primary-foreground lg:size-28 lg:text-7xl" : "size-11 bg-background text-xl"}`}>{left}</span>
              </button>
              <div aria-hidden={!on} className={`pointer-events-none absolute inset-x-3 bottom-3 rounded-2xl bg-background p-5 transition-[opacity,translate] duration-500 motion-reduce:transition-none lg:right-auto lg:w-[23rem] ${on ? "delay-200" : "translate-y-6 opacity-0"}`}><h3 className="text-3xl font-semibold tracking-tight">{name}</h3><p className="mt-1.5 leading-6 text-secondary">{text}</p></div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
