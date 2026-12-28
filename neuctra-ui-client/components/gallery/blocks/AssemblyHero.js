"use client";

import { useEffect, useRef, useState } from "react";
import { Slider } from "@neuctra/ui";
import { ArrowUpRight, Pause, Play } from "lucide-react";

const COLOURS = [["Theme", null], ["Cobalt", "#1f3fe0"], ["Forest", "#15803d"], ["Berry", "#be123c"]];
// Where every piece lies while the page is apart. In place, a piece has no transform at all.
const LOOSE = {
  words: "translate(-5vw, 5svh) rotate(-9deg) scale(.74)",
  film: "translate(9vw, -7svh) rotate(7deg) scale(.7)",
  start: "translate(1vw, -1svh) rotate(-14deg) scale(.86)",
  colour: "translate(15vw, -5svh) rotate(13deg) scale(.86)",
  corners: "translate(10vw, -1svh) rotate(-7deg) scale(.86)",
  photo: "translate(-1vw, -24svh) rotate(16deg) scale(.8)",
};
const NAMES = Object.keys(LOOSE);
const CSS = `
.piece { transition: transform 1.2s cubic-bezier(.3,1.25,.4,1) var(--late), translate .9s cubic-bezier(.25,1.5,.4,1), border-radius .3s ease-out; }
@media (prefers-reduced-motion: reduce) { .piece { transition: none; } }`;

// A held piece follows the pointer directly, without a render per move. Clearing its styles springs it home.
const drop = ({ currentTarget: item }) => {
  delete item.dataset.held;
  Object.assign(item.style, { translate: "", transition: "", zIndex: "" });
};
const THROW = {
  onPointerDown: ({ target, currentTarget: item, pointerId, clientX, clientY }) => {
    if (target.closest("a, button, input, label")) return;
    item.setPointerCapture(pointerId);
    item.dataset.held = `${clientX} ${clientY}`;
    Object.assign(item.style, { transition: "none", zIndex: 20 });
  },
  onPointerMove: ({ currentTarget: item, clientX, clientY }) => {
    if (!item.dataset.held) return;
    const [x, y] = item.dataset.held.split(" ");
    item.style.translate = `${clientX - x}px ${clientY - y}px`;
  },
  onPointerUp: drop,
  onPointerCancel: drop,
};

