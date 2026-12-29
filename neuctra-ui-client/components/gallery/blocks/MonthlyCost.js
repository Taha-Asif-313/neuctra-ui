"use client";

import { useState } from "react";
import { Slider } from "@neuctra/ui";

const HOMES = [
  { name: "Mill Terrace 9", price: 395000, photo: "/gallery/photos/home-terrace.webp", alt: "Brick terraced houses with dark front doors" },
  { name: "The Orchard", price: 520000, photo: "/gallery/photos/home-orchard.webp", alt: "A small red cottage between apple trees" },
  { name: "Slate House", price: 610000, photo: "/gallery/photos/home-lawn.webp", alt: "A grey modern house with tall windows on a green lawn" },
  { name: "Ivy House", price: 845000, photo: "/gallery/photos/home-cottage.webp", alt: "A stone house covered in ivy behind pink roses" },
];
const CSS = `
@media (prefers-reduced-motion: no-preference) { .cost-photo { animation: cost-photo .8s cubic-bezier(.22,1,.36,1) both; } }
@keyframes cost-photo { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0); } }`;
const money = (value) => `$${Math.round(value).toLocaleString("en-US")}`;

/** A normal annuity loan: the same amount every month until it is paid. */
function monthly(amount, rate, years) {
  const month = rate / 1200;
  return (amount * month) / (1 - (1 + month) ** (-years * 12));
}

export default function MonthlyCost() {
  const [home, setHome] = useState(0);
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(3.6);
  const [years, setYears] = useState(30);
  const { name, price, photo, alt } = HOMES[home];
  const own = (price * down) / 100;
  const loan = price - own;
  const pay = monthly(loan, rate, years);
  const parts = [
    { label: "You bring", sum: own, tone: "bg-background" },
    { label: "The bank lends", sum: loan, tone: "bg-primary" },
    { label: "Interest in all", sum: pay * years * 12 - loan, tone: "bg-background/40" },
  ];
  return (
    <section className="mx-auto max-w-7xl px-3 py-16 sm:px-6 sm:py-20">
      <style>{CSS}</style>
      <div className="grid gap-3 rounded-3xl bg-foreground p-3 text-background lg:grid-cols-[1fr_1.2fr]">
        <div className="relative min-h-[26rem] overflow-hidden rounded-2xl bg-background/15">
          <img key={home} src={photo} alt={alt} width={1280} height={853} loading="lazy" className="cost-photo absolute inset-0 size-full object-cover" />
          <div role="group" aria-label="Home" className="absolute inset-x-3 bottom-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-background p-1.5 text-foreground">{HOMES.map((item, index) => <button key={item.name} type="button" aria-pressed={home === index} onClick={() => setHome(index)} className={`min-h-14 cursor-pointer rounded-xl px-3 text-left leading-tight transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-primary ${home === index ? "bg-foreground text-background" : "hover:bg-muted"}`}><b className="block font-semibold">{item.name}</b><span className="text-sm tabular-nums">{money(item.price)}</span></button>)}</div>
        </div>
        <div className="flex flex-col justify-between gap-7 p-3 sm:p-7">
          <h2 className="text-balance text-4xl font-semibold leading-none tracking-[-0.045em] sm:text-5xl">What {name} costs a month</h2>
          <p aria-live="polite" className="text-7xl font-semibold leading-[0.8] tracking-[-0.065em] tabular-nums sm:text-9xl">{money(pay)}</p>
          <div className="grid gap-5 rounded-2xl bg-background p-5 text-foreground">
            <Slider label="Your own money" min={5} max={60} step={5} value={down} onChange={setDown} showValue formatValue={(value) => `${value}%`} />
            <Slider label="Interest a year" min={1} max={8} step={0.1} value={rate} onChange={setRate} showValue formatValue={(value) => `${value.toFixed(1)}%`} />
            <Slider label="Years to pay" min={10} max={35} step={1} value={years} onChange={setYears} showValue />
          </div>
          <div>
            <div aria-hidden="true" className="flex h-5 gap-1.5">{parts.map(({ label, sum, tone }) => <span key={label} style={{ flexGrow: sum }} className={`min-w-2 basis-0 rounded-full transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none ${tone}`} />)}</div>
            <ul className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-3">{parts.map(({ label, sum, tone }) => <li key={label} className="flex justify-between gap-3 sm:block"><span className="flex items-center gap-2"><span aria-hidden="true" className={`size-3 rounded-full ${tone}`} />{label}</span><b className="font-semibold tabular-nums sm:block sm:text-xl">{money(sum)}</b></li>)}</ul>
            <p className="mt-4 text-sm">An estimate, not an offer. Taxes and fees come on top.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
