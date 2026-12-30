"use client";

import { useEffect, useState } from "react";
import { ArrowDown, Pause, Play, Plus } from "lucide-react";

const STAGE = [
  { name: "Fold", what: "Wireless headphones", price: 159, lines: ["Headphones", "that block noise"], photo: "/gallery/photos/store-fold.webp", alt: "Black folding headphones" },
  { name: "Brick", what: "Pocket speaker", price: 79, lines: ["A small speaker", "for outdoors"], photo: "/gallery/photos/store-brick.webp", alt: "A small black speaker with a wrist strap" },
  { name: "Desk Line", what: "Headset for calls", price: 99, lines: ["A clear headset", "for calls"], photo: "/gallery/photos/store-headset.webp", alt: "A black headset with a small microphone" },
];
const FACTS = [["16", "things in the whole shop. If two do the same job, we sell the better one."], ["30 days", "we live with each one before it goes on the shelf."], ["5 years", "we repair what we sell, at our own bench."]];
const STAY = 5500; // milliseconds on every product
const CSS = `
.stage-line { display: block; animation: stage-line .9s cubic-bezier(.2,.8,.2,1) both; }
@keyframes stage-line { from { transform: translateY(105%); } }
.stage-fill { transform-origin: left; animation: stage-fill ${STAY}ms linear both; }
@keyframes stage-fill { from { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .stage-line, .stage-fill { animation: none; } }`;

export default function StageHero() {
  const [on, setOn] = useState(0);
  const [playing, setPlaying] = useState(true);
  const item = STAGE[on];

  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setTimeout(() => setOn((on + 1) % STAGE.length), STAY);
    return () => clearTimeout(timer);
  }, [on, playing]);

  return (
    <section className="@container px-3 pb-3 text-foreground sm:px-5">
      <style>{CSS}</style>
      {/* The photos are shot on this orange, so the panel uses the same value and not the brand token. */}
      <div className="relative grid overflow-clip rounded-[2.5rem] bg-[#b45309] text-white @4xl:h-[clamp(34rem,calc(100svh-15.5rem),50rem)]">
        <div className="relative aspect-square max-h-[23rem] w-full @4xl:absolute @4xl:inset-y-0 @4xl:right-0 @4xl:max-h-none @4xl:h-full @4xl:w-[58%]">
          {STAGE.map(({ name, photo, alt }, index) => (
            <img key={name} src={photo} alt={alt} aria-hidden={on !== index} width={900} height={900} fetchPriority={index ? "low" : "high"} className="absolute inset-0 size-full object-contain transition-transform duration-1000 ease-[cubic-bezier(.6,0,.1,1)] motion-reduce:transition-none" style={{ transform: on === index ? "none" : `translateX(${index < on ? -190 : 120}%) rotate(${index < on ? -50 : 50}deg)` }} />
          ))}
        </div>
        <div className="relative flex flex-col justify-between gap-8 p-6 @4xl:h-full @4xl:p-12 max-[56rem]:-mt-4">
          <div>
            <h1 className="text-[clamp(2.9rem,9.6cqw,8.5rem)] font-semibold leading-[0.95] tracking-[-0.05em] @4xl:max-w-[62%] @4xl:text-[clamp(3.25rem,7cqw,8.5rem)]">{item.lines.map((line, index) => <span key={line} className="block overflow-clip pb-[.12em] -mb-[.06em]"><span className="stage-line" style={{ animationDelay: `${index * 110}ms` }}>{line}</span></span>)}</h1>
            <p className="mt-5 max-w-sm text-lg leading-7">Fourpin sells headphones, phones, watches and the bits that keep them going. Only the ones we would buy again.</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("shop:add", { detail: { name: item.name, price: item.price, photo: item.photo } }))} className="group inline-flex min-h-14 cursor-pointer items-center gap-4 rounded-full bg-[#15130a] py-2 pl-7 pr-2 font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"><span>Add {item.name}, ${item.price}</span><span className="grid size-10 place-items-center rounded-full bg-[#b45309] text-white transition-transform duration-500 group-hover:rotate-90 motion-reduce:transform-none"><Plus size={20} aria-hidden="true" /></span></button>
            <a href="#shop" className="inline-flex min-h-14 items-center gap-2 rounded-full bg-white px-7 font-semibold text-[#15130a] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">See all sixteen<ArrowDown size={18} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="flex items-center gap-2 px-6 pb-6 @4xl:absolute @4xl:bottom-10 @4xl:right-10 @4xl:p-0">
          {STAGE.map(({ name, what, photo }, index) => (
            <button key={name} type="button" aria-label={`Show ${name}, ${what.toLowerCase()}`} aria-pressed={on === index} onClick={() => { setOn(index); setPlaying(false); }} className={`relative size-18 cursor-pointer overflow-hidden rounded-3xl bg-white p-1.5 transition-transform duration-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none ${on === index ? "" : "scale-90"}`}>
              <img src={photo} alt="" width={120} height={120} className="size-full rounded-[1.1rem] object-cover" />
              {on === index && <span aria-hidden="true" className="absolute inset-x-3 bottom-3 h-1.5 overflow-hidden rounded-full bg-white"><span key={String(playing)} className={`block h-full bg-[#15130a] ${playing ? "stage-fill" : ""}`} /></span>}
            </button>
          ))}
          <button type="button" aria-label={playing ? "Pause the products" : "Play the products"} onClick={() => setPlaying(!playing)} className="grid size-12 cursor-pointer place-items-center rounded-full bg-white text-[#15130a] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:hidden">{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
        </div>
      </div>
      <dl className="mt-3 grid gap-3 @3xl:grid-cols-3">
        {FACTS.map(([big, text]) => <div key={big} className="flex items-center gap-5 rounded-[2rem] bg-muted px-6 py-5"><dt className="shrink-0 text-4xl font-semibold tracking-tight">{big}</dt><dd className="leading-6 text-secondary">{text}</dd></div>)}
      </dl>
    </section>
  );
}
