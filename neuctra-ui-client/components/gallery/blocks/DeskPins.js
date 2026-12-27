"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";

const PINS = [
  { name: "Hush", price: 249, line: "On the desk, one hand away", photo: "/gallery/photos/store-hush.webp", x: 24, y: 89 },
  { name: "Round Keys", price: 89, line: "Three computers, one keyboard", photo: "/gallery/photos/store-keys.webp", x: 50, y: 89 },
  { name: "Slip", price: 39, line: "A year on one battery", photo: "/gallery/photos/store-mouse.webp", x: 68, y: 86 },
  { name: "Moon", price: 349, line: "Hides behind the plant", photo: "/gallery/photos/store-moon.webp", x: 22, y: 65 },
];
// The photo starts zoomed in and settles while the section comes up.
const CSS = `
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) { .desk-view { view-timeline: --desk; } .desk-photo { animation: desk-photo linear both; animation-timeline: --desk; animation-range: entry 20% cover 50%; } } }
@keyframes desk-photo { from { transform: scale(1.3); } }`;

export default function DeskPins() {
  const [on, setOn] = useState(0);
  const [added, setAdded] = useState([]);
  const pin = PINS[on];
  const add = (items) => {
    items.forEach(({ name, price, photo }) => window.dispatchEvent(new CustomEvent("shop:add", { detail: { name, price, photo } })));
    setAdded((list) => [...new Set([...list, ...items.map((item) => item.name)])]);
  };
  const has = added.includes(pin.name);
  return (
    <section id="desk" className="@container scroll-mt-18 px-3 py-6 text-foreground sm:px-5">
      <style>{CSS}</style>
      <div className="desk-view grid gap-3 @4xl:grid-cols-[2.1fr_1fr]">
        <div className="relative aspect-[3/2] overflow-clip rounded-[2.5rem]">
          <img src="/gallery/photos/store-desk.webp" alt="A wooden desk with a large screen, a keyboard, a mouse and headphones" width={1500} height={1000} loading="lazy" className="desk-photo absolute inset-0 size-full object-cover" />
          {PINS.map(({ name, x, y }, index) => (
            <button key={name} type="button" aria-label={`Show ${name}`} aria-pressed={on === index} onClick={() => setOn(index)} style={{ left: `${x}%`, top: `${y}%` }} className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-white"><span aria-hidden="true" className={`grid place-items-center rounded-full transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${on === index ? "size-10 rotate-90 bg-primary text-primary-foreground" : "size-7 bg-white text-black hover:size-9"}`}><Plus size={16} strokeWidth={2.5} /></span></button>
          ))}
        </div>
        <div className="flex flex-col rounded-[2.5rem] bg-muted p-3">
          <h2 className="px-4 pb-5 pt-4 text-4xl font-semibold leading-none tracking-[-0.04em]">Buy the desk, not the plant</h2>
          <div className="relative min-h-44 flex-1 overflow-hidden rounded-[1.9rem] bg-[#f0f0ed]">
            {PINS.map(({ name, photo }, index) => <img key={name} src={photo} alt="" width={900} height={900} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-[cubic-bezier(.6,0,.1,1)] motion-reduce:transition-none" style={{ transform: `translateY(${(index - on) * 101}%)` }} />)}
          </div>
          <div aria-live="polite" className="flex items-center justify-between gap-3 px-4 py-4"><div><p className="text-2xl font-semibold tracking-tight">{pin.name}, ${pin.price}</p><p className="text-secondary">{pin.line}</p></div><button type="button" aria-label={has ? `${pin.name} is added` : `Add ${pin.name}`} onClick={() => add([pin])} className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 hover:scale-105 active:scale-90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transform-none">{has ? <Check size={20} aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}</button></div>
          <button type="button" onClick={() => add(PINS)} className="min-h-14 cursor-pointer rounded-full bg-foreground px-6 font-semibold text-background focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground">Add all four, ${PINS.reduce((sum, item) => sum + item.price, 0)}</button>
        </div>
      </div>
    </section>
  );
}
