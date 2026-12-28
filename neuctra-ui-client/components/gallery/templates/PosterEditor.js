"use client";

import { useRef, useState } from "react";
import { Parkinsans } from "next/font/google";
import { MotionConfig, motion } from "framer-motion";
import { Input } from "@neuctra/ui";
import { ArrowDown, ArrowUp, Circle, Image as Picture, LayoutTemplate, Palette, Redo2, Shapes, Square, Trash2, Type, Undo2 } from "lucide-react";
import { Theme } from "./compactKit";
import { EASE, NavButtons } from "./dashboardKit";
import { Chips, photo, soft, tap } from "./phoneKit";

const font = Parkinsans({ subsets: ["latin"], display: "swap", preload: false });
const TABS = [["design", "Design", Shapes], ["layouts", "Layouts", LayoutTemplate], ["colours", "Colours", Palette]];
// Colours are places in a set (paper, ink, main, extra), so changing the set repaints the whole poster.
const SETS = { market: ["Market", ["#fff4e8", "#2a1408", "#c2410c", "#f7b98f"]], pool: ["Pool", ["#e6f3fb", "#08263a", "#0b5c8f", "#9fd0ee"]], moss: ["Moss", ["#f2f5e4", "#1b2410", "#48611b", "#c5d68e"]], night: ["Night", ["#17151d", "#fbf7ff", "#e7c14a", "#4b4658"]], berry: ["Berry", ["#fdeef2", "#33091a", "#9d1b4c", "#f0a8c0"]] };
const NAMES = ["Paper", "Ink", "Main", "Extra"];
const PHOTOS = [["bread", "Bread"], ["pottery", "Pottery"], ["vases", "Vases"], ["plant", "Plant"], ["garden-bloom", "Flowers"], ["ceramics", "Ceramics"]];
// x, y, w and h are percent of the poster. `size` is percent of its width.
const LAYOUTS = {
  market: ["Big photo", [{ kind: "photo", value: "vases", x: 0, y: 0, w: 100, h: 62 }, { kind: "round", x: 62, y: 42, w: 32, h: 22.8, tint: 2 }, { kind: "text", value: "Free\nentry", x: 65, y: 48.5, w: 26, size: 6.4, tint: 0, mid: true }, { kind: "text", value: "Clay market", x: 6, y: 68, w: 88, size: 14, tint: 1 }, { kind: "text", value: "Sunday 21 June, 10 to 4\nThe old ferry hall", x: 6.5, y: 87, w: 80, size: 4.4, tint: 1 }]],
  words: ["Mostly words", [{ kind: "box", x: 0, y: 0, w: 100, h: 100, tint: 2 }, { kind: "text", value: "Come\nmake\na bowl", x: 6, y: 5, w: 90, size: 22, tint: 0 }, { kind: "photo", value: "pottery", x: 52, y: 58, w: 42, h: 37 }, { kind: "text", value: "Every Tuesday\nat seven", x: 6.5, y: 84, w: 44, size: 5, tint: 0 }]],
  arch: ["Three shapes", [{ kind: "round", x: -18, y: -10, w: 86, h: 61.4, tint: 3 }, { kind: "photo", value: "garden-bloom", x: 34, y: 24, w: 58, h: 46 }, { kind: "box", x: 6, y: 60, w: 40, h: 14, tint: 2 }, { kind: "text", value: "Open garden", x: 6, y: 78, w: 90, size: 13, tint: 1 }, { kind: "text", value: "12 to 14 June", x: 9.5, y: 64.6, w: 36, size: 5, tint: 0 }]],
};
const numbered = (layers) => layers.map((layer, index) => ({ ...layer, id: index + 1 }));
const KIND = { text: ["Text", Type], photo: ["Photo", Picture], box: ["Block", Square], round: ["Circle", Circle] };
const nameOf = (layer) => layer.kind === "text" ? layer.value.replace(/\n/g, " ") || "Empty text" : KIND[layer.kind][0];
const look = (layer, colours) => ({ left: `${layer.x}%`, top: `${layer.y}%`, width: `${layer.w}%`, height: layer.h ? `${layer.h}%` : undefined, ...(layer.kind === "text" ? { color: colours[layer.tint], fontSize: `${layer.size}cqw`, textAlign: layer.mid ? "center" : "left" } : layer.kind === "photo" ? {} : { background: colours[layer.tint] }) });
const shape = { text: "block whitespace-pre-line font-bold leading-[0.95] tracking-[-0.045em]", photo: "block", box: "block", round: "block rounded-full" };
const Inside = ({ layer }) => layer.kind === "text" ? layer.value || "…" : layer.kind === "photo" ? <img src={photo(layer.value)} alt="" fetchPriority="high" draggable={false} className="pointer-events-none size-full object-cover" /> : null;
const Mini = ({ layers, colours }) => <span aria-hidden="true" style={{ background: colours[0] }} className="relative block aspect-[5/7] w-full overflow-hidden rounded-[1.25rem] [container-type:inline-size]">{layers.map((layer, index) => <span key={index} style={look(layer, colours)} className={`absolute text-left ${shape[layer.kind]}`}><Inside layer={layer} /></span>)}</span>;

