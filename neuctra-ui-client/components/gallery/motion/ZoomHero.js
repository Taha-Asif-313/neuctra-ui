"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Pause, Play } from "lucide-react";

const TRIPS = [
  { city: "Lisbon", when: "by lunch.", leave: "09:10", land: "11:50", price: 64 },
  { city: "Oslo", when: "by eleven.", leave: "07:40", land: "10:55", price: 52 },
  { city: "Athens", when: "by dinner.", leave: "13:20", land: "18:55", price: 88 },
];
// The cabin wall is one shape with window holes in it. The film plays behind, and scrolling enlarges the wall around the middle window.
const WINDOWS = [[120, 1], [460, 0.42], [800, 0], [1140, 0.16], [1480, 0.62]]; // centre, and how far the shade is pulled down
const W = 250, H = 350, R = 115, TOP = 450 - H / 2;
const hole = (x) => `M${x - W / 2 + R} ${TOP}h${W - 2 * R}a${R} ${R} 0 0 1 ${R} ${R}v${H - 2 * R}a${R} ${R} 0 0 1 ${-R} ${R}h${2 * R - W}a${R} ${R} 0 0 1 ${-R} ${-R}v${2 * R - H}a${R} ${R} 0 0 1 ${R} ${-R}z`;
const THROUGH = 0.7; // share of the scroll spent flying through the window; the rest holds the view
const clamp = (value) => Math.min(1, Math.max(0, value));
const CSS = `
.fly-line { display: block; animation: fly-line .9s cubic-bezier(.2,.8,.2,1) backwards; }
@keyframes fly-line { from { transform: translateY(110%); } }
.fly-shade { transition: transform .9s cubic-bezier(.6,0,.12,1); }
.fly-window:hover .fly-shade { transform: translateY(-92%); }
@media (prefers-reduced-motion: reduce) { .fly-line { animation: none; } .fly-shade { transition: none; } }`;

