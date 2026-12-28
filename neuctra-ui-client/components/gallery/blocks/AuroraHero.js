"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";

const SKIES = [
  { name: "Quiet", strength: 0.16, time: "22:40", call: "Nothing yet. Sleep well." },
  { name: "Strong", strength: 0.74, time: "01:52", call: "Lights in the north. Wake up." },
  { name: "Storm", strength: 1, time: "02:14", call: "The whole sky is moving. Run." },
];
const { sin, exp, max, min, PI } = Math;

// One ray of light: bright at the foot, gone at the top. Every ray is this strip, stretched.
function makeRay(colour) {
  const strip = document.createElement("canvas");
  strip.width = 2;
  strip.height = 256;
  const pen = strip.getContext("2d");
  const fade = pen.createLinearGradient(0, 0, 0, 256);
  [[0, 0], [0.55, 0.28], [0.93, 1], [1, 0]].forEach(([at, alpha]) => fade.addColorStop(at, `rgba(0,0,0,${alpha})`));
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 2, 256);
  pen.globalCompositeOperation = "source-in";
  pen.fillStyle = colour;
  pen.fillRect(0, 0, 2, 256);
  return strip;
}

function drawSky(pen, { w, horizon, t, strength, ray, colour, hand }) {
  pen.fillStyle = colour;
  for (let i = 0; i < 60; i++) {
    pen.globalAlpha = 0.25 + (i % 4) * 0.12;
    pen.fillRect((i * 0.618 % 1) * w, (i * 0.377 % 1) * horizon * 0.85, 1.5, 1.5);
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let x = -40; x < w + 40; x += 4) {
      const u = x / max(w, 700);
      const foot = horizon * (0.84 - layer * 0.17 + 0.09 * sin(u * 5 + t * 0.2 + layer * 1.7) + 0.03 * sin(u * 14 - t * 0.35 + layer));
      const near = exp(-(((x - hand.x) / 130) ** 2)) * hand.power;
      const tall = horizon * (0.22 + 0.5 * strength) * (0.4 + 0.6 * sin(u * 8 + t * 0.3 + layer * 2.4) ** 2) * (1 + near * 0.7);
      const shimmer = 0.5 + 0.5 * sin(u * 70 + t * 1.3 + layer * 5) * sin(u * 23 - t * 0.6);
      pen.globalAlpha = min(1, (0.12 + 1.05 * strength) * (0.3 + 0.7 * shimmer + near * 0.4) * (1 - layer * 0.2));
      pen.drawImage(ray, x + 34 * sin(u * 11 + t * 0.25 + layer * 2), foot - tall, 1.6, tall);
    }
  }
}

function drawShore(pen, { w, horizon, colour, night, strength }) {
  const hill = (x) => horizon - max(0, 10 + 16 * sin((x / w) * 4.4 + 4.6) + 6 * sin((x / w) * 17));
  pen.beginPath();
  pen.moveTo(0, horizon);
  for (let x = 0; x <= w + 8; x += 8) pen.lineTo(x, hill(x));
  pen.lineTo(w + 8, horizon);
  pen.closePath();
  pen.globalAlpha = 1;
  pen.fillStyle = night;
  pen.strokeStyle = colour;
  pen.lineWidth = 1.5;
  pen.lineJoin = "round";
  pen.fill();
  pen.globalAlpha = 0.7;
  pen.stroke();

  // The visitor's cabin. Its window lights up once the sky is worth getting up for.
  const x = w * 0.74;
  const y = hill(x) + 3;
  pen.beginPath();
  [[-19, 0], [-19, -17], [-24, -15], [0, -34], [24, -15], [19, -17], [19, 0]].forEach(([dx, dy]) => pen.lineTo(x + dx, y + dy));
  pen.closePath();
  pen.globalAlpha = 1;
  pen.fill();
  pen.stroke();
  pen.fillStyle = colour;
  pen.globalAlpha = 0.15 + 0.85 * min(1, max(0, (strength - 0.35) * 5));
  pen.beginPath();
  pen.roundRect(x - 6, y - 17, 12, 11, 2.5);
  pen.fill();
}

