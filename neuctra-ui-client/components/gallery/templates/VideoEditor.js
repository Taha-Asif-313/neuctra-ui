"use client";

import { useEffect, useRef, useState } from "react";
import { Sora } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { ArrowLeft, ArrowRight, Captions, Check, Download, Film, Minus, Pause, Play, Plus, Scissors, Trash2 } from "lucide-react";
import { Theme } from "./compactKit";
import { EASE, focusRing, NavButtons } from "./dashboardKit";
import { Chips, photo, soft, tap } from "./phoneKit";

const font = Sora({ subsets: ["latin"], display: "swap", preload: false });
const TABS = [["clips", "Clips", Film], ["captions", "Captions", Captions], ["export", "Export", Download]];
const MORE = [["coach-ferry", "Ferry"], ["map-lake", "Lake"], ["hotel-coffee", "Coffee"], ["coach-train", "Train"], ["map-wharf", "Wharf"], ["hotel-dusk", "Dusk"]];
// Lengths are in tenths of a second, so trimming and splitting never leave odd fractions.
const START = [{ id: 1, file: "coach-ferry", name: "Ferry", long: 40 }, { id: 2, file: "map-bergen", name: "Harbour", long: 50 }, { id: 3, file: "map-table", name: "Planning", long: 35 }, { id: 4, file: "coach-train", name: "Train", long: 45 }, { id: 5, file: "hotel-cliff", name: "Cliff", long: 55 }];
const WORDS = [{ id: 1, at: 5, long: 32, text: "Four days, one bag" }, { id: 2, at: 48, long: 36, text: "First stop, Bergen" }, { id: 3, at: 130, long: 38, text: "Take the slow train" }, { id: 4, at: 178, long: 40, text: "Worth every hour" }];
const SHAPES = { wide: ["Wide", "16:9", 16 / 9], square: ["Square", "1:1", 1], tall: ["Tall", "9:16", 9 / 16] };
const clock = (tenths) => `${Math.floor(tenths / 600)}:${String(Math.floor(tenths / 10) % 60).padStart(2, "0")}.${Math.floor(tenths) % 10}`;
const withStarts = (clips) => clips.map((clip, index) => ({ ...clip, from: clips.slice(0, index).reduce((sum, { long }) => sum + long, 0) }));

export default function VideoEditor() {
  const [tab, setTab] = useState("clips");
  const [clips, setClips] = useState(START);
  const [words, setWords] = useState(WORDS);
  const [time, setTime] = useState(12);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(1);
  const [form, setForm] = useState("wide");
  const list = withStarts(clips);
  const total = clips.reduce((sum, { long }) => sum + long, 0);
  const seek = (next) => setTime(Math.max(0, Math.min(total, Math.round(next))));
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => setTime((now) => Math.min(total, now + 1)), 100);
    return () => clearInterval(timer);
  }, [playing, total]);
  const running = playing && time < total;
  const play = () => { if (running) return setPlaying(false); if (time >= total) setTime(0); return setPlaying(true); };
  const change = (next) => { setClips(next); setTime(Math.min(time, next.reduce((sum, { long }) => sum + long, 0))); };
  const app = { list, clips, change, total, words, setWords, time, seek, at, setAt, form, setForm };
  const Panel = PANELS[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#c02a22", "#c02a22", "#f4f3f3", "#1a1717", "#5e5757", "#ebe9e9", "#ffffff", "#dad6d6"]} dark={["#c9322a", "#ff9d94", "#100e0e", "#f7f3f3", "#bab1b1", "#292424", "#1a1717", "#3f3838"]} />
      <div className="flex min-h-dvh flex-col bg-background text-foreground lg:h-dvh lg:min-h-[42rem]">
        <header className="flex items-center justify-between gap-3 px-4 py-3 md:px-6"><h1 className="font-bold tracking-tight md:text-lg">Reelbench</h1><NavButtons label="Main" name="reel" items={TABS} value={tab} onChange={setTab} className="flex rounded-[1.1rem] bg-muted p-1" itemClass="gap-2 rounded-[0.9rem] px-3 text-sm font-semibold md:px-5 max-md:[&>svg]:hidden" onClass="" offClass="text-secondary" markClass="rounded-[0.9rem] bg-card" iconSize={18} /></header>
        <main className="flex min-h-0 flex-1 flex-col gap-3 px-3 pb-3 md:px-6 md:pb-5">
          <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <Screen {...app} running={running} play={play} />
            <aside aria-label={TABS.find(([id]) => id === tab)[1]} className={`min-h-0 bg-card p-5 max-lg:order-last lg:overflow-y-auto ${soft}`}><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}><Panel {...app} /></motion.div></aside>
            <div className="lg:hidden"><Timeline {...app} name="phone" /></div>
          </div>
          <div className="hidden lg:block"><Timeline {...app} name="desk" /></div>
        </main>
      </div>
    </div></MotionConfig>
  );
}