export default function AssemblyHero() {
  const video = useRef(null);
  const [built, setBuilt] = useState(false);
  const [colour, setColour] = useState(null);
  const [corner, setCorner] = useState(36);
  const [playing, setPlaying] = useState(false);

  // The picture shows first. The film loads after the page, and not at all for visitors who asked for less motion or less data.
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setBuilt(true), still ? 0 : 900);
    const start = () => video.current?.play().catch(() => {});
    const film = !still && !navigator.connection?.saveData;
    if (film && document.readyState === "complete") start();
    else if (film) window.addEventListener("load", start, { once: true });
    return () => { clearTimeout(timer); window.removeEventListener("load", start); };
  }, []);

  const piece = (name) => ({ ...THROW, style: { "--late": `${NAMES.indexOf(name) * 70}ms`, transform: built ? "none" : LOOSE[name], borderRadius: corner } });
  const base = "piece relative min-w-0 touch-pan-y select-none overflow-clip cursor-grab active:cursor-grabbing";
  const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <div className="[--theme-colour:var(--primary)]">
    <section style={colour ? { "--primary": colour, "--color-primary": colour } : undefined} className="grid min-h-[max(35rem,calc(100svh-0.5rem))] grid-cols-2 grid-rows-[auto_1fr_auto_auto] gap-2 overflow-clip bg-background p-3 text-foreground sm:gap-3 lg:grid-cols-4 lg:grid-rows-[1fr_minmax(9.5rem,24svh)]">
      <style>{CSS}</style>

      <div {...piece("words")} className={`${base} z-10 col-span-2 flex flex-col justify-between gap-3 bg-muted p-5 sm:p-8 lg:p-9`}>
        <h1 className="text-[clamp(2.5rem,min(5.8vw,13svh),7.5rem)] max-[359px]:text-[2.15rem] font-semibold leading-[0.95] tracking-[-0.055em]">Your website, <span className="block text-primary transition-colors duration-500">piece by piece.</span></h1>
        <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
          <p className="max-w-xs text-sm text-secondary sm:text-lg sm:leading-7">Throw a piece. Change the colour. Round the corners. It all fits again.</p>
          <button type="button" onClick={() => setBuilt(!built)} className={`min-h-12 cursor-pointer rounded-full bg-foreground px-6 font-semibold text-background transition-transform duration-300 hover:scale-[1.04] motion-reduce:transform-none ${focus}`}>{built ? "Take it apart" : "Put it together"}</button>
        </div>
      </div>

      <div {...piece("film")} className={`${base} col-span-2 min-h-20 bg-muted`}>
        <img src="/gallery/photos/clay-bowl.webp" alt="A potter's hand smoothing the rim of a large clay bowl on the wheel" width={1200} height={676} fetchPriority="high" draggable={false} className="absolute inset-0 size-full object-cover" />
        <video ref={video} src="/gallery/photos/clay-bowl.mp4" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} className="absolute inset-0 size-full object-cover" />
        <button type="button" aria-label={playing ? "Pause the film" : "Play the film"} onClick={() => (playing ? video.current.pause() : video.current.play())} className={`absolute bottom-4 right-4 grid size-12 cursor-pointer place-items-center rounded-full bg-background sm:bottom-5 sm:right-5 ${focus}`}>{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
      </div>

      <div {...piece("start")} className={`${base} bg-primary text-primary-foreground`}>
        <a href="#start" draggable={false} className="group flex h-full min-h-24 flex-col justify-between rounded-[inherit] p-4 transition-colors focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-current sm:p-6">
          <ArrowUpRight aria-hidden="true" className="size-7 self-end transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 motion-reduce:transform-none sm:size-10" />
          <span className="text-xl font-semibold leading-none tracking-tight sm:text-3xl">Start building</span>
        </a>
      </div>

      <div {...piece("colour")} className={`${base} flex flex-col justify-between gap-2 bg-foreground p-4 text-background sm:p-6`}>
        <p className="text-lg font-semibold tracking-tight sm:text-xl">Colour</p>
        <div role="group" aria-label="Page colour" className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {COLOURS.map(([name, value]) => (
            <button key={name} type="button" aria-label={name} aria-pressed={colour === value} onClick={() => setColour(value)} style={value ? { "--color-primary": value, "--primary": value } : undefined} className="group relative aspect-square max-h-16 min-h-6 w-full max-w-16 cursor-pointer rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current">
              <span className={`absolute inset-0 rounded-full border-2 transition-[scale,opacity] duration-500 ${colour === value ? "" : "scale-75 opacity-0"}`} />
              <span className={`absolute inset-0 rounded-full transition-[scale] duration-500 ${value ? "bg-primary" : "bg-[var(--theme-colour)]"} ${colour === value ? "scale-[.72]" : "group-hover:scale-90"}`} />
            </button>
          ))}
        </div>
      </div>

      <div {...piece("corners")} className={`${base} flex flex-col justify-between gap-2 bg-muted p-4 sm:p-6`}>
        <p className="text-4xl font-semibold tracking-[-0.05em] tabular-nums max-sm:hidden sm:text-6xl">{corner}</p>
        <Slider label="Corners" min={0} max={64} value={corner} onChange={setCorner} size="lg" labelClassName="text-lg font-semibold tracking-tight sm:text-xl" />
      </div>

      <div {...piece("photo")} className={`${base} min-h-20 bg-muted`}>
        <img src="/gallery/photos/ceramics.webp" alt="Speckled handmade cups on a white shelf" width={1200} height={800} draggable={false} className="absolute inset-0 size-full object-cover object-[25%_70%]" />
      </div>
    </section>
    </div>
  );
}