export default function PosterEditor() {
  const [tab, setTab] = useState("design");
  const [{ past, now, next }, setAll] = useState({ past: [], now: { set: "market", layers: numbered(LAYOUTS.market[1]) }, next: [] });
  const [at, setAt] = useState(4);
  const colours = SETS[now.set][1];
  // A drag saves one step to undo, not one for every pixel.
  const save = (change, same = false) => setAll((all) => ({ past: same ? all.past : [...all.past, all.now], now: { ...all.now, ...change }, next: [] }));
  const undo = () => setAll({ past: past.slice(0, -1), now: past.at(-1), next: [now, ...next] });
  const redo = () => setAll({ past: [...past, now], now: next[0], next: next.slice(1) });
  const app = { ...now, colours, at, setAt, save };
  const Panel = PANELS[tab];
  const icon = `grid size-11 place-items-center rounded-full disabled:opacity-35 ${tap}`;
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#b03a0a", "#b03a0a", "#ececec", "#1c1a19", "#565250", "#f3f2f1", "#ffffff", "#dad7d5"]} dark={["#c2490f", "#ffb48a", "#121110", "#f6f3f1", "#bab4b0", "#2a2725", "#1c1a19", "#403b38"]} />
      <div className="flex min-h-dvh flex-col gap-3 bg-background p-3 text-foreground lg:grid lg:h-dvh lg:min-h-[40rem] lg:grid-cols-[6.5rem_minmax(0,1fr)_21rem]">
        <header className={`flex items-center justify-between bg-card p-2 pl-5 lg:flex-col lg:p-3 lg:pt-6 ${soft}`}><h1 className="text-lg font-bold tracking-tight">Pasteup</h1>
          <NavButtons label="Main" name="rail" items={TABS} value={tab} onChange={setTab} className="flex gap-1 lg:w-full lg:flex-col lg:gap-2" itemClass="justify-center rounded-[1.4rem] text-xs font-semibold max-lg:min-w-11 max-lg:[&>span:not([aria-hidden])]:sr-only lg:min-h-20 lg:flex-col lg:gap-2" onClass="text-white" offClass="text-secondary" markClass="rounded-[1.4rem] bg-primary [corner-shape:squircle]" iconSize={22} />
          <div className="flex lg:flex-col"><button type="button" aria-label="Undo" disabled={!past.length} onClick={undo} className={icon}><Undo2 size={20} aria-hidden="true" /></button><button type="button" aria-label="Redo" disabled={!next.length} onClick={redo} className={icon}><Redo2 size={20} aria-hidden="true" /></button></div></header>
        <main className="contents">
          <Stage {...app} />
          <aside aria-label={TABS.find(([id]) => id === tab)[1]} className={`min-h-0 bg-card p-5 lg:overflow-y-auto ${soft}`}><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: EASE }}><Panel {...app} /></motion.div></aside>
        </main>
      </div>
    </div></MotionConfig>
  );
}

