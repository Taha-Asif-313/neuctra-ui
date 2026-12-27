"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const NOTES = [
  { name: "Hush", bad: "They are not small.", good: "But the last flight we took was silent.", photo: "/gallery/photos/store-hush.webp" },
  { name: "Brick", bad: "The bass is a bit much indoors.", good: "In a garden it is exactly right.", photo: "/gallery/photos/store-brick.webp" },
  { name: "Loop", bad: "You charge it every other night.", good: "It is the only one that calls without a phone.", photo: "/gallery/photos/store-loop.webp" },
  { name: "Pebble", bad: "The shiny case picks up scratches.", good: "Nobody here has lost one yet.", photo: "/gallery/photos/store-buds.webp" },
  { name: "Slip", bad: "It looks like an office in 2009.", good: "It also outlived three nicer ones.", photo: "/gallery/photos/store-mouse.webp" },
  { name: "Player Two", bad: "It has a wire.", good: "So it is never flat when friends come over.", photo: "/gallery/photos/store-pad.webp" },
];
const round = "grid size-13 cursor-pointer place-items-center rounded-full bg-foreground text-background transition-transform duration-300 hover:scale-105 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transform-none";

/** In place of reviews: what the shop itself does not like about each thing. */
export default function FrankNotes() {
  const list = useRef(null);
  const move = (way) => list.current.scrollBy({ left: way * list.current.firstElementChild.offsetWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <section id="notes" className="@container scroll-mt-18 py-12 text-foreground sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6 px-5 sm:px-7">
        <div><h2 className="text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">The bad bit first</h2><p className="mt-4 max-w-lg text-lg leading-7 text-secondary">Everything we sell annoys us a little. This is how, so it does not surprise you at home.</p></div>
        <div className="flex gap-2"><button type="button" aria-label="Earlier notes" onClick={() => move(-1)} className={round}><ArrowLeft size={20} aria-hidden="true" /></button><button type="button" aria-label="More notes" onClick={() => move(1)} className={round}><ArrowRight size={20} aria-hidden="true" /></button></div>
      </div>
      <ul ref={list} tabIndex={0} aria-label="Notes" className="mt-8 flex snap-x snap-mandatory scroll-px-3 gap-3 overflow-x-auto px-3 [scrollbar-width:none] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-foreground sm:scroll-px-5 sm:px-5">
        {NOTES.map(({ name, bad, good, photo }) => (
          <li key={name} className="group flex w-[min(82cqw,25rem)] shrink-0 snap-start flex-col rounded-[2.5rem] bg-muted p-2">
            <div className="aspect-[8/7] overflow-hidden rounded-[2.1rem] bg-[#f0f0ed]"><img src={photo} alt={name} width={900} height={900} loading="lazy" className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transform-none" /></div>
            <div className="flex flex-1 flex-col p-5"><h3 className="text-lg font-medium">{name}</h3><p className="mt-2 text-balance text-3xl font-semibold leading-[1.05] tracking-tight">{bad}</p><p className="mt-auto pt-5 text-lg leading-7 text-secondary">{good}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
