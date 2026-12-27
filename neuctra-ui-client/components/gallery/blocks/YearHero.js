"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";

const YEAR = [
  { name: "Tidal", what: "A swimming club gets one wave and one blue.", months: "January to March", photo: "/gallery/photos/swim.webp", alt: "A swimmer at full stretch in a blue pool lane" },
  { name: "Kettle", what: "A tea maker swaps nine boxes for two.", months: "April to June", photo: "/gallery/photos/box-pair.webp", alt: "Two plain cardboard boxes, one behind the other" },
  { name: "Night Bus", what: "A city that finds its way in the dark.", months: "July to September", photo: "/gallery/photos/bus.webp", alt: "A coach with its lights on at dusk, mountains behind" },
  { name: "Common Ground", what: "An allotment gets a website for muddy hands.", months: "October to December", photo: "/gallery/photos/garden.webp", alt: "A trowel in dark potting soil" },
];
const STAY = 4500; // milliseconds on every project
const CSS = `
.year-word { display: inline-block; animation: year-word .9s cubic-bezier(.2,.8,.2,1) both; }
@keyframes year-word { from { transform: translateY(45%) rotate(4deg); } }
.year-fill { transform-origin: left; animation: year-fill ${STAY}ms linear both; }
@keyframes year-fill { from { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .year-word, .year-fill { animation: none; } }`;

export default function YearHero() {
  const [open, setOpen] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setTimeout(() => setOpen((open + 1) % YEAR.length), STAY);
    return () => clearTimeout(timer);
  }, [open, playing]);
  const pick = (index) => { setOpen(index); setPlaying(false); };

  return (
    <section className="mx-auto flex min-h-[clamp(38rem,calc(100svh-4.25rem),60rem)] max-w-[100rem] flex-col gap-5 px-3 pb-3 pt-6 text-foreground sm:gap-8 sm:px-5 sm:pt-10">
      <style>{CSS}</style>
      <div className="grid items-end gap-5 px-1 lg:grid-cols-[1.75fr_1fr] lg:gap-12">
        <h1 className="text-[clamp(3.25rem,8.6vw,9rem)] font-semibold leading-[0.88] tracking-[-0.055em]"><span className="year-word">We draw</span> <span className="year-word text-primary [animation-delay:.1s]">fewer</span> <span className="year-word [animation-delay:.2s]">things.</span></h1>
        <div>
          <p className="max-w-md text-lg leading-7 text-secondary sm:text-xl sm:leading-8">Northfold is two people and a big table. We take on four projects a year and stay with each one from the first line to the last box.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href="#contact" className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"><span>Tell us your idea</span><ArrowRight size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" /></a>
            <a href="#work" className="inline-flex min-h-12 items-center rounded-full bg-muted px-6 font-semibold transition-colors hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">See the work</a>
          </div>
        </div>
      </div>
      {/* One year, four projects. The open one is wide, and the bar under it is the time it takes. */}
      <div className="relative flex min-h-72 flex-1">
        <ul className="flex min-w-0 flex-1 gap-1.5 sm:gap-3">
          {YEAR.map(({ name, what, months, photo, alt }, index) => (
            <li key={name} className={`flex min-w-0 basis-0 flex-col gap-2 transition-[flex-grow] duration-1000 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${open === index ? "grow-[5] sm:grow-[3.4]" : "grow"}`}>
              <div className="relative flex-1 overflow-hidden rounded-3xl bg-muted">
                <img src={photo} alt={alt} width={1200} height={800} fetchPriority={index ? "low" : "high"} className={`absolute inset-0 size-full object-cover transition-transform duration-1000 ease-out motion-reduce:transition-none ${open === index ? "" : "scale-110"}`} />
                <button type="button" aria-label={`${name}, ${months}`} aria-pressed={open === index} onClick={() => pick(index)} className="absolute inset-0 cursor-pointer rounded-3xl focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary" />
                <div aria-hidden={open !== index} className={`pointer-events-none absolute bottom-2 left-2 w-[min(21rem,calc(100%-1rem))] rounded-2xl bg-background p-4 transition-[translate,opacity] duration-500 motion-reduce:transition-none sm:bottom-3 sm:left-3 sm:p-5 ${open === index ? "delay-300" : "translate-y-8 opacity-0"}`}><p className="text-xl font-semibold tracking-tight sm:text-2xl">{name}</p><p className="mt-1 leading-6 text-secondary">{what}</p></div>
              </div>
              <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">{open === index && <div key={String(playing)} className={`h-full rounded-full bg-primary ${playing ? "year-fill" : ""}`} />}</div>
              <p aria-hidden="true" className={`h-5 truncate text-sm font-medium transition-opacity duration-500 ${open === index ? "" : "opacity-0 sm:opacity-100"}`}>{months}</p>
            </li>
          ))}
        </ul>
        <button type="button" aria-label={playing ? "Pause the year" : "Play the year"} onClick={() => setPlaying(!playing)} className="absolute right-3 top-3 grid size-12 cursor-pointer place-items-center rounded-full bg-background text-foreground transition-transform duration-300 hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:hidden">{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
      </div>
    </section>
  );
}