function Stage({ layers, colours, at, setAt, save }) {
  const paper = useRef(null);
  const grab = useRef(null);
  const put = (id, x, y, same) => save({ layers: layers.map((layer) => (layer.id === id ? { ...layer, x: Math.min(95, Math.max(-60, x)), y: Math.min(95, Math.max(-60, y)) } : layer)) }, same);
  const move = (event) => {
    const from = grab.current;
    if (!from) return;
    const box = paper.current.getBoundingClientRect();
    const [dx, dy] = [((event.clientX - from.left) / box.width) * 100, ((event.clientY - from.top) / box.height) * 100];
    if (!from.moved && Math.hypot(event.clientX - from.left, event.clientY - from.top) < 4) return;
    put(from.id, from.x + dx, from.y + dy, from.moved);
    from.moved = true;
  };
  const keys = (event, layer) => { const [x, y] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key] ?? []; if (x === undefined) return; event.preventDefault(); put(layer.id, layer.x + x, layer.y + y); };
  return (
    <section aria-label="Poster" className="grid min-h-0 place-items-center py-2 lg:[container-type:size]">
      <div ref={paper} style={{ background: colours[0] }} className="relative aspect-[5/7] w-[min(100%,26rem)] touch-pan-y overflow-hidden rounded-[0.75rem] transition-colors duration-500 [container-type:inline-size] lg:w-[min(100cqw,71cqh)]">
        {layers.map((layer) => <button key={layer.id} type="button" aria-label={`${KIND[layer.kind][0]}: ${nameOf(layer)}`} aria-pressed={layer.id === at} aria-describedby="poster-help" style={look(layer, colours)} onClick={() => setAt(layer.id)} onKeyDown={(event) => keys(event, layer)}
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setAt(layer.id); grab.current = { id: layer.id, x: layer.x, y: layer.y, left: event.clientX, top: event.clientY }; }} onPointerMove={move} onPointerUp={() => { grab.current = null; }} onPointerCancel={() => { grab.current = null; }}
          className={`absolute cursor-move select-none text-left outline-none transition-[background-color,color] duration-500 ${shape[layer.kind]} ${layer.id === at ? "touch-none" : ""}`}><Inside layer={layer} /></button>)}
        {layers.filter(({ id }) => id === at).map((layer) => <Frame key={layer.id} layer={layer} colours={colours} />)}
      </div>
      <p id="poster-help" className="sr-only">Drag a layer, or move it with the arrow keys.</p>
    </section>
  );
}

/** The outline sits above every layer, so a layer at the back still shows that it is picked. */
const Frame = ({ layer, colours }) => <span aria-hidden="true" style={look({ ...layer, tint: 0 }, colours)} className={`pointer-events-none absolute bg-transparent! text-transparent! ${shape[layer.kind]} rounded-none!`}>{layer.kind === "text" && (layer.value || "…")}<span className="absolute -inset-1 border-2 border-white outline-2 outline-[#b03a0a]" /></span>;

