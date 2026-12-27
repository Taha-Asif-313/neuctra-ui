"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

const file = (name) => `/gallery/photos/store-${name}.webp`;
const PEOPLE = ["a runner", "a parent", "a gamer", "a new boss", "myself"];
const SPEND = ["under $50", "about $100", "more"];
const CABLE = { name: "Long Cable", price: 15, photo: file("cable"), why: "Everyone says they have one. Nobody does." };
const PEBBLE = { name: "Pebble", price: 89, photo: file("buds"), why: "They stay in, even uphill." };
const FOUND = {
  "a runner": [{ ...CABLE, why: "The one by the front door is always missing." }, PEBBLE, { name: "Miles", price: 249, photo: file("miles"), why: "Nine days on a charge, so it gets worn." }],
  "a parent": [{ name: "Slip", price: 39, photo: file("mouse"), why: "Easier than the pad on the laptop." }, { name: "Daylight", price: 129, photo: file("daylight"), why: "Light enough to forget on your head." }, { name: "Glass", price: 449, photo: file("glass"), why: "Fits the hand and the handbag." }],
  "a gamer": [{ name: "Player Two", price: 45, photo: file("pad"), why: "So there is finally a second one." }, { name: "Desk Line", price: 99, photo: file("headset"), why: "The team will hear every word." }, { name: "Hush", price: 249, photo: file("hush"), why: "For you, really. It is quiet in there." }],
  "a new boss": [{ name: "Slip", price: 39, photo: file("mouse"), why: "Useful, and not too friendly." }, { name: "Round Keys", price: 89, photo: file("keys"), why: "Quiet enough for a shared office." }, { name: "Moon", price: 349, photo: file("moon"), why: "It makes a corner office of any corner." }],
  myself: [CABLE, { name: "Brick", price: 79, photo: file("brick"), why: "Summer is short." }, { name: "Slab", price: 699, photo: file("slab"), why: "You have read the reviews twice already." }],
};
const CSS = `
.gift-in { animation: gift-in .7s cubic-bezier(.2,.9,.2,1) both; }
@keyframes gift-in { from { transform: translateX(18%) rotate(10deg) scale(.86); } }
@media (prefers-reduced-motion: reduce) { .gift-in { animation: none; } }`;

export default function GiftFinder() {
  const [who, setWho] = useState("a runner");
  const [spend, setSpend] = useState("about $100");
  const gift = FOUND[who][SPEND.indexOf(spend)];
  const chip = (on) => `min-h-12 cursor-pointer rounded-full px-6 text-lg font-medium transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground ${on ? "bg-primary text-primary-foreground" : "bg-background hover:bg-foreground hover:text-background"}`;
  return (
    <section id="gift" className="@container scroll-mt-18 px-3 py-6 text-foreground sm:px-5">
      <style>{CSS}</style>
      <div className="grid gap-3 rounded-[2.5rem] bg-muted p-3 @4xl:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col justify-between gap-9 p-3 @4xl:p-7">
          <h2 className="max-w-xl text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">Two questions, one present</h2>
          <fieldset><legend className="mb-3 text-xl font-medium">It is for</legend><div className="flex flex-wrap gap-2">{PEOPLE.map((name) => <button key={name} type="button" aria-pressed={who === name} onClick={() => setWho(name)} className={chip(who === name)}>{name}</button>)}</div></fieldset>
          <fieldset><legend className="mb-3 text-xl font-medium">I want to spend</legend><div className="flex flex-wrap gap-2">{SPEND.map((name) => <button key={name} type="button" aria-pressed={spend === name} onClick={() => setSpend(name)} className={chip(spend === name)}>{name}</button>)}</div></fieldset>
        </div>
        <div className="flex flex-col overflow-hidden rounded-[2.1rem] bg-background p-2">
          <div className="aspect-square overflow-hidden rounded-[1.8rem] bg-[#f0f0ed]"><img key={gift.name} src={gift.photo} alt="" width={900} height={900} loading="lazy" className="gift-in size-full object-cover" /></div>
          <div aria-live="polite" className="flex flex-1 items-end justify-between gap-4 p-5"><div><p className="text-3xl font-semibold tracking-tight">{gift.name}, ${gift.price}</p><p className="mt-1 text-lg leading-7 text-secondary">{gift.why}</p></div><button type="button" aria-label={`Add ${gift.name} to your bag`} onClick={() => window.dispatchEvent(new CustomEvent("shop:add", { detail: { name: gift.name, price: gift.price, photo: gift.photo } }))} className="grid size-14 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 hover:rotate-90 active:scale-90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transform-none"><Plus size={22} aria-hidden="true" /></button></div>
        </div>
      </div>
    </section>
  );
}
