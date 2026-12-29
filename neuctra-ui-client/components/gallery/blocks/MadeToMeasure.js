"use client";

import { useState } from "react";
import { Button, Slider } from "@neuctra/ui";

// Sizes in centimetres. price: per square metre. pane: how wide one sheet of glass may get.
const KINDS = [
  { name: "Window", price: 420, wide: [60, 240], high: [60, 180], pane: 95 },
  { name: "Sliding door", price: 680, wide: [180, 480], high: [200, 260], pane: 160 },
  { name: "Front door", price: 1050, wide: [90, 180], high: [200, 250], pane: 110 },
  { name: "Glass wall", price: 590, wide: [160, 480], high: [200, 280], pane: 85 },
];
const FRAMES = [{ name: "Black", color: "#17181a" }, { name: "Bronze", color: "#5b4636" }, { name: "White", color: "#f5f5f2" }, { name: "Sage", color: "#7c8a76" }];
const GLASS = [{ name: "Double", rate: 1, text: "Enough for most homes" }, { name: "Triple", rate: 1.22, text: "For north walls and cold valleys" }, { name: "Quiet", rate: 1.35, text: "For a street with a tram" }];
const VIEW = "/gallery/photos/golf-path.webp";
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";
const chip = (on) => `min-h-11 cursor-pointer rounded-full px-5 font-medium transition-colors duration-300 ${focus} ${on ? "bg-foreground text-background" : "bg-background"}`;
const metres = (value) => `${(value / 100).toFixed(2)} m`;
const within = (value, [low, top]) => Math.min(top, Math.max(low, value));

/** The opening is drawn to scale: the wall is five metres wide and three metres high. */
export default function MadeToMeasure() {
  const [kind, setKind] = useState(1);
  const [size, setSize] = useState([320, 220]);
  const [frame, setFrame] = useState(0);
  const [glass, setGlass] = useState(1);
  const { price, wide, high, pane } = KINDS[kind];
  const width = within(size[0], wide);
  const height = within(size[1], high);
  const panes = Math.max(1, Math.round(width / pane));
  const total = Math.round(((width * height) / 10000) * price * GLASS[glass].rate + 300);
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <h2 className="text-balance text-4xl font-semibold leading-none tracking-[-0.045em] sm:text-6xl">Set the size, read the price</h2>
      <div className="mt-10 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
        <div className="relative min-h-[22rem] overflow-hidden rounded-3xl bg-[#dcd8d1] text-[#17181a] sm:min-h-[36rem]">
          <div className="absolute inset-x-[4%] bottom-[14%] top-[9%] flex items-end justify-center">
            <div style={{ width: `${width / 5}%`, height: `${height / 3}%`, marginBottom: high[0] < 200 ? "14%" : 0, backgroundColor: FRAMES[frame].color }} className="relative p-[7px] transition-[width,height,margin,background-color] duration-500 ease-out motion-reduce:transition-none sm:p-2.5">
              <p className="absolute -top-8 inset-x-0 text-center font-semibold tabular-nums">{metres(width)}</p>
              <p className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-[#dcd8d1] px-3 py-1 font-semibold tabular-nums">{metres(height)}</p>
              <div className="relative size-full overflow-hidden">
                <img src={VIEW} alt="A green garden seen through the glass" width={1280} height={853} loading="lazy" className="absolute inset-0 size-full object-cover" />
                <div aria-hidden="true" className="absolute inset-0 flex justify-evenly">{Array.from({ length: panes - 1 }, (_, index) => <span key={index} style={{ backgroundColor: FRAMES[frame].color }} className="w-1.5 transition-colors duration-500 sm:w-2.5" />)}</div>
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[14%] bg-[#a88b6a]" />
        </div>
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-muted p-5 sm:p-7">
          <div role="group" aria-label="What do you need" className="flex flex-wrap gap-2">{KINDS.map(({ name }, index) => <button key={name} type="button" aria-pressed={kind === index} onClick={() => setKind(index)} className={chip(kind === index)}>{name}</button>)}</div>
          <Slider label="Width" min={wide[0]} max={wide[1]} step={5} value={width} onChange={(value) => setSize([value, height])} showValue formatValue={metres} />
          <Slider label="Height" min={high[0]} max={high[1]} step={5} value={height} onChange={(value) => setSize([width, value])} showValue formatValue={metres} />
          <div><p className="mb-3 font-medium">Frame: {FRAMES[frame].name}</p><div role="group" aria-label="Frame colour" className="flex gap-3">{FRAMES.map(({ name, color }, index) => <button key={name} type="button" aria-label={name} aria-pressed={frame === index} onClick={() => setFrame(index)} style={{ backgroundColor: color }} className={`size-11 cursor-pointer rounded-full border border-foreground/30 ${frame === index ? "outline-3 outline-offset-2 outline-primary" : ""} focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-foreground`} />)}</div></div>
          <div><div role="group" aria-label="Glass" className="flex flex-wrap gap-2">{GLASS.map(({ name }, index) => <button key={name} type="button" aria-pressed={glass === index} onClick={() => setGlass(index)} className={chip(glass === index)}>{name}</button>)}</div><p className="mt-3 text-secondary">{GLASS[glass].text}</p></div>
          <div className="border-t border-foreground/20 pt-5"><p>With fitting, about</p><p aria-live="polite" className="text-6xl font-semibold tabular-nums tracking-[-0.05em]">${total.toLocaleString("en-US")}</p><Button size="lg" fullWidth className="mt-5 rounded-full">Ask us to measure</Button></div>
        </div>
      </div>
    </section>
  );
}