function Design({ layers, colours, at, setAt, save }) {
  const place = layers.findIndex(({ id }) => id === at);
  const layer = layers[place];
  const edit = (change) => save({ layers: layers.map((item) => (item.id === at ? { ...item, ...change } : item)) });
  const add = (kind) => { const id = Math.max(0, ...layers.map((item) => item.id)) + 1; save({ layers: [...layers, { id, kind, x: 28, y: 36, ...{ text: { value: "New text", w: 60, size: 10, tint: 1 }, photo: { value: "bread", w: 44, h: 30 }, box: { w: 40, h: 20, tint: 2 }, round: { w: 40, h: 28.6, tint: 3 } }[kind] }] }); setAt(id); };
  const shift = (by) => { const next = [...layers]; next.splice(place, 1); next.splice(place + by, 0, layer); save({ layers: next }); };
  const icon = `grid size-11 place-items-center rounded-full bg-muted disabled:opacity-35 ${tap}`;
  const scale = layer?.kind === "text" ? layer.size : layer?.w;
  const grow = (value) => edit(layer.kind === "text" ? { size: value } : { w: value, h: (layer.h * value) / layer.w });
  return (
    <>
      <div role="group" aria-label="Add" className="grid grid-cols-4 gap-2">{Object.entries(KIND).map(([kind, [name, Icon]]) => <button key={kind} type="button" onClick={() => add(kind)} className={`grid min-h-18 place-items-center content-center gap-1.5 rounded-[1.25rem] bg-muted text-xs font-semibold [corner-shape:squircle] ${tap}`}><Icon size={21} aria-hidden="true" />{name}</button>)}</div>
      {layer ? <section aria-label="Picked layer" className="mt-6">
        <div className="flex items-center justify-between"><h2 className="text-xl font-bold tracking-tight">{KIND[layer.kind][0]}</h2><div className="flex gap-1"><button type="button" aria-label="Bring forward" disabled={place === layers.length - 1} onClick={() => shift(1)} className={icon}><ArrowUp size={18} aria-hidden="true" /></button><button type="button" aria-label="Send back" disabled={!place} onClick={() => shift(-1)} className={icon}><ArrowDown size={18} aria-hidden="true" /></button><button type="button" aria-label="Remove layer" onClick={() => { save({ layers: layers.filter(({ id }) => id !== at) }); setAt(null); }} className={icon}><Trash2 size={18} aria-hidden="true" /></button></div></div>
        {layer.kind === "text" && <><Input type="textarea" rows={3} label="Words" labelClassName="sr-only" maxLength={90} value={layer.value} onChange={(event) => edit({ value: event.target.value })} wrapperClassName="mt-4" /><Chips label="Line up" items={[[false, "Left"], [true, "Middle"]]} value={Boolean(layer.mid)} onChange={(mid) => edit({ mid })} className="mx-0! mt-2 px-0!" /></>}
        {layer.kind === "photo" && <div role="group" aria-label="Photo" className="mt-4 grid grid-cols-3 gap-2">{PHOTOS.map(([file, name]) => <button key={file} type="button" aria-label={name} aria-pressed={layer.value === file} onClick={() => edit({ value: file })} className={`aspect-square overflow-hidden rounded-[1.1rem] border-3 ${tap} ${layer.value === file ? "border-(--lift)" : "border-transparent"}`}><img src={photo(file)} alt="" className="size-full object-cover" /></button>)}</div>}
        {layer.kind !== "photo" && <div role="group" aria-label="Colour" className="mt-4 flex gap-2">{colours.map((colour, index) => <button key={index} type="button" aria-label={NAMES[index]} aria-pressed={layer.tint === index} onClick={() => edit({ tint: index })} className={`size-12 rounded-full border-3 p-0.5 ${tap} ${layer.tint === index ? "border-foreground" : "border-transparent"}`}><span style={{ background: colour }} className="block size-full rounded-full border border-border" /></button>)}</div>}
        <label className="mt-5 block text-sm font-semibold">Size<input type="range" min={layer.kind === "text" ? 3 : 10} max={layer.kind === "text" ? 28 : 120} step={layer.kind === "text" ? 0.2 : 1} value={scale} onChange={(event) => grow(Number(event.target.value))} className="mt-1 h-11 w-full cursor-pointer accent-(--lift)" /></label>
      </section> : <p className="mt-6 text-lg leading-snug text-secondary">Pick something on the poster to change it.</p>}
      <h2 className="mt-5 text-sm font-semibold">Layers, front first</h2>
      <ul className="mt-2 grid grid-cols-1 gap-1">{[...layers].reverse().map((item) => { const [, Icon] = KIND[item.kind]; return <motion.li key={item.id} layout="position" transition={{ duration: 0.25, ease: EASE }}><button type="button" aria-pressed={item.id === at} onClick={() => setAt(item.id)} className={`flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 text-left transition-colors duration-300 ${tap} ${item.id === at ? "bg-foreground text-background" : "hover:bg-muted"}`}><Icon size={17} aria-hidden="true" className="shrink-0" /><span className="truncate">{nameOf(item)}</span></button></motion.li>; })}</ul>
    </>
  );
}

const Layouts = ({ colours, save, setAt }) => <><h2 className="text-xl font-bold tracking-tight">Start from a layout</h2><ul className="mt-4 grid grid-cols-2 gap-4">{Object.entries(LAYOUTS).map(([id, [name, layers]]) => <li key={id}><button type="button" onClick={() => { save({ layers: numbered(layers) }); setAt(null); }} className={`w-full rounded-[1.25rem] text-left ${tap}`}><Mini layers={layers} colours={colours} /><span className="mt-2 block font-semibold">{name}</span></button></li>)}</ul><p className="mt-5 text-sm text-secondary">Undo brings your old poster back.</p></>;

const Colours = ({ set, layers, save }) => <><h2 className="text-xl font-bold tracking-tight">Repaint the poster</h2><ul className="mt-4 grid gap-3">{Object.entries(SETS).map(([id, [name, colours]]) => <li key={id}><button type="button" aria-pressed={set === id} onClick={() => save({ set: id })} className={`flex w-full items-center gap-4 rounded-[1.6rem] border-3 bg-muted p-2.5 text-left [corner-shape:squircle] ${tap} ${set === id ? "border-foreground" : "border-transparent"}`}><span className="w-16 shrink-0"><Mini layers={layers} colours={colours} /></span><span><b className="block text-lg font-semibold">{name}</b><span aria-hidden="true" className="mt-2 flex gap-1">{colours.map((colour) => <span key={colour} style={{ background: colour }} className="size-6 rounded-full border border-border" />)}</span></span></button></li>)}</ul></>;

const PANELS = { design: Design, layouts: Layouts, colours: Colours };