function Screen({ list, words, time, total, form, running, play }) {
  const clip = list.findLast(({ from }) => from <= time) ?? list[0];
  const line = words.find((item) => time >= item.at && time < item.at + item.long);
  return (
    <section aria-label="Video" className={`relative grid min-h-0 place-items-center overflow-hidden bg-[#1a1717] p-3 max-lg:h-72 [container-type:size] ${soft}`}>
      <motion.div layout transition={{ duration: 0.45, ease: EASE }} style={{ aspectRatio: SHAPES[form][2], width: `min(100cqw, ${SHAPES[form][2] * 100}cqh)`, borderRadius: 24 }} className="relative overflow-hidden">
        <img src={photo(clip.file)} alt={clip.name} fetchPriority="high" style={{ scale: 1 + ((time - clip.from) / clip.long) * 0.12 }} className="size-full object-cover transition-[scale] duration-100 ease-linear" />
        <AnimatePresence initial={false}>{line && <motion.p key={line.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="absolute inset-x-4 bottom-[20%] text-center text-lg font-bold leading-snug tracking-tight md:text-2xl"><span className="box-decoration-clone rounded-xl bg-white px-3 py-1 text-[#1a1717]">{line.text || "…"}</span></motion.p>}</AnimatePresence>
      </motion.div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4"><button type="button" aria-label={running ? "Pause" : "Play"} onClick={play} className={`grid size-14 place-items-center rounded-full bg-[#c02a22] text-white focus-visible:outline-white! ${tap}`}>{running ? <Pause size={24} aria-hidden="true" className="fill-current" /> : <Play size={24} aria-hidden="true" className="ml-0.5 fill-current" />}</button><p className="rounded-full bg-[#1a1717] px-4 py-2 text-sm font-semibold tabular-nums text-white">{clock(time)} of {clock(total)}</p></div>
    </section>
  );
}

function Timeline({ list, words, total, time, seek, at, setAt, name }) {
  const rail = useRef(null);
  const share = (tenths) => `${(tenths / total) * 100}%`;
  const follow = (event) => { const box = rail.current.getBoundingClientRect(); seek(((event.clientX - box.left) / box.width) * total); };
  const keys = (event) => { const next = { ArrowLeft: time - 1, ArrowRight: time + 1, PageDown: time - 20, PageUp: time + 20, Home: 0, End: total }[event.key]; if (next === undefined) return; event.preventDefault(); seek(next); };
  return (
    <section aria-label="Timeline" className={`bg-card px-4 pb-4 pt-1 ${soft}`}><div ref={rail} className="relative">
      <div role="slider" tabIndex={0} aria-label="Playhead" aria-valuemin={0} aria-valuemax={total} aria-valuenow={time} aria-valuetext={clock(time)} onKeyDown={keys} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); follow(event); }} onPointerMove={(event) => event.buttons && follow(event)} className={`relative h-10 cursor-ew-resize touch-none rounded-xl ${focusRing}`}>
        {Array.from({ length: Math.floor(total / 10) + 1 }, (_, second) => <span key={second} aria-hidden="true" style={{ left: share(second * 10) }} className={`absolute bottom-2 w-0.5 rounded-full bg-secondary/50 ${second % 5 ? "h-2" : "h-4"}`} />)}
        <span aria-hidden="true" style={{ left: share(time) }} className="absolute bottom-0 z-10 size-5 -translate-x-1/2 rounded-full rounded-b-[0.3rem] bg-primary" />
      </div>
      <ul aria-label="Clips" className="flex">{list.map((clip) => <motion.li key={clip.id} layout transition={{ duration: 0.3, ease: EASE }} style={{ width: share(clip.long) }} className="min-w-0 px-0.5"><button type="button" aria-label={`${clip.name}, ${clock(clip.long)}`} aria-pressed={clip.id === at} onClick={() => { setAt(clip.id); seek(clip.from); }} className={`relative block h-20 w-full overflow-hidden rounded-[1.25rem] border-3 text-left text-sm font-semibold [corner-shape:squircle] ${tap} ${clip.id === at ? "border-(--lift)" : "border-transparent"}`}><img src={photo(clip.file)} alt="" className="size-full object-cover" /><span aria-hidden="true" className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-0.75rem)] truncate rounded-lg bg-[#1a1717] px-2 py-0.5 text-xs text-white max-md:hidden">{clip.name}</span></button></motion.li>)}</ul>
      <div aria-hidden="true" className="relative mt-2 h-8">{words.filter((item) => item.at < total).map((item) => <span key={item.id} style={{ left: share(item.at), width: share(Math.min(item.long, total - item.at)) }} className="absolute h-full truncate rounded-xl bg-muted px-2 text-xs font-semibold leading-8 max-md:text-transparent">{item.text}</span>)}</div>
      <motion.span aria-hidden="true" data-head={name} style={{ left: share(time) }} className="pointer-events-none absolute bottom-0 top-9 w-0.5 -translate-x-1/2 bg-primary" />
    </div></section>
  );
}

