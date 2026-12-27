"use client";

import { useState } from "react";
import { Select } from "@neuctra/ui";

const PAIRS = [
  { name: "Hush", photo: "/gallery/photos/store-hush.webp", price: 249, hours: 38, quiet: 9, weight: 260, best: "trains and planes" },
  { name: "Fold", photo: "/gallery/photos/store-fold.webp", price: 159, hours: 26, quiet: 4, weight: 190, best: "walking and coats" },
  { name: "Daylight", photo: "/gallery/photos/store-daylight.webp", price: 129, hours: 50, quiet: 2, weight: 150, best: "wearing all day" },
  { name: "Desk Line", photo: "/gallery/photos/store-headset.webp", price: 99, hours: 20, quiet: 3, weight: 165, best: "calls, and more calls" },
];
const ROWS = [["Battery", "hours", (value) => `${value} h`, 50], ["Keeps noise out", "quiet", (value) => `${value} of 10`, 10], ["Weight", "weight", (value) => `${value} g`, 300], ["Price", "price", (value) => `$${value}`, 260]];
const less = ["weight", "price"]; // where the smaller number wins

export default function CompareTwo() {
  const [picks, setPicks] = useState(["Hush", "Daylight"]);
  const sides = picks.map((name) => PAIRS.find((item) => item.name === name));
  const wins = (key, side) => (less.includes(key) ? sides[side][key] < sides[1 - side][key] : sides[side][key] > sides[1 - side][key]);
  // Picking the pair that is on the other side swaps the two.
  const pick = (side, name) => setPicks((now) => { const next = [...now]; if (now[1 - side] === name) next[1 - side] = now[side]; next[side] = name; return next; });
  return (
    <section id="compare" className="@container scroll-mt-18 px-3 py-12 text-foreground sm:px-5 sm:py-20">
      <h2 className="mx-auto max-w-4xl text-balance text-center text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">Two pairs. One gets to come home.</h2>
      <div className="mt-8 grid grid-cols-2 gap-3 @4xl:grid-cols-[1fr_1.5fr_1fr]">
        {sides.map((item, side) => (
          <div key={side} className={`flex flex-col justify-between overflow-hidden rounded-[2.25rem] bg-muted ${side ? "@4xl:order-3" : "@4xl:order-1"}`}>
            <div className="relative aspect-square overflow-hidden rounded-[2.25rem] bg-[#f0f0ed]">{PAIRS.map(({ name, photo }) => <img key={name} src={photo} alt="" width={900} height={900} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-[cubic-bezier(.6,0,.1,1)] motion-reduce:transition-none" style={{ transform: name === item.name ? "none" : `translateX(${side ? 102 : -102}%)` }} />)}</div>
            <p className="px-4 pt-4 text-xl font-semibold leading-tight tracking-tight @4xl:px-6 @4xl:text-2xl">Best for {item.best}</p><div className="p-3 @4xl:p-5"><Select label={side ? "Second pair" : "First pair"} labelClassName="sr-only" value={item.name} onValueChange={(value) => pick(side, value)} options={PAIRS.map(({ name }) => ({ value: name, label: name }))} /></div>
          </div>
        ))}
        <div className="col-span-2 grid content-center gap-7 rounded-[2.25rem] bg-foreground p-6 text-background @4xl:p-10 @4xl:order-2 @4xl:col-span-1">
          <dl className="grid gap-7">{ROWS.map(([label, key, show, top]) => (
            <div key={key}>
              <dt className="text-center font-medium">{label}</dt>
              <dd className="mt-2 grid grid-cols-2 gap-1.5">
                {[0, 1].map((side) => <span key={side} className={side ? "" : "text-right"}><span className={`flex h-5 overflow-hidden bg-background/15 ${side ? "rounded-r-full" : "rounded-l-full"}`}><span className={`h-full w-full transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${side ? "origin-left" : "origin-right"} ${wins(key, side) ? "bg-primary" : "bg-background"}`} style={{ transform: `scaleX(${sides[side][key] / top})` }} /></span><span className="mt-1.5 block px-2 text-xl font-semibold tabular-nums"><span className="sr-only">{sides[side].name}: </span>{show(sides[side][key])}</span></span>)}
              </dd>
            </div>
          ))}</dl>
          <p className="flex items-center justify-center gap-2 text-sm"><span aria-hidden="true" className="size-3 rounded-full bg-primary" />The better number in each row</p>
        </div>
      </div>
    </section>
  );
}
