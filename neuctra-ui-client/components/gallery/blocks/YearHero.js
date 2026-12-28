"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";

const PROJECTS = [
  { name: "Tidal", what: "Swimming club identity", photo: "/gallery/photos/swim.webp", alt: "A swimmer at full stretch in a blue pool lane" },
  { name: "Kettle", what: "Tea packaging", photo: "/gallery/photos/box-pair.webp", alt: "Two plain cardboard boxes, one behind the other" },
  { name: "Night Bus", what: "City wayfinding", photo: "/gallery/photos/bus.webp", alt: "A coach with its lights on at dusk, mountains behind" },
  { name: "Common Ground", what: "Garden website", photo: "/gallery/photos/garden.webp", alt: "A trowel in dark potting soil" },
];
const STAY = 5000; // milliseconds on every project
const CSS = `
.year-line { display: block; animation: year-line .9s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes year-line { from { transform: translateY(110%); } }
.year-fill { transform-origin: left; animation: year-fill ${STAY}ms linear both; }
@keyframes year-fill { from { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .year-line, .year-fill { animation: none; } }`;
const EASE = "duration-900 ease-[cubic-bezier(.65,0,.15,1)] motion-reduce:transition-none";

export default function YearHero() {
  const [open, setOpen] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setTimeout(() => setOpen((open + 1) % PROJECTS.length), STAY);
    return () => clearTimeout(timer);
  }, [open, playing]);

  return (
    <section className="mx-auto grid min-h-[clamp(35rem,calc(100svh-4.5rem),54rem)] max-w-[100rem] grid-rows-[auto_1fr] gap-2 p-3 text-foreground lg:grid-cols-[1fr_1.25fr] lg:grid-rows-1">
      <style>{CSS}</style>
      <div className="@container rounded-[2rem] bg-muted lg:rounded-[2.5rem]">
        <div className="flex h-full flex-col justify-between gap-4 p-5 sm:p-8 lg:p-10">
          <h1 className="text-[clamp(2.2rem,11cqw,4.5rem)] font-semibold leading-none tracking-[-0.05em] lg:text-[clamp(3.5rem,min(15cqw,16svh),8rem)]">
            {["Brands", "people", "remember."].map((word, index) => (
              <span key={word} className="-mb-[.14em] mr-[.22em] inline-block overflow-clip pb-[.2em] align-top lg:mr-0 lg:block"><span className="year-line" style={{ animationDelay: `${index * 90}ms` }}>{word}</span></span>
            ))}
          </h1>
          <div>
            <p className="max-w-sm leading-6 text-secondary sm:text-xl sm:leading-8">We design names, logos, packaging and websites for small companies.</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold sm:mt-7 sm:text-base">
              <a href="#contact" className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 text-primary-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-6"><span>Start a project</span><ArrowRight size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none max-sm:hidden" /></a>
              <a href="#work" className="inline-flex min-h-12 items-center rounded-full bg-background px-5 transition-colors hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-6">Our work</a>
              <button type="button" aria-label={playing ? "Pause the projects" : "Play the projects"} onClick={() => setPlaying(!playing)} className="ml-auto grid size-12 cursor-pointer place-items-center rounded-full bg-background transition-colors hover:text-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:hidden">{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
            </div>
          </div>
        </div>
      </div>

      {/* Closed rows keep one height and the open one takes the rest, so the stack never changes size. */}
      <ul className="flex min-w-0 flex-col gap-2 sm:max-lg:min-h-[29rem]">
        {PROJECTS.map(({ name, what, photo, alt }, index) => {
          const on = open === index;
          return (
            <li key={name} className={`group relative shrink-0 basis-12 overflow-clip rounded-[1.75rem] bg-muted transition-[flex-grow] sm:basis-18 lg:rounded-[2.25rem] ${EASE} ${on ? "grow" : "grow-0"}`}>
              <div className={`absolute overflow-clip transition-[inset,border-radius] ${EASE} ${on ? "inset-0 rounded-[1.75rem] lg:rounded-[2.25rem]" : "inset-y-1.5 left-[calc(100%-5.5rem)] right-1.5 rounded-[1.4rem] sm:left-[calc(100%-10rem)] lg:rounded-[1.9rem]"}`}>
                <img src={photo} alt={on ? alt : ""} width={1200} height={800} fetchPriority={index ? "low" : "high"} className={`size-full object-cover transition-transform ${EASE} ${on ? "" : "scale-125 group-hover:scale-100"}`} />
              </div>
              <div className={`absolute bottom-1.5 left-1.5 flex h-9 items-center gap-3 overflow-clip whitespace-nowrap rounded-full px-4 transition-colors sm:h-15 sm:px-6 ${EASE} ${on ? "bg-background" : ""}`}>
                <span className="text-lg font-semibold tracking-tight sm:text-2xl">{name}</span>
                <span className={`text-sm text-secondary sm:text-base ${on ? "" : "max-sm:hidden"}`}>{what}</span>
                {on && playing && <span aria-hidden="true" className="year-fill absolute inset-x-0 bottom-0 h-1 bg-primary motion-reduce:hidden" />}
              </div>
              <button type="button" aria-label={`Show ${name}, ${what.toLowerCase()}`} aria-pressed={on} onClick={() => { setOpen(index); setPlaying(false); }} className="absolute inset-0 cursor-pointer rounded-[inherit] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