function drawSea(pen, { w, h, horizon, t, strength, colour, rings }) {
  pen.strokeStyle = colour;
  pen.lineWidth = 1.25;
  for (let gap = 5, y = horizon + 5; y < h + 20; y += gap, gap *= 1.13) {
    const depth = (y - horizon) / (h - horizon);
    pen.globalAlpha = (0.55 - 0.38 * min(1, depth)) * (0.55 + 0.45 * strength);
    pen.beginPath();
    for (let x = 0; x <= w + 10; x += 10) {
      let lift = (1 + depth * 9) * (0.35 + 0.65 * strength) * (sin(x * 0.011 + t * 0.9 + y * 0.05) + 0.5 * sin(x * 0.027 - t * 0.7 + y * 0.11));
      for (const ring of rings) {
        const age = t - ring.t;
        const off = Math.hypot(x - ring.x, (y - ring.y) * 2.4) - age * 170;
        if (off < 90 && off > -90) lift += ring.size * exp(-((off / 42) ** 2) - age * 1.1) * sin(off / 11);
      }
      pen.lineTo(x, y + lift);
    }
    pen.stroke();
  }
}

export default function AuroraHero() {
  const canvas = useRef(null);
  const words = useRef(null);
  const scene = useRef({ target: SKIES[0].strength, playing: true });
  const [sky, setSky] = useState(null);
  const [playing, setPlaying] = useState(true);
  const level = sky ?? 0;

  // The night starts quiet, then the lights come. A visitor's own choice always wins.
  useEffect(() => {
    const timer = setTimeout(() => setSky((now) => now ?? 1), 1400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    Object.assign(scene.current, { target: SKIES[level].strength, playing });
    scene.current.wake?.();
  }, [level, playing]);

  useEffect(() => {
    const state = scene.current;
    const board = canvas.current;
    const panel = board.parentElement;
    const pen = board.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const view = { t: 20, strength: state.target, hand: { x: 0, goal: 0, power: 0, on: false }, rings: [] };
    let frame = 0;
    let last = 0;
    let seen = true;

    const measure = () => {
      const ratio = min(window.devicePixelRatio || 1, 1.5);
      view.w = panel.clientWidth;
      view.h = panel.clientHeight;
      view.horizon = words.current.offsetTop - 14;
      board.width = view.w * ratio;
      board.height = view.h * ratio;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      view.colour = getComputedStyle(board).color;
      view.night = getComputedStyle(panel).backgroundColor;
      view.ray = makeRay(view.colour);
    };
    const paint = () => {
      pen.clearRect(0, 0, view.w, view.h);
      drawSky(pen, view);
      drawShore(pen, view);
      drawSea(pen, view);
    };
    const tick = (now) => {
      const step = min(0.05, (now - last) / 1000);
      last = now;
      const { hand } = view;
      view.t += step;
      view.strength += (state.target - view.strength) * (1 - exp(-step * 1.7));
      hand.x += (hand.goal - hand.x) * (1 - exp(-step * 7));
      hand.power += ((hand.on ? 1 : 0) - hand.power) * (1 - exp(-step * 4));
      view.rings = view.rings.filter((ring) => view.t - ring.t < 4);
      paint();
      frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      cancelAnimationFrame(frame);
      if (seen && state.playing && !still.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else {
        view.strength = state.target;
        paint();
      }
    };
    const refresh = () => { measure(); wake(); };

    const ring = (size, { clientX, clientY }) => {
      const box = panel.getBoundingClientRect();
      const spot = { x: clientX - box.left, y: clientY - box.top, t: view.t, size };
      if (spot.y > view.horizon) view.rings = [...view.rings.slice(-7), spot];
    };
    let lastX = 0;
    const move = (event) => {
      const { hand } = view;
      hand.goal = event.clientX - panel.getBoundingClientRect().left;
      if (!hand.on && hand.power < 0.05) hand.x = hand.goal;
      hand.on = true;
      if (Math.abs(event.clientX - lastX) > 70) { lastX = event.clientX; ring(7, event); }
    };
    const leave = () => { view.hand.on = false; };
    const press = (event) => ring(20, event);

    state.wake = wake;
    const sized = new ResizeObserver(refresh);
    sized.observe(panel);
    sized.observe(words.current);
    const themed = new MutationObserver(refresh);
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const shown = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); });
    shown.observe(panel);
    still.addEventListener("change", wake);
    panel.addEventListener("pointermove", move);
    panel.addEventListener("pointerleave", leave);
    panel.addEventListener("pointerdown", press);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      state.wake = null;
      [sized, themed, shown].forEach((watcher) => watcher.disconnect());
      still.removeEventListener("change", wake);
      panel.removeEventListener("pointermove", move);
      panel.removeEventListener("pointerleave", leave);
      panel.removeEventListener("pointerdown", press);
    };
  }, []);

  const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current";

  return (
    <section className="bg-background p-2 sm:p-3">
      <div className="relative isolate flex min-h-[max(34rem,calc(100svh-2rem))] flex-col justify-end overflow-clip rounded-[1.75rem] bg-foreground p-5 text-background dark:bg-background dark:text-foreground dark:ring-1 dark:ring-border sm:rounded-[2.5rem] sm:p-8 lg:p-10">
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 -z-10 size-full text-[color-mix(in_oklab,var(--color-primary)_86%,white)]" />

        <button type="button" aria-label={playing ? "Pause the sky" : "Play the sky"} onClick={() => setPlaying(!playing)} className={`absolute right-4 top-4 grid size-12 cursor-pointer place-items-center rounded-full bg-background text-foreground transition-transform duration-300 hover:scale-105 dark:bg-foreground dark:text-background motion-reduce:hidden sm:right-6 sm:top-6 ${focus}`}>
          {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </button>

        <div ref={words} className="grid gap-5 pt-6 lg:grid-cols-[1fr_21rem] lg:items-end lg:gap-10 lg:pt-8">
          <div>
            <h1 className="text-balance text-[clamp(2.35rem,min(5.4vw,10svh),6.5rem)] font-semibold leading-[1] tracking-[-0.05em]">Sleep. We&rsquo;ll wake you for the northern lights.</h1>
            <a href="#wake" className={`group mt-5 inline-flex min-h-12 items-center gap-3 rounded-full bg-background px-6 font-semibold text-foreground transition-transform duration-300 hover:scale-[1.03] dark:bg-foreground dark:text-background motion-reduce:transform-none sm:min-h-14 sm:px-8 sm:text-lg lg:mt-7 ${focus}`}>
              Set my wake-up call
              <ArrowRight size={20} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" />
            </a>
          </div>

          <div className="rounded-3xl bg-background p-2 text-foreground dark:bg-foreground dark:text-background">
            <div role="status" className="grid px-3 pb-3 pt-2 sm:pt-3">
              {SKIES.map(({ time, call }, index) => (
                <p key={time} aria-hidden={index !== level} className={`col-start-1 row-start-1 flex items-baseline gap-3 transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none lg:block ${index === level ? "delay-150" : index < level ? "-translate-y-3 opacity-0" : "translate-y-3 opacity-0"}`}>
                  <span className="block text-2xl font-semibold tracking-[-0.04em] tabular-nums sm:text-4xl">{time}</span>
                  <span className="block text-sm sm:text-base lg:mt-1">{call}</span>
                </p>
              ))}
            </div>
            <div role="group" aria-label="How strong the lights are" className="relative grid grid-cols-3 rounded-2xl bg-foreground/8 dark:bg-background/10">
              <span aria-hidden="true" style={{ translate: `${level * 100}%` }} className="absolute inset-y-0 left-0 w-1/3 rounded-2xl bg-primary transition-[translate] duration-600 ease-[cubic-bezier(.3,1.3,.5,1)] motion-reduce:transition-none" />
              {SKIES.map(({ name }, index) => (
                <button key={name} type="button" aria-pressed={index === level} onClick={() => setSky(index)} className={`relative min-h-12 cursor-pointer rounded-2xl text-sm font-semibold transition-colors duration-300 sm:text-base ${index === level ? "text-primary-foreground" : ""} ${focus}`}>{name}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