function Clips({ list, clips, change, time, at, setAt }) {
  const place = clips.findIndex(({ id }) => id === at);
  const clip = list[place];
  const fresh = () => Math.max(0, ...clips.map(({ id }) => id)) + 1;
  const trim = (by) => change(clips.map((item) => (item.id === at ? { ...item, long: Math.min(200, Math.max(10, item.long + by)) } : item)));
  const shift = (by) => { const next = [...clips]; next.splice(place, 1); next.splice(place + by, 0, clips[place]); change(next); };
  const cut = clip ? time - clip.from : 0;
  // Both halves have to be at least a second long.
  const canCut = clip && cut >= 10 && clip.long - cut >= 10;
  const split = () => { const next = [...clips]; next.splice(place, 1, { ...clips[place], long: cut }, { ...clips[place], id: fresh(), long: clip.long - cut }); change(next); };
  const remove = () => { change(clips.filter(({ id }) => id !== at)); setAt((clips[place + 1] ?? clips[place - 1]).id); };
  const icon = `grid size-12 place-items-center rounded-full bg-muted disabled:opacity-35 ${tap}`;
  return (
    <>
      {clip && <motion.div key={at} initial={at === 1 ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}><h2 className="text-2xl font-bold tracking-[-0.04em]">{clip.name}</h2>
        <div className="mt-4 flex items-center justify-between rounded-[1.5rem] bg-muted p-1.5"><button type="button" aria-label="Half a second shorter" disabled={clip.long <= 10} onClick={() => trim(-5)} className={`${icon} bg-card!`}><Minus size={19} aria-hidden="true" /></button><p aria-live="polite" className="text-xl font-bold tabular-nums tracking-tight">{(clip.long / 10).toFixed(1)} s</p><button type="button" aria-label="Half a second longer" disabled={clip.long >= 200} onClick={() => trim(5)} className={`${icon} bg-card!`}><Plus size={19} aria-hidden="true" /></button></div>
        <div className="mt-3 flex gap-2"><button type="button" aria-label="Move earlier" disabled={!place} onClick={() => shift(-1)} className={icon}><ArrowLeft size={19} aria-hidden="true" /></button><button type="button" aria-label="Move later" disabled={place === clips.length - 1} onClick={() => shift(1)} className={icon}><ArrowRight size={19} aria-hidden="true" /></button><button type="button" aria-label="Remove clip" disabled={clips.length === 1} onClick={remove} className={icon}><Trash2 size={19} aria-hidden="true" /></button><Button variant="outline" size="lg" className="ml-auto rounded-full!" disabled={!canCut} iconBefore={<Scissors size={17} aria-hidden="true" />} onClick={split}>Split</Button></div>
        <p className="mt-2 text-sm text-secondary">{canCut ? `Splits at ${clock(time)}` : "Move the playhead inside this clip to split it"}</p></motion.div>}
      <h2 className="mt-6 text-sm font-semibold">Add to the end</h2>
      <ul className="mt-2 grid grid-cols-3 gap-2">{MORE.map(([file, name]) => <li key={file}><button type="button" aria-label={`Add ${name}`} onClick={() => { const id = fresh(); change([...clips, { id, file, name, long: 30 }]); setAt(id); }} className={`block w-full overflow-hidden rounded-[1.1rem] [corner-shape:squircle] ${tap}`}><img src={photo(file)} alt="" loading="lazy" className="aspect-square w-full object-cover" /></button></li>)}</ul>
    </>
  );
}

