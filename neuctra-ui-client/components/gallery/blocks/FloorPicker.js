"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";

// From the top floor down. An empty price means sold.
const FLOORS = [
  { name: "Ninth", rooms: 4, size: 312, terrace: 140, price: "$3.95 million", text: "The whole floor, with a terrace on all four sides.", photo: "/gallery/photos/lux-living.webp", alt: "A pale living room with long sofas and a stone table" },
  { name: "Eighth", rooms: 4, size: 268, terrace: 62, price: "$2.98 million", text: "Two levels, joined by one oak stair.", photo: "/gallery/photos/lux-steps.webp", alt: "Floating wooden steps against a concrete wall" },
  { name: "Seventh", rooms: 3, size: 214, terrace: 38, price: "$2.24 million", text: "The kitchen looks west. Dinner has the best light.", photo: "/gallery/photos/lux-kitchen.webp", alt: "A black kitchen with a marble island" },
  { name: "Sixth", rooms: 3, size: 214, terrace: 38, price: "", text: "Sold in March to a family of five.", photo: "/gallery/photos/lux-bath.webp", alt: "A black marble bathroom with a round basin" },
  { name: "Fifth", rooms: 3, size: 196, terrace: 30, price: "$1.92 million", text: "Three bedrooms, each with its own bath.", photo: "/gallery/photos/lux-counter.webp", alt: "A dark kitchen wall with warm light under the cabinets" },
  { name: "Fourth", rooms: 2, size: 148, terrace: 22, price: "$1.39 million", text: "The smallest one, and the quietest.", photo: "/gallery/photos/lux-shower.webp", alt: "A marble shower with a warm lit shelf" },
];
const ROOMS = [0, 2, 3, 4]; // 0 shows every home
const LARGEST = Math.max(...FLOORS.map(({ size }) => size));
const CSS = `
@media (prefers-reduced-motion: no-preference) { .floor-photo { animation: floor-photo .7s cubic-bezier(.22,1,.36,1) both; } }
@keyframes floor-photo { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0); } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-background";

/** The house from the side. Each bar is a floor, as wide as the home is large. */
export default function FloorPicker() {
  const [rooms, setRooms] = useState(0);
  const [open, setOpen] = useState(0);
  const floor = FLOORS[open];
  // Keep the open floor inside the filter.
  const filter = (count) => { setRooms(count); if (count && floor.rooms !== count) setOpen(FLOORS.findIndex((item) => item.rooms === count)); };
  return (
    <section className="mx-auto max-w-7xl px-3 py-16 sm:px-6 sm:py-20">
      <style>{CSS}</style>
      <div className="rounded-3xl bg-foreground p-5 text-background sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">Choose a floor</h2>
          <div role="group" aria-label="Bedrooms" className="flex flex-wrap gap-2">{ROOMS.map((count) => <button key={count} type="button" aria-pressed={rooms === count} onClick={() => filter(count)} className={`min-h-11 cursor-pointer rounded-full px-5 font-medium transition-colors duration-300 ${focus} ${rooms === count ? "bg-background text-foreground" : "bg-background/15"}`}>{count ? `${count} bedrooms` : "All homes"}</button>)}</div>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
          <div role="group" aria-label="Floors, from the top" className="flex flex-col gap-1.5">
            {FLOORS.map(({ name, size, price, rooms: beds }, index) => (
              <button key={name} type="button" aria-pressed={open === index} disabled={rooms > 0 && beds !== rooms} onClick={() => setOpen(index)} className={`group flex min-h-14 flex-1 cursor-pointer disabled:cursor-default disabled:opacity-45 ${focus}`}>
                <span style={{ width: `${(size / LARGEST) * 100}%` }} className={`flex items-center justify-between gap-3 rounded-xl px-4 text-lg font-medium transition-colors duration-500 sm:px-5 ${open === index ? "bg-background text-foreground" : "bg-background/15 group-enabled:group-hover:bg-background/30"}`}><span>{name}</span><span className="text-sm max-sm:hidden">{price ? `${size} m²` : "Sold"}</span></span>
              </button>
            ))}
          </div>
          <div>
            <div className="h-72 overflow-hidden rounded-2xl bg-background/15 sm:h-[25rem]"><img key={open} src={floor.photo} alt={floor.alt} width={1280} height={853} loading="lazy" className="floor-photo size-full object-cover" /></div>
            <div aria-live="polite" className="mt-6 flex flex-wrap items-start justify-between gap-6">
              <div><h3 className="text-3xl font-semibold tracking-tight">{floor.name} floor</h3><p className="mt-2 max-w-xs leading-7">{floor.text}</p></div>
              <dl className="flex gap-6">{[["Bedrooms", floor.rooms], ["Inside m²", floor.size], ["Outside m²", floor.terrace]].map(([label, count]) => <div key={label} className="flex flex-col-reverse"><dt className="text-sm">{label}</dt><dd className="text-4xl font-semibold tabular-nums tracking-tight">{count}</dd></div>)}</dl>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-background/30 pt-5"><p className="text-xl font-medium">{floor.price || "This home is sold"}</p><Button size="lg" className="rounded-full bg-background text-foreground hover:bg-background/90">{floor.price ? "See this floor" : "Ask about others"}</Button></div>
          </div>
        </div>
      </div>
    </section>
  );
}
