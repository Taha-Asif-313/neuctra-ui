"use client";

import { useState } from "react";
import { Button, Slider } from "@neuctra/ui";
import { Minus, Plus } from "lucide-react";

// size: cubic metres. count: how many are in the van at the start.
const THINGS = [
  { name: "Sofa", size: 2.2, count: 1, photo: "/gallery/photos/thing-sofa.webp" },
  { name: "Bed", size: 1.8, count: 1, photo: "/gallery/photos/thing-bed.webp" },
  { name: "Armchair", size: 0.9, count: 0, photo: "/gallery/photos/thing-chair.webp" },
  { name: "Fridge", size: 1, count: 0, photo: "/gallery/photos/thing-fridge.webp" },
  { name: "Washer", size: 0.6, count: 1, photo: "/gallery/photos/thing-washer.webp" },
  { name: "Piano", size: 1.6, count: 0, photo: "/gallery/photos/thing-piano.webp" },
  { name: "Television", size: 0.3, count: 1, photo: "/gallery/photos/thing-tv.webp" },
  { name: "Bicycle", size: 0.7, count: 0, photo: "/gallery/photos/thing-bike.webp" },
  { name: "Lamp", size: 0.2, count: 2, photo: "/gallery/photos/thing-lamp.webp" },
  { name: "Ten boxes", size: 0.9, count: 3, photo: "/gallery/photos/thing-boxes.webp" },
];
// most: how many cubic metres fit.
const VANS = [{ name: "Small van", people: 2, price: 290, most: 8 }, { name: "Big van", people: 2, price: 420, most: 16 }, { name: "Truck", people: 3, price: 690, most: 26 }, { name: "Truck, twice", people: 4, price: 1180, most: Infinity }];
const SHOWN = 19; // small photos that fit on the van
const CSS = `
@media (prefers-reduced-motion: no-preference) { .van-thing { animation: van-thing .5s cubic-bezier(.34,1.3,.64,1) both; } }
@keyframes van-thing { from { transform: translateY(6rem) scale(.2); opacity: 0; } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** The price is written on the side of the van. Everything you load shows up beside the open door. */
export default function VanLoader() {
  const [counts, setCounts] = useState(THINGS.map(({ count }) => count));
  const [floors, setFloors] = useState(2);
  const size = Math.round(THINGS.reduce((sum, thing, index) => sum + thing.size * counts[index], 0) * 10) / 10;
  const van = VANS.find(({ most }) => size <= most);
  const price = size ? Math.round((van.price + size * 14 + floors * size * 3.5) / 10) * 10 : 0;
  const loaded = counts.flatMap((count, thing) => Array.from({ length: count }, (_, copy) => ({ thing, copy })));
  const change = (place, by) => setCounts(counts.map((count, index) => (index === place ? count + by : count)));
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <style>{CSS}</style>
      <div className="flex flex-wrap items-end justify-between gap-6"><h2 className="text-5xl font-semibold leading-none tracking-[-0.045em] sm:text-7xl">Load the van</h2><p className="max-w-sm text-lg leading-7 text-secondary">Press what you own. The price on the door is the price you pay.</p></div>
      <div className="relative mt-8 h-[27rem] overflow-hidden rounded-3xl bg-[#e6e6e4] text-[#10201a] lg:h-[30rem]">
        <img src="/gallery/photos/move-door.webp" alt="The side of a white van with its door open and boxes inside" width={1700} height={1133} loading="lazy" className="absolute inset-0 size-full object-cover object-[16%_35%] sm:object-[0%_35%]" />
        <div className="absolute inset-y-0 left-0 flex w-[62%] flex-col justify-between p-5 sm:w-[46%] sm:p-9">
          <div aria-live="polite"><p className="text-[clamp(3.5rem,9vw,8.5rem)] font-semibold leading-[0.85] tracking-[-0.06em] tabular-nums">${price.toLocaleString("en-US")}</p><p className="mt-3 font-semibold sm:text-lg">{size ? `${van.name}, ${van.people} people, ${size.toFixed(1)} m³` : "The van is empty"}</p></div>
          <ul aria-hidden="true" className="flex flex-wrap gap-1.5 sm:w-4/5">{loaded.slice(0, SHOWN).map(({ thing, copy }) => <li key={`${thing}-${copy}`} className="van-thing size-9 overflow-hidden rounded-xl sm:size-12"><img src={THINGS[thing].photo} alt="" width={440} height={440} className="size-full object-cover" /></li>)}{loaded.length > SHOWN && <li className="grid size-9 place-items-center rounded-xl bg-[#10201a] text-sm font-bold text-white sm:size-12">+{loaded.length - SHOWN}</li>}</ul>
        </div>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 sm:grid-cols-5 xl:grid-cols-10">
        {THINGS.map(({ name, photo }, index) => {
          const count = counts[index];
          return (
            <li key={name} className="relative">
              <button type="button" aria-label={`Add ${name.toLowerCase()}, ${count} in the van`} disabled={count >= 12} onClick={() => change(index, 1)} className={`group block w-full cursor-pointer rounded-2xl text-left ${focus}`}>
                <span className={`relative block aspect-square overflow-hidden rounded-2xl border-4 bg-muted transition-colors duration-300 ${count ? "border-primary" : "border-transparent"}`}><img src={photo} alt="" width={440} height={440} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transform-none" />{!count && <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 grid size-9 place-items-center rounded-full bg-background"><Plus size={18} /></span>}</span>
                <span className="block px-1 pt-2 font-semibold">{name}</span>
              </button>
              {count > 0 && <span className="absolute right-2 top-2 flex items-center rounded-full bg-background p-1"><button type="button" aria-label={`Remove one ${name.toLowerCase()}`} onClick={() => change(index, -1)} className={`grid size-8 cursor-pointer place-items-center rounded-full bg-muted ${focus}`}><Minus size={15} aria-hidden="true" /></button><b className="min-w-7 text-center tabular-nums">{count}</b></span>}
            </li>
          );
        })}
      </ul>
      <div className="mt-8 grid items-end gap-6 sm:grid-cols-[1fr_auto] sm:gap-12"><Slider label="Floors without a lift, both homes" min={0} max={10} value={floors} onChange={setFloors} showValue /><Button size="lg" disabled={!size} className="rounded-full">Keep this price</Button></div>
    </section>
  );
}
