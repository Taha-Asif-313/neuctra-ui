"use client";

import { useRef, useState } from "react";
import { Button, DatePicker } from "@neuctra/ui";
import { ArrowRight } from "lucide-react";

const PLACES = [
  { value: "fjord", label: "Fjord cabins", nights: 118, lines: ["Go where the", "road gives up."], note: "Wood stove and a boat included", photo: "/gallery/photos/lakecabin.webp" },
  { value: "forest", label: "Forest lodges", nights: 94, lines: ["Sleep where the", "trail begins."], note: "Trails from the door", photo: "/gallery/photos/cabin.webp" },
  { value: "coast", label: "Coast houses", nights: 142, lines: ["Wake up beside", "the water."], note: "Ten steps to the sea", photo: "/gallery/photos/beach.webp" },
];
const CSS = `
.stay-open { animation: stay-open .95s cubic-bezier(.5,0,.1,1); }
.stay-open img { animation: stay-settle 1.5s cubic-bezier(.2,.8,.2,1); }
.stay-line { display: block; animation: stay-line .8s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes stay-open { from { clip-path: inset(var(--from) round 1rem); } to { clip-path: inset(0 round 2.5rem); } }
@keyframes stay-settle { from { transform: scale(1.18); } }
@keyframes stay-line { from { transform: translateY(110%); } }
@media (prefers-reduced-motion: reduce) { .stay-open, .stay-open img, .stay-line { animation: none; } }`;

export default function HeroBooking() {
  const [{ on, before, from }, setView] = useState({ on: 0, before: null, from: null });
  const [arrive, setArrive] = useState(null);
  const [sent, setSent] = useState(false);
  const panel = useRef(null);
  const place = PLACES[on];

  // The next photo opens out of the thumbnail that was picked, so measure where that sits in the panel.
  const pick = (index, thumb) => {
    const outer = panel.current.getBoundingClientRect();
    const inner = thumb.getBoundingClientRect();
    const edges = [inner.top - outer.top, outer.right - inner.right, outer.bottom - inner.bottom, inner.left - outer.left];
    setView({ on: index, before: on, from: edges.map((edge) => `${Math.round(edge)}px`).join(" ") });
    setSent(false);
  };

  return (
    <section className="p-3">
      <style>{CSS}</style>
      <div ref={panel} className="relative isolate flex min-h-[min(100svh-1.5rem,35rem)] 2xl:min-h-[min(100svh-1.5rem,46rem)] flex-col justify-between gap-6 overflow-clip rounded-[2.5rem] bg-black p-3 sm:p-5">
        {PLACES.map(({ value, photo }, index) => (
          <div key={value} style={{ "--from": from }} className={`absolute inset-0 overflow-clip ${index === on ? `-z-10 ${from ? "stay-open" : ""}` : index === before ? "-z-20" : "-z-30"}`}>
            <img src={photo} alt="" width={1200} height={800} fetchPriority={index ? "low" : "high"} className="size-full object-cover object-bottom" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/5 max-sm:to-black/45" />
          </div>
        ))}

        <div className="px-3 pt-5 text-white sm:px-7 sm:pt-[min(2.5rem,4svh)]">
          <h1 className="text-[clamp(2rem,min(7.4vw,14svh),6rem)] min-[360px]:text-[clamp(2.4rem,min(7.4vw,14svh),6rem)] font-semibold leading-none tracking-[-0.04em]">
            {place.lines.map((line, index) => (
              <span key={line} className="-mb-[.1em] block overflow-clip pb-[.2em]"><span className="stay-line" style={{ animationDelay: `${index * 90}ms` }}>{line}</span></span>
            ))}
          </h1>
          <p className="mt-3 max-w-md leading-6 sm:mt-5 sm:text-lg sm:leading-8">Small places to stay at the far end of the map, booked straight from the people who own them.</p>
        </div>

        <form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="rounded-[1.75rem] bg-card p-3 text-foreground">
          <div className="grid items-center gap-2 grid-cols-[minmax(0,1fr)_auto] sm:gap-3 lg:grid-cols-[minmax(0,1fr)_14rem_auto]">
            <fieldset className="relative grid min-w-0 grid-cols-3 col-span-2 lg:col-span-1">
              <legend className="sr-only">Kind of place</legend>
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1/3 rounded-2xl border border-foreground bg-muted transition-transform duration-700 ease-[cubic-bezier(.7,0,.15,1)] motion-reduce:transition-none" style={{ transform: `translateX(${on * 100}%)` }} />
              {PLACES.map(({ value, label, nights, photo }, index) => (
                <label key={value} className="group relative flex cursor-pointer items-center gap-3 rounded-2xl p-2 has-focus-visible:outline-2 has-focus-visible:outline-primary max-sm:flex-col max-sm:items-stretch max-sm:gap-2">
                  <input type="radio" name="place" value={value} checked={on === index} onChange={(event) => pick(index, event.target.nextElementSibling)} className="sr-only" />
                  <span className="block h-12 shrink-0 sm:h-14 overflow-clip rounded-xl sm:w-16">
                    <img src={photo} alt="" width={120} height={80} className="size-full object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none" />
                  </span>
                  <span className="min-w-0 text-sm font-semibold leading-5">{label}<span className="block font-normal text-secondary">from ${nights}</span></span>
                </label>
              ))}
            </fieldset>
            <DatePicker value={arrive} onChange={(date) => { setArrive(date); setSent(false); }} placeholder="Arrival" formatDate={(date) => `Arrive ${date.toLocaleDateString(undefined, { day: "numeric", month: "short" })}`} calendarProps={{ minDate: new Date() }} size="lg" className="h-12 rounded-2xl max-sm:gap-1.5 max-sm:px-2 max-sm:text-sm max-[359px]:text-xs sm:h-14" />
            <Button type="submit" size="lg" iconAfter={<ArrowRight size={18} aria-hidden="true" />} iconClassName="max-sm:hidden" className="h-12 rounded-2xl px-3 font-semibold max-sm:text-sm sm:h-14 sm:px-7">See places</Button>
          </div>
          <p aria-live="polite" className="px-2 pb-1 pt-3 text-sm text-secondary">
            {sent ? `Showing ${place.label.toLowerCase()} from $${place.nights} a night${arrive ? `, arriving ${arrive.toLocaleDateString()}` : ""}.` : `${place.note}.`}
          </p>
        </form>
      </div>
    </section>
  );
}
