"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

const THINGS = [["Fold", 159, "fold"], ["Pebble", 89, "buds"], ["Loop", 179, "loop"], ["Brick", 79, "brick"], ["Slip", 39, "mouse"], ["Long Cable", 15, "cable"], ["Player Two", 45, "pad"], ["Desk Line", 99, "headset"]].map(([name, price, file]) => ({ name, price, photo: `/gallery/photos/store-${file}.webp` }));
const OFF = [0, 0, 10, 15]; // percent off for the number of things in the box
const CSS = `
.bundle-drop { animation: bundle-drop .6s cubic-bezier(.2,1.2,.3,1) both; }
@keyframes bundle-drop { from { transform: translateY(-60%) rotate(-14deg) scale(.7); } }
@media (prefers-reduced-motion: reduce) { .bundle-drop { animation: none; } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export default function BundleBuilder() {
  const [box, setBox] = useState(["Fold"]);
  const [sent, setSent] = useState(false);
  const inside = box.map((name) => THINGS.find((item) => item.name === name));
  const full = inside.reduce((sum, item) => sum + item.price, 0);
  const total = Math.round(full * (1 - OFF[box.length] / 100));
  const toggle = (name) => { setSent(false); setBox((list) => (list.includes(name) ? list.filter((item) => item !== name) : list.length < 3 ? [...list, name] : list)); };
  const add = () => { setSent(true); window.dispatchEvent(new CustomEvent("shop:add", { detail: { name: `Box: ${box.join(", ")}`, price: total, photo: inside[0].photo } })); };
  return (
    <section id="box" className="@container scroll-mt-18 px-3 py-6 sm:px-5">
      <style>{CSS}</style>
      <div className="grid gap-3 rounded-[2.5rem] bg-primary p-3 text-primary-foreground @4xl:grid-cols-[1fr_1.25fr]">
        <div className="flex flex-col justify-between gap-8 p-4 @4xl:p-7">
          <div><h2 className="text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">Put three in one box</h2><p className="mt-4 max-w-md text-lg leading-7">Two things take 10% off. Three take 15%. One box, one delivery, less tape.</p></div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p aria-live="polite"><span className="block text-6xl font-semibold tabular-nums tracking-tight sm:text-7xl">${total}</span><span className="mt-1 block text-lg">{OFF[box.length] ? `You keep $${full - total}` : box.length ? "Add one more for 10% off" : "The box is empty"}</span></p>
            <button type="button" disabled={box.length < 2} onClick={add} className={`min-h-14 cursor-pointer rounded-full bg-foreground px-7 font-semibold text-background transition-opacity disabled:cursor-not-allowed disabled:opacity-60 ${focus}`}>{sent ? "In your bag" : "Add the box"}</button>
          </div>
        </div>
        <div className="grid gap-3 rounded-[2.1rem] bg-background p-3 text-foreground">
          <ol className="grid grid-cols-3 gap-2 sm:gap-3">
            {[0, 1, 2].map((slot) => {
              const item = inside[slot];
              return (
                <li key={slot} className="relative aspect-square overflow-hidden rounded-[1.6rem] border-2 border-dashed border-foreground/40">
                  {item ? <button type="button" aria-label={`Take ${item.name} out`} onClick={() => toggle(item.name)} className={`group absolute -inset-0.5 cursor-pointer overflow-hidden rounded-[1.6rem] bg-[#f0f0ed] ${focus}`}><img key={item.name} src={item.photo} alt="" width={300} height={300} loading="lazy" className="bundle-drop size-full object-cover" /><span aria-hidden="true" className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-[#15130a] text-white"><X size={15} /></span></button> : <span className="grid size-full place-items-center text-secondary">{slot + 1}</span>}
                </li>
              );
            })}
          </ol>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {THINGS.map(({ name, price, photo }) => {
              const on = box.includes(name);
              return <li key={name}><button type="button" aria-pressed={on} disabled={!on && box.length === 3} onClick={() => toggle(name)} className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl p-1.5 pr-4 text-left font-medium transition-colors duration-300 disabled:cursor-not-allowed ${on ? "bg-foreground text-background" : "bg-muted enabled:hover:bg-primary enabled:hover:text-primary-foreground"} ${focus}`}><img src={photo} alt="" width={96} height={96} loading="lazy" className="size-12 rounded-xl object-cover" /><span className="flex-1">{name}</span><span className="tabular-nums">${price}</span><Plus size={18} aria-hidden="true" className={`transition-transform duration-500 motion-reduce:transition-none ${on ? "rotate-45" : ""}`} /></button></li>;
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