function CaptionList({ words, setWords, time, total, seek }) {
  const sorted = [...words].sort((a, b) => a.at - b.at);
  const busy = words.some((item) => time >= item.at && time < item.at + item.long) || time >= total;
  const add = () => { const after = sorted.find((item) => item.at > time); const room = Math.min(30, (after?.at ?? total) - time); setWords([...words, { id: Math.max(0, ...words.map(({ id }) => id)) + 1, at: time, long: Math.max(5, room), text: "New caption" }]); };
  return (
    <><div className="flex items-center justify-between gap-3"><h2 className="text-2xl font-bold tracking-[-0.04em]">{words.length} captions</h2><Button size="md" className="rounded-full!" disabled={busy} onClick={add}>Add at {clock(time)}</Button></div>
      <ul className="mt-4 grid grid-cols-1 gap-2"><AnimatePresence initial={false}>{sorted.map((item) => <motion.li key={item.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="rounded-[1.5rem] bg-muted p-3 [corner-shape:squircle]"><div className="flex items-center justify-between"><button type="button" aria-label={`Go to ${clock(item.at)}`} onClick={() => seek(item.at)} className={`min-h-11 rounded-full px-3 text-sm font-semibold tabular-nums ${tap}`}>{clock(item.at)}</button><button type="button" aria-label={`Remove ${item.text}`} onClick={() => setWords(words.filter(({ id }) => id !== item.id))} className={`grid size-11 place-items-center rounded-full ${tap}`}><Trash2 size={17} aria-hidden="true" /></button></div><Input label={`Caption at ${clock(item.at)}`} labelClassName="sr-only" maxLength={44} value={item.text} onChange={(event) => setWords(words.map((other) => (other.id === item.id ? { ...other, text: event.target.value } : other)))} /></motion.li>)}</AnimatePresence></ul></>
  );
}

function Export({ form, setForm, total }) {
  const [detail, setDetail] = useState("1080");
  const [done, setDone] = useState(null);
  useEffect(() => {
    if (done === null || done >= 100) return undefined;
    const timer = setTimeout(() => setDone(done + 4), 90);
    return () => clearTimeout(timer);
  }, [done]);
  const size = Math.round((total / 10) * { 720: 0.7, 1080: 1.4, 2160: 5.2 }[detail]);
  const pick = (set) => (value) => { set(value); setDone(null); };
  return (
    <><h2 className="text-2xl font-bold tracking-[-0.04em]">Get your video</h2>
      <div role="group" aria-label="Shape" className="mt-5 grid grid-cols-3 gap-2">{Object.entries(SHAPES).map(([id, [name, text, ratio]]) => <button key={id} type="button" aria-pressed={form === id} onClick={() => pick(setForm)(id)} className={`grid h-32 place-items-center content-center gap-2 rounded-[1.4rem] text-sm font-semibold transition-colors duration-300 [corner-shape:squircle] ${tap} ${form === id ? "bg-foreground text-background" : "bg-muted"}`}><span aria-hidden="true" style={{ aspectRatio: ratio, height: ratio > 1 ? 24 : 40 }} className="rounded-md border-2 border-current" />{name}<span className="text-xs font-normal">{text}</span></button>)}</div>
      <Chips label="Detail" items={[["720", "720p"], ["1080", "1080p"], ["2160", "4K"]]} value={detail} onChange={pick(setDetail)} className="mx-0! mt-4 px-0!" />
      <dl className="mt-5 grid gap-2">{[["Length", clock(total)], ["About", `${size} MB`]].map(([name, value]) => <div key={name} className="flex justify-between border-b border-border pb-2"><dt className="text-secondary">{name}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>)}</dl>
      <Button size="lg" fullWidth className="mt-5 rounded-full!" disabled={done !== null && done < 100} onClick={() => setDone(0)}>{done >= 100 ? "Make it again" : "Make the video"}</Button>
      {done !== null && <div role="status" className="mt-4"><div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-muted"><motion.div animate={{ scaleX: done / 100 }} transition={{ duration: 0.1, ease: "linear" }} className="h-full origin-left rounded-full bg-primary" /></div><p className="mt-2 flex items-center gap-2 font-semibold">{done >= 100 ? <><Check size={18} aria-hidden="true" />Ready. This sample does not save a file.</> : "Making your video"}</p></div>}</>
  );
}

const PANELS = { clips: Clips, captions: CaptionList, export: Export };
