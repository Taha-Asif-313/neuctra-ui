"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";

const GOODS = [
  { word: "chair", name: "Button-back chair", price: 340, photo: "/gallery/photos/chair.webp", alt: "A cream armchair with a buttoned back", at: "object-center" },
  { word: "lamp", name: "Steel reading lamp", price: 95, photo: "/gallery/photos/lamp.webp", alt: "A grey metal lamp bent over a white wall", at: "object-[42%_50%]" },
  { word: "stool", name: "Birch stool", price: 70, photo: "/gallery/photos/stool.webp", alt: "A pale wooden stool against a blue wall", at: "object-center" },
  { word: "mug", name: "Everyday mug", price: 18, photo: "/gallery/photos/mug.webp", alt: "A plain white mug on a white table", at: "object-[22%_50%]" },
  { word: "plant", name: "Aloe in a mint pot", price: 24, photo: "/gallery/photos/plant.webp", alt: "A small aloe in a mint green pot", at: "object-center" },
];
const COUNT = GOODS.length;
const STAY = 3600; // milliseconds on every word
const mod = (value) => ((value % COUNT) + COUNT) % COUNT;

export default function KineticHero() {
  const [turn, setTurn] = useState(0); // keeps counting past the last word, so the wheel never rewinds
  const [drag, setDrag] = useState(0); // how far the photo is pulled, as a share of its width
  const [held, setHeld] = useState(false);
  const [playing, setPlaying] = useState(true);
  const start = useRef(0);
  const at = turn - drag;
  const now = GOODS[mod(turn)];
  const ease = held ? "duration-0" : "duration-900 ease-[cubic-bezier(.6,0,.12,1)] motion-reduce:duration-0";

  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setTimeout(() => setTurn(turn + 1), STAY);
    return () => clearTimeout(timer);
  }, [turn, playing]);

  const go = (steps) => { setTurn(turn + steps); setPlaying(false); };
  const release = () => {
    if (!held) return;
    setHeld(false);
    setDrag(0);
    if (Math.abs(drag) > 0.12) setTurn(turn - Math.sign(drag));
  };
  const round = "grid size-12 cursor-pointer place-items-center rounded-full bg-muted transition-colors duration-300 hover:bg-foreground hover:text-background focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <section className="grid min-h-[max(35rem,calc(100svh-0.5rem))] grid-rows-[auto_1fr_auto] gap-x-3 gap-y-4 bg-background p-3 text-foreground lg:grid-cols-[1.2fr_1fr] lg:grid-rows-[1fr_auto]">
      <div className="px-2 pt-2 text-[clamp(3.4rem,19vw,8.5rem)] font-semibold leading-[1.02] tracking-[-0.06em] sm:px-5 sm:pt-4 lg:text-[clamp(5rem,min(11vw,20svh),13rem)]">
        <h1>One good <span className="sr-only">{now.word}</span></h1>
        {/* The word wheel. A word leaves at the top, waits unseen and comes back at the bottom. */}
        <div className="relative h-[2.25em] overflow-clip">
          {GOODS.map(({ word }, index) => {
            const row = mod(index - at + 1) - 1;
            const seen = row < 0 ? 1 + row : row < 1 ? 1 - row / 2 : Math.max(0, 1 - row / 2);
            return (
              <button key={word} type="button" aria-label={`Show the ${word}`} aria-pressed={mod(turn) === index} tabIndex={seen ? 0 : -1} onClick={() => go(Math.round(row))} style={{ transform: `translateY(${row * 100}%)`, opacity: seen }} className={`absolute left-0 top-0 cursor-pointer rounded-3xl pr-[.12em] text-left tracking-[-0.06em] transition-[transform,opacity,color] focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary ${ease} ${seen ? "" : "pointer-events-none"} ${mod(turn) === index ? "text-primary" : "hover:text-primary"}`}>{word}.</button>
            );
          })}
        </div>
      </div>

      <div
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); start.current = event.clientX; setHeld(true); setPlaying(false); }}
        onPointerMove={(event) => held && setDrag(Math.max(-1, Math.min(1, (event.clientX - start.current) / event.currentTarget.offsetWidth)))}
        onPointerUp={release}
        onPointerCancel={release}
        className={`relative min-h-52 touch-pan-y select-none overflow-clip rounded-[2rem] bg-muted sm:rounded-[2.5rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 ${held ? "cursor-grabbing" : "cursor-grab"}`}
      >
        {GOODS.map(({ word, photo, alt, at: focus }, index) => {
          const side = mod(index - at + COUNT / 2) - COUNT / 2; // the short way round: left is below 0, right is above
          const shown = Math.abs(side) < 1;
          return (
            <div key={word} style={{ transform: `translateX(${side * 100}%)` }} className={`absolute inset-0 overflow-clip transition-[transform,visibility] ${ease} ${shown ? "" : "invisible"}`}>
              {/* The photo moves slower than its frame, which gives the turn some depth. */}
              <img src={photo} alt={alt} width={1200} height={800} draggable={false} fetchPriority={index ? "low" : "high"} style={{ transform: `translateX(${side * -45}%)` }} className={`size-full object-cover transition-transform ${focus} ${ease}`} />
            </div>
          );
        })}
        <div className="pointer-events-none absolute bottom-3 left-3 grid overflow-clip rounded-full bg-background px-5 py-3 text-sm font-semibold sm:bottom-4 sm:left-4 sm:px-6 sm:py-4 sm:text-base">
          {GOODS.map(({ word, name, price }, index) => <p key={word} aria-hidden={mod(turn) !== index} className={`col-start-1 row-start-1 flex justify-between gap-6 whitespace-nowrap transition-[translate,opacity] duration-700 ease-[cubic-bezier(.6,0,.12,1)] motion-reduce:transition-none ${mod(turn) === index ? "" : "translate-y-full opacity-0"}`}><span>{name}</span><span>${price}</span></p>)}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-1 sm:px-5 sm:pb-3">
        <a href={`#${now.word}s`} className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-14 sm:px-8 sm:text-lg"><span>Shop {now.word}s</span><ArrowRight size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" /></a>
        <div className="flex gap-2">
          <button type="button" aria-label={playing ? "Pause the words" : "Play the words"} onClick={() => setPlaying(!playing)} className={`${round} motion-reduce:hidden`}>{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
          <button type="button" aria-label="Previous word" onClick={() => go(-1)} className={`${round} max-sm:hidden`}><ArrowLeft size={18} aria-hidden="true" /></button>
          <button type="button" aria-label="Next word" onClick={() => go(1)} className={round}><ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </div>
    </section>
  );
}