export default function ZoomHero() {
  const section = useRef(null);
  const wall = useRef(null);
  const film = useRef(null);
  const video = useRef(null);
  const view = useRef(null);
  const [arrived, setArrived] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [trip, setTrip] = useState(TRIPS[0]);

  // The picture shows first. The film loads after the page, and not at all for visitors who asked for less motion or less data.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return undefined;
    const start = () => video.current?.play().catch(() => {});
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  useEffect(() => {
    // Less motion: the styles below skip the cabin and show the view at once.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = setTimeout(() => setArrived(true), 0);
      return () => clearTimeout(timer);
    }
    const goal = () => {
      const box = section.current.getBoundingClientRect();
      return clamp(-box.top / (box.height - window.innerHeight));
    };
    const paint = (at) => {
      const shown = clamp((at - THROUGH + 0.08) / 0.2);
      wall.current.style.transform = `scale(${12 ** clamp(at / THROUGH)})`;
      wall.current.style.visibility = at >= THROUGH ? "hidden" : "visible";
      film.current.style.transform = `scale(${1.3 - 0.3 * at})`;
      view.current.style.opacity = shown;
      view.current.style.transform = `translateY(${(1 - shown) * 3}rem)`;
      setArrived(shown > 0.5);
    };
    let at = goal();
    let frame = 0;
    // Follows the scroll a little late, so a mouse wheel moves as smoothly as a touchpad.
    const tick = () => {
      const to = goal();
      at = Math.abs(to - at) < 0.0005 ? to : at + (to - at) * 0.13;
      paint(at);
      frame = at === to ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    paint(at);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", wake); window.removeEventListener("resize", wake); };
  }, []);

  const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <section ref={section} className="relative h-[300svh] bg-background text-foreground motion-reduce:h-svh">
      <style>{CSS}</style>
      <div className="sticky top-0 h-svh min-h-[34rem] p-3">
        <div className="relative size-full overflow-clip rounded-[2rem] bg-muted sm:rounded-[2.5rem]">
          <div ref={film} className="absolute inset-0 scale-[1.3] motion-reduce:scale-100">
            <img src="/gallery/photos/sky-sunrise.webp" alt="" width={1600} height={900} fetchPriority="high" className="absolute inset-0 size-full object-cover" />
            <video ref={video} src="/gallery/photos/sky-sunrise.mp4" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} className="absolute inset-0 size-full object-cover" />
          </div>

          <div ref={view} inert={!arrived} className="absolute inset-0 flex flex-col justify-end gap-6 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-5 text-white opacity-0 motion-reduce:opacity-100 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
            <h2 key={trip.city} aria-live="polite" className="flex-1 text-[clamp(3.25rem,min(10vw,20svh),11rem)] font-semibold leading-[0.95] tracking-[-0.055em] max-lg:flex-none">
              {[trip.city, trip.when].map((line, index) => <span key={line} className="-mb-[.12em] block overflow-clip pb-[.2em]"><span className="fly-line" style={{ animationDelay: `${index * 80}ms` }}>{line}</span></span>)}
            </h2>
            <div className="w-full rounded-[1.75rem] bg-background p-2.5 text-foreground sm:max-w-md sm:rounded-[2rem] sm:p-3">
              <div role="group" aria-label="Where to" className="relative grid grid-cols-3 rounded-full bg-muted">
                <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-foreground transition-transform duration-700 ease-[cubic-bezier(.6,0,.12,1)] motion-reduce:transition-none" style={{ transform: `translateX(${TRIPS.indexOf(trip) * 100}%)` }} />
                {TRIPS.map((item) => <button key={item.city} type="button" aria-pressed={trip === item} onClick={() => setTrip(item)} className={`relative min-h-12 cursor-pointer rounded-full font-semibold transition-colors duration-500 ${focus} ${trip === item ? "text-background" : ""}`}>{item.city}</button>)}
              </div>
              <dl className="grid grid-cols-[1fr_auto_1fr] items-end gap-4 px-4 py-5 sm:py-6">
                <div><dt className="text-sm text-secondary">Leave London</dt><dd className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">{trip.leave}</dd></div>
                <ArrowRight aria-hidden="true" className="mb-1.5" />
                <div className="text-right"><dt className="text-sm text-secondary">Land</dt><dd className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">{trip.land}</dd></div>
              </dl>
              <a href="#book" className={`group flex min-h-14 items-center justify-between rounded-full bg-primary px-6 font-semibold text-primary-foreground ${focus}`}><span>Book the window seat</span><span className="flex items-center gap-2">${trip.price}<ArrowRight size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" /></span></a>
            </div>
          </div>

          <div ref={wall} className="absolute inset-0 motion-reduce:opacity-0 motion-reduce:pointer-events-none">
            <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
              <defs>{WINDOWS.map(([x]) => <clipPath key={x} id={`fly-${x}`}><path d={hole(x)} /></clipPath>)}</defs>
              {/* Taller and wider than the view, so its edges never show. */}
              <path fillRule="evenodd" d={`M-800 -900h3200v2700h-3200z${WINDOWS.map(([x]) => hole(x)).join("")}`} className="fill-muted" />
              {WINDOWS.map(([x, shade]) => (
                <g key={x} className="fly-window">
                  <path d={hole(x)} fill="transparent" />
                  {shade > 0 && <g clipPath={`url(#fly-${x})`}><g className="fly-shade"><rect x={x - W / 2} y={TOP - 20} width={W} height={H * shade + 20} className="fill-background" /><rect x={x - 28} y={TOP + H * shade - 20} width="56" height="8" rx="4" className="fill-border" /></g></g>}
                  <path d={hole(x)} fill="none" strokeWidth="18" className="stroke-background" />
                </g>
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-x-0 top-0 grid h-[25%] place-items-center px-5 text-center max-sm:items-end">
              <h1 className="text-[clamp(2.5rem,min(7vw,13svh),7rem)] font-semibold leading-[0.95] tracking-[-0.055em]">Window seat, please.</h1>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[25%] flex-col items-center justify-center gap-3 px-5 text-center sm:flex-row sm:gap-8 sm:text-left">
              <p className="max-w-xs leading-6 text-secondary max-[359px]:text-sm sm:text-lg sm:leading-7">Short flights across Europe, and the price you see is the price you pay.</p>
              <button type="button" inert={arrived} onClick={() => section.current.scrollIntoView({ block: "end", behavior: "smooth" })} className={`group pointer-events-auto inline-flex min-h-13 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-primary px-7 font-semibold text-primary-foreground sm:min-h-14 sm:text-lg ${focus}`}>Take off<ArrowDown size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-1 motion-reduce:transform-none" /></button>
            </div>
          </div>

          <button type="button" aria-label={playing ? "Pause the film" : "Play the film"} onClick={() => (playing ? video.current.pause() : video.current.play())} className={`absolute right-4 top-4 grid size-12 cursor-pointer place-items-center rounded-full bg-background sm:right-5 sm:top-5 ${focus}`}>{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
        </div>
      </div>
    </section>
  );
}
