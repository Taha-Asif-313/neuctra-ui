"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";
import { Eraser, Undo2 } from "lucide-react";

// care: hours of work a month for one square. price: what one square costs to make.
const KINDS = [
  { name: "Lawn", color: "#a7cf6f", care: 0.12, price: 36 },
  { name: "Flowers", color: "#f28fb0", care: 0.3, price: 104 },
  { name: "Tree", color: "#3f7d46", care: 0.2, price: 380 },
  { name: "Path", color: "#d9c7a3", care: 0.02, price: 152 },
  { name: "Water", color: "#7cc4dd", care: 0.25, price: 480 },
];
const EMPTY = -1;
// The plan at the start, eight squares a row. Each number is a place in KINDS.
const START = [-1, 2, -1, 0, 0, 0, -1, 1, 1, -1, 0, 0, 0, 0, 3, 3, -1, 0, 0, 4, 0, -1, 3, -1, 1, 0, 0, 0, 2, -1, 3, -1];
const CSS = `
@media (prefers-reduced-motion: no-preference) { .plot-cell { animation: plot-cell .45s cubic-bezier(.34,1.56,.64,1) both; } }
@keyframes plot-cell { from { transform: scale(.3); } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-background";

function Cell({ kind }) {
  const ground = kind === 1 || kind === 2 ? KINDS[0].color : KINDS[kind].color;
  return (
    <svg aria-hidden="true" viewBox="0 0 60 60" className="plot-cell absolute inset-0 size-full">
      <rect width="60" height="60" rx="14" fill={ground} />
      {kind === 0 && <path d="M14 24v-7M18 24v-10M40 44v-8M44 44v-11M36 18v-6" stroke="#6f9b3d" strokeWidth="3" strokeLinecap="round" />}
      {kind === 1 && [[18, 20], [40, 16], [30, 36], [14, 44], [46, 42]].map(([x, y], index) => <g key={x}><circle cx={x} cy={y} r="7.5" fill={index % 2 ? "#fff3b0" : KINDS[1].color} /><circle cx={x} cy={y} r="2.8" fill="#b3482f" /></g>)}
      {kind === 2 && <><path d="M30 52V36" stroke="#6b4a2b" strokeWidth="6" strokeLinecap="round" /><circle cx="30" cy="25" r="19" fill={KINDS[2].color} /><circle cx="23" cy="20" r="7" fill="#5c9a5c" /></>}
      {kind === 3 && <path d="M10 14h16M34 14h16M10 30h8M26 30h24M10 46h22M40 46h10" stroke="#b79f73" strokeWidth="5" strokeLinecap="round" />}
      {kind === 4 && <path d="M10 22q7-7 14 0t14 0 12 0M10 38q7-7 14 0t14 0 12 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />}
    </svg>
  );
}

export default function PlotPlanner() {
  const [cells, setCells] = useState(START);
  const [past, setPast] = useState([]);
  const [tool, setTool] = useState(1);
  const used = cells.filter((kind) => kind !== EMPTY);
  const hours = used.reduce((sum, kind) => sum + KINDS[kind].care, 0);
  const cost = used.reduce((sum, kind) => sum + KINDS[kind].price, 0);
  // Pressing a square that already has this thing clears it.
  const plant = (place) => { setPast([...past.slice(-20), cells]); setCells(cells.map((old, index) => (index !== place ? old : old === tool ? EMPTY : tool))); };
  const undo = () => { setCells(past.at(-1)); setPast(past.slice(0, -1)); };
  const pick = (on) => `flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full px-5 font-semibold transition-colors duration-300 ${focus} ${on ? "bg-background text-foreground" : "bg-background/15"}`;
  return (
    <section className="mx-auto max-w-7xl px-3 py-16 sm:px-6 sm:py-20">
      <style>{CSS}</style>
      <div className="grid gap-10 rounded-3xl bg-foreground p-5 text-background sm:p-10 lg:grid-cols-[1fr_1.5fr] lg:gap-12">
        <div className="flex flex-col justify-between gap-8">
          <div><h2 className="text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">Draw your garden</h2><p className="mt-4 max-w-md text-lg leading-8">Pick something, press a square. One square is two by two metres.</p></div>
          <div role="group" aria-label="What to plant" className="flex flex-wrap gap-2">
            {KINDS.map(({ name, color }, index) => <button key={name} type="button" aria-pressed={tool === index} onClick={() => setTool(index)} className={pick(tool === index)}><span aria-hidden="true" style={{ backgroundColor: color }} className="size-4 rounded-full" />{name}</button>)}
            <button type="button" aria-pressed={tool === EMPTY} onClick={() => setTool(EMPTY)} className={pick(tool === EMPTY)}><Eraser size={18} aria-hidden="true" />Clear</button>
          </div>
          <dl aria-live="polite" className="grid grid-cols-2 gap-2"><div className="rounded-2xl bg-background/15 p-5"><dt>Care in a month</dt><dd className="mt-1 text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">{hours.toFixed(1)} h</dd></div><div className="rounded-2xl bg-background/15 p-5"><dt>To make it, about</dt><dd className="mt-1 text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">${cost.toLocaleString("en-US")}</dd></div></dl>
        </div>
        <div>
          <div role="group" aria-label="Garden plan, eight by four squares" className="grid grid-cols-8 gap-1 rounded-2xl bg-[#5b4630] p-2 sm:gap-1.5 sm:p-4">
            {cells.map((kind, index) => <button key={index} type="button" aria-label={`Row ${Math.floor(index / 8) + 1}, square ${(index % 8) + 1}: ${kind === EMPTY ? "empty" : KINDS[kind].name.toLowerCase()}`} onClick={() => plant(index)} className="relative aspect-square cursor-pointer rounded-[24%] bg-[#6d5539] transition-colors hover:bg-[#80664a] focus-visible:outline-3 focus-visible:outline-white">{kind !== EMPTY && <Cell key={kind} kind={kind} />}</button>)}
          </div>
          <div className="mt-4 flex flex-wrap justify-between gap-3"><button type="button" disabled={!past.length} onClick={undo} className={`${pick(false)} disabled:cursor-default disabled:opacity-50`}><Undo2 size={18} aria-hidden="true" />Undo</button><Button size="lg" className="rounded-full bg-background text-foreground hover:bg-background/90">Ask us to build it</Button></div>
        </div>
      </div>
    </section>
  );
}
