"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";
import { Plus, Undo2 } from "lucide-react";

// left and top: where the spot sits in the room photo, in percent.
const SPOTS = [
  { name: "Light", left: 60, top: 27, problem: "It flickers", text: "Often the switch, not the lamp. We check both.", price: 60, minutes: 40, photo: "/gallery/photos/fix-bulb.webp", alt: "A man screwing a bulb into a ceiling lamp" },
  { name: "Tap", left: 52, top: 52, problem: "It drips", text: "A new washer, a clean seat, a dry sink.", price: 55, minutes: 35, photo: "/gallery/photos/fix-tap.webp", alt: "A chrome tap with a thin thread of water" },
  { name: "Socket", left: 6, top: 50, problem: "It is loose", text: "Please do not use it until we have been.", price: 65, minutes: 45, photo: "/gallery/photos/fix-socket.webp", alt: "A screwdriver fixing two open wall sockets" },
  { name: "Cupboard", left: 33, top: 68, problem: "It hangs", text: "New screws, straight hinges, a door that shuts.", price: 50, minutes: 30, photo: "/gallery/photos/fix-hinge.webp", alt: "A hand holding a hinge against a white door" },
  { name: "Door", left: 86, top: 57, problem: "It sticks", text: "Two millimetres off the edge, oil on the hinges.", price: 80, minutes: 60, photo: "/gallery/photos/fix-frame.webp", alt: "A man on a ladder working on a door frame" },
  { name: "Wall", left: 24, top: 32, problem: "It has a hole", text: "Fill, sand, paint. You will not find it again.", price: 110, minutes: 90, photo: "/gallery/photos/fix-patch.webp", alt: "A man filling holes in a white wall" },
];
// The close-up opens from the spot you pressed.
const CSS = `
@media (prefers-reduced-motion: no-preference) { .press-photo { animation: press-photo .9s cubic-bezier(.22,1,.36,1) both; } }
@keyframes press-photo { from { clip-path: circle(0% at var(--x) var(--y)); } to { clip-path: circle(150% at var(--x) var(--y)); } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export default function PressHero() {
  const [open, setOpen] = useState(null);
  const spot = SPOTS[open];
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 text-foreground sm:px-6 sm:py-12">
      <style>{CSS}</style>
      <div className="grid items-stretch gap-6 lg:grid-cols-[.62fr_1fr] lg:gap-8">
        <div className="flex flex-col justify-between gap-6">
          <h1 className="text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.05em] sm:text-7xl">Home repairs, priced upfront</h1>
          <p aria-live="polite" className="min-h-24 max-w-md text-lg leading-7 text-secondary">{spot ? <><b className="block text-xl font-semibold text-foreground">{spot.name}: ${spot.price}, about {spot.minutes} minutes</b>{spot.problem}. {spot.text}</> : "Press what is broken in the kitchen. You see the price, the time and what we do about it."}</p>
          <ul className="grid grid-cols-2 gap-2 max-lg:hidden">{SPOTS.map(({ name, price }, index) => <li key={name}><button type="button" aria-pressed={open === index} onClick={() => setOpen(open === index ? null : index)} className={`flex min-h-13 w-full cursor-pointer items-center justify-between rounded-2xl px-5 text-lg font-semibold transition-colors duration-300 ${focus} ${open === index ? "bg-foreground text-background" : "bg-muted hover:text-primary"}`}>{name}<span className="tabular-nums">${price}</span></button></li>)}</ul>
          <div><Button size="lg" className="rounded-full">Book someone</Button></div>
        </div>
        <div className="relative aspect-[3/2] self-center overflow-hidden rounded-3xl bg-muted">
          <img src="/gallery/photos/fix-room.webp" alt="A bright kitchen with a table, glass lamps, white cupboards and a garden door" width={1800} height={1200} fetchPriority="high" className="absolute inset-0 size-full object-fill" />
          {SPOTS.map(({ name, left, top }, index) => (
            <button key={name} type="button" aria-label={`${name} is broken`} tabIndex={spot ? -1 : 0} onClick={() => setOpen(index)} style={{ left: `${left}%`, top: `${top}%` }} className={`group absolute grid min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full ${focus} ${left < 10 ? "sm:-translate-x-1/4" : ""}`}>
              <span className="flex items-center gap-1.5 rounded-full bg-background p-1.5 font-semibold transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground sm:py-2 sm:pl-2.5 sm:pr-4"><Plus size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-90 motion-reduce:transform-none" /><span className="max-sm:hidden">{name}</span></span>
            </button>
          ))}
          {spot && (
            <div key={open} style={{ "--x": `${spot.left}%`, "--y": `${spot.top}%` }} className="press-photo absolute inset-0 bg-muted">
              <img src={spot.photo} alt={spot.alt} width={1280} height={853} className="size-full object-cover" />
              <button type="button" onClick={() => setOpen(null)} className={`absolute bottom-4 left-4 flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-background px-5 font-semibold ${focus}`}><Undo2 size={18} aria-hidden="true" />Back to the kitchen</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
