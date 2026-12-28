"use client";

import { useEffect, useRef, useState } from "react";
import { Karla } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button } from "@neuctra/ui";
import { ArrowRight, CircleDot, Eraser, LayoutGrid, MousePointer2, Pause, Pen, Play, StickyNote, Trash2, Trophy } from "lucide-react";
import { Theme } from "./compactKit";
import { EASE, Face, NavButtons, Rise } from "./dashboardKit";
import { photo, soft, tap } from "./phoneKit";

const font = Karla({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-bold leading-[1.02] tracking-[-0.055em] md:text-5xl";
const TABS = [["board", "Board", StickyNote], ["ranked", "Votes", Trophy], ["areas", "Areas", LayoutGrid]];
const TOOLS = [["move", "Move", MousePointer2], ["note", "Add note", StickyNote], ["pen", "Draw", Pen], ["vote", "Vote", CircleDot], ["erase", "Erase", Eraser]];
const PAPER = [["Lemon", "#ffe27a"], ["Mint", "#a9e5cf"], ["Peach", "#ffc3a1"], ["Sky", "#b4dcf5"]];
const TEAM = ["person-6", "calm-tom", "calm-omar", "person-1"];
const [W, H, SIZE] = [1380, 780, 176];
const AREAS = { look: ["Look back", ["What went well", "What was hard", "What we try next"]], week: ["Plan the week", ["Must happen", "Should happen", "If there is time"]], idea: ["Sort ideas", ["Easy", "Needs work", "One day"]] };
const START = [
  { id: 1, x: 60, y: 110, tint: 1, text: "The new oven paid for itself in five weeks", votes: 3 }, { id: 2, x: 255, y: 200, tint: 0, text: "Nobody worked a double shift", votes: 4 }, { id: 3, x: 80, y: 335, tint: 0, text: "Regulars brought their friends", votes: 1 },
  { id: 4, x: 520, y: 120, tint: 2, text: "Friday queue went out the door", votes: 5 }, { id: 5, x: 710, y: 240, tint: 2, text: "We ran out of boxes twice", votes: 2 }, { id: 6, x: 540, y: 370, tint: 0, text: "Phone rings while we serve", votes: 3 },
  { id: 7, x: 985, y: 130, tint: 3, text: "Order ahead, pick up at the side window", votes: 4 }, { id: 8, x: 1170, y: 290, tint: 1, text: "Order boxes every Monday", votes: 2 },
];
const LINES = [[[1010, 545], [1060, 575], [1120, 580], [1180, 560], [1215, 520], [1200, 546], [1215, 520], [1190, 522]]];
const path = (points) => points.map(([x, y], index) => `${index ? "L" : "M"}${x} ${y}`).join("");
const inside = (value, most) => Math.min(most, Math.max(0, value));

export default function TeamBoard() {
  const [tab, setTab] = useState("board");
  const [notes, setNotes] = useState(START);
  const [lines, setLines] = useState(LINES);
  const [mine, setMine] = useState([]);
  const [area, setArea] = useState("look");
  const app = { notes, setNotes, lines, setLines, mine, setMine, area, setArea, go: setTab };
  const Page = PAGES[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#11614f", "#11614f", "#f1f3f1", "#12211c", "#4c5c56", "#e4e9e6", "#ffffff", "#cfd8d3"]} dark={["#1a7a64", "#a9e5cf", "#0d1613", "#edf5f2", "#a9bbb4", "#1d2a26", "#15201c", "#33443e"]} />
      <div className="flex h-dvh min-h-[34rem] flex-col bg-background text-foreground">
        <header className="flex items-center justify-between gap-3 px-4 py-3 md:px-6"><h1 className="text-xl font-bold tracking-[-0.04em] max-sm:sr-only">Chalkwall</h1><NavButtons label="Main" name="wall" items={TABS} value={tab} onChange={setTab} className="flex gap-1 md:gap-2" itemClass="gap-2 rounded-full border-2 border-transparent px-3 font-bold md:px-5 max-md:[&>svg]:hidden" onClass="text-white" offClass="text-secondary" markClass="-inset-0.5! rounded-full bg-primary" iconSize={18} /><Timer /></header>
        <main className="min-h-0 flex-1"><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="h-full"><Page {...app} /></motion.div></main>
      </div>
    </div></MotionConfig>
  );
}

function Timer() {
  const [left, setLeft] = useState(300);
  const [on, setOn] = useState(false);
  const running = on && left > 0;
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setLeft((now) => now - 1), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return <div className="flex items-center gap-4"><span className="hidden -space-x-2 lg:flex">{TEAM.map((face) => <Face key={face} src={photo(face)} size="sm" />)}</span><button type="button" aria-label={running ? "Pause the timer" : left ? "Start the timer" : "Reset the timer"} onClick={() => { if (!left) { setLeft(300); setOn(false); } else setOn(!running); }} className={`flex min-h-11 items-center gap-2 rounded-full px-4 font-bold tabular-nums transition-colors duration-300 ${tap} ${running ? "bg-[#ffe27a] text-[#12211c]" : "bg-muted"}`}>{running ? <Pause size={16} aria-hidden="true" className="fill-current" /> : <Play size={16} aria-hidden="true" className="fill-current" />}<span role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span></button></div>;
}

function Board({ notes, setNotes, lines, setLines, mine, setMine, area }) {
  const [tool, setTool] = useState("move");
  const [writing, setWriting] = useState(null);
  const board = useRef(null);
  const grab = useRef(null);
  const drawing = useRef(false);
  const spot = (event) => { const box = board.current.getBoundingClientRect(); return [Math.round(event.clientX - box.left), Math.round(event.clientY - box.top)]; };
  const edit = (id, change) => setNotes(notes.map((note) => (note.id === id ? { ...note, ...change } : note)));
  const put = (id, x, y) => edit(id, { x: inside(x, W - SIZE), y: inside(y, H - SIZE) });
  const add = (x, y) => { const id = Math.max(0, ...notes.map((note) => note.id)) + 1; setNotes([...notes, { id, x: inside(x - SIZE / 2, W - SIZE), y: inside(y - SIZE / 2, H - SIZE), tint: id % 4, text: "", votes: 0 }]); setWriting(id); setTool("move"); };
  const remove = (id) => { setNotes(notes.filter((note) => note.id !== id)); setMine(mine.filter((note) => note !== id)); setWriting(null); };
  const vote = (note) => { const on = mine.includes(note.id); if (!on && mine.length === 3) return; setMine(on ? mine.filter((id) => id !== note.id) : [...mine, note.id]); edit(note.id, { votes: note.votes + (on ? -1 : 1) }); };
  const press = (note) => { if (tool === "vote") vote(note); else if (tool === "erase") remove(note.id); else if (!grab.current?.moved) setWriting(note.id); grab.current = null; };
  const keys = (event, note) => { const [x, y] = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[event.key] ?? []; if (x === undefined) return; event.preventDefault(); put(note.id, note.x + x, note.y + y); };
  const pick = (id) => { setTool(id); setWriting(null); };
  // With the keyboard there is no spot to point at, so a new note lands in the part of the board you see.
  const toolKey = (id, event) => { if (id === "note" && event.detail === 0) { const view = board.current.parentElement; add(view.scrollLeft + view.clientWidth / 2, view.scrollTop + view.clientHeight / 2); } else pick(id); };
  const hint = { move: "Drag a note, or press it to write", note: "Press the board where the note should go", pen: "Draw on the board", vote: mine.length === 3 ? "All three votes used. Press one to take it back" : `${3 - mine.length} ${mine.length === 2 ? "vote" : "votes"} left`, erase: "Press a note or a line to remove it" }[tool];
  return (
    <div className="relative h-full">
      <div tabIndex={0} role="region" aria-label="Board" className="h-full overflow-auto overscroll-contain -outline-offset-2">
        <div ref={board} style={{ width: W, height: H }} className={`relative mx-auto ${tool === "note" ? "cursor-copy" : tool === "pen" ? "cursor-crosshair touch-none" : ""}`}
          onClick={(event) => tool === "note" && add(...spot(event))}
          onPointerDown={(event) => { if (tool !== "pen") return; event.currentTarget.setPointerCapture(event.pointerId); drawing.current = true; setLines([...lines, [spot(event)]]); }}
          onPointerMove={(event) => { if (drawing.current) { const point = spot(event); setLines((all) => [...all.slice(0, -1), [...all.at(-1), point]]); } }}
          onPointerUp={() => { drawing.current = false; }} onPointerCancel={() => { drawing.current = false; }}>
          <div className="absolute inset-0 grid grid-cols-3 gap-3 p-3">{AREAS[area][1].map((name) => <section key={name} aria-label={name} className="rounded-[2.25rem] bg-card p-6 [corner-shape:squircle]"><motion.h2 key={name} initial={area === "look" ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="text-3xl font-bold tracking-[-0.045em]">{name}</motion.h2></section>)}</div>
          <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className={`absolute inset-0 size-full fill-none ${tool === "erase" ? "" : "pointer-events-none"}`}>{lines.map((points, index) => <g key={index} onClick={() => tool === "erase" && setLines(lines.filter((_, other) => other !== index))} className="cursor-pointer"><path d={path(points)} strokeWidth="26" className="stroke-transparent [pointer-events:stroke]" /><path d={path(points)} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-(--lift)" /></g>)}</svg>
          <AnimatePresence initial={false}>{notes.map((note) => <motion.div key={note.id} initial={{ opacity: 0, scale: 0.7, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ type: "spring", stiffness: 420, damping: 26 }} style={{ left: note.x, top: note.y, width: SIZE, height: SIZE, background: PAPER[note.tint][1] }} onClick={(event) => event.stopPropagation()} className={`absolute rounded-[1.5rem] text-[#12211c] transition-[background-color] duration-300 [corner-shape:squircle] ${writing === note.id ? "z-20" : tool === "pen" ? "pointer-events-none" : ""}`}>
            {writing === note.id ? <Writer note={note} edit={edit} remove={remove} close={() => setWriting(null)} /> : <button type="button" aria-label={`${note.text || "Empty note"}, ${note.votes} votes`} aria-describedby="board-help" onKeyDown={(event) => keys(event, note)} onClick={() => press(note)}
              onPointerDown={(event) => { if (tool !== "move") return; event.currentTarget.setPointerCapture(event.pointerId); grab.current = { x: event.clientX - note.x, y: event.clientY - note.y, fromX: event.clientX, fromY: event.clientY }; }}
              onPointerMove={(event) => { const from = grab.current; if (!from || !event.buttons) return; if (!from.moved && Math.hypot(event.clientX - from.fromX, event.clientY - from.fromY) < 5) return; from.moved = true; put(note.id, event.clientX - from.x, event.clientY - from.y); }}
              className={`flex size-full select-none flex-col justify-between rounded-[1.5rem] p-4 text-left text-lg font-medium leading-[1.12] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground ${tool === "move" ? "cursor-grab touch-none active:cursor-grabbing" : "cursor-pointer"}`}>{note.text || "Empty"}<Dots count={note.votes} mine={mine.includes(note.id)} /></button>}</motion.div>)}</AnimatePresence>
        </div>
      </div>
      <p id="board-help" className="sr-only">Press to write. Move with the arrow keys.</p>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 grid justify-items-center gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-5"><p role="status" className="rounded-full bg-foreground px-4 py-1.5 text-sm font-bold text-background">{hint}</p>
        <div role="toolbar" aria-label="Tools" className="pointer-events-auto flex gap-1 rounded-[1.75rem] border border-border bg-card p-1.5 [corner-shape:squircle]">{TOOLS.map(([id, name, Icon]) => <button key={id} type="button" aria-label={name} title={name} aria-pressed={tool === id} onClick={(event) => toolKey(id, event)} className={`relative isolate grid size-13 place-items-center md:size-14 ${tap} ${tool === id ? "text-white" : ""}`}>{tool === id && <motion.span layoutId="tool" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-0 -z-10 rounded-[1.4rem] bg-primary [corner-shape:squircle]" />}<Icon size={23} aria-hidden="true" /></button>)}{lines.length > 0 && <button type="button" onClick={() => setLines([])} className={`rounded-[1.4rem] px-4 text-sm font-bold max-md:hidden ${tap}`}>Clear drawing</button>}</div></div>
    </div>
  );
}

const Dots = ({ count, mine }) => <span aria-hidden="true" className="flex min-h-4 flex-wrap gap-1">{Array.from({ length: count }, (_, index) => <motion.span key={index} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }} className={`size-3.5 rounded-full ${mine && index === count - 1 ? "bg-[#11614f]" : "bg-[#12211c]/30"}`} />)}</span>;

function Writer({ note, edit, remove, close }) {
  return (
    <div onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && close()} onKeyDown={(event) => event.key === "Escape" && close()} className="size-full">
      <textarea autoFocus aria-label="Note" maxLength={70} value={note.text} onFocus={(event) => event.target.select()} onChange={(event) => edit(note.id, { text: event.target.value })} placeholder="Write here" className="size-full resize-none rounded-[1.5rem] border-3 border-[#12211c] bg-transparent p-3 text-lg font-medium leading-[1.12] outline-none placeholder:text-[#12211c]/80" />
      <div className={`absolute left-0 flex gap-1 rounded-full bg-[#12211c] p-1 ${note.y < 70 ? "top-full mt-2" : "bottom-full mb-2"}`}>{PAPER.map(([name, colour], index) => <button key={name} type="button" aria-label={name} aria-pressed={note.tint === index} onClick={() => edit(note.id, { tint: index })} className={`grid size-8 place-items-center rounded-full focus-visible:outline-white! ${tap}`}><span style={{ background: colour }} className={`rounded-full transition-[width,height] duration-200 ${note.tint === index ? "size-7" : "size-5"}`} /></button>)}<button type="button" aria-label="Remove note" onClick={() => remove(note.id)} className={`grid size-8 place-items-center rounded-full text-white focus-visible:outline-white! ${tap}`}><Trash2 size={16} aria-hidden="true" /></button></div>
    </div>
  );
}

function Ranked({ notes, go }) {
  const list = notes.filter(({ text, votes }) => text && votes).sort((a, b) => b.votes - a.votes);
  const top = list[0];
  return (
    <div tabIndex={0} role="region" aria-label="Votes" className="h-full overflow-y-auto px-5 pb-14 pt-6 -outline-offset-2 md:px-8"><div className="mx-auto grid max-w-7xl items-start gap-6 lg:grid-cols-2">
      {top ? <><Rise style={{ background: PAPER[top.tint][1] }} className={`flex min-h-80 flex-col justify-between p-8 text-[#12211c] lg:sticky lg:top-0 lg:min-h-[32rem] lg:p-12 ${soft}`}><p className="text-xl font-bold">{top.votes} votes</p><h2 className="text-balance text-4xl font-bold leading-[0.98] tracking-[-0.055em] md:text-6xl">{top.text}</h2></Rise>
        <ol start={2} className="grid gap-3">{list.slice(1).map((note, index) => <li key={note.id}><Rise order={index + 1} className="flex min-h-20 items-center gap-4 rounded-[1.75rem] bg-card p-4 [corner-shape:squircle]"><span style={{ background: PAPER[note.tint][1] }} className="grid size-14 shrink-0 place-items-center rounded-[1.1rem] text-2xl font-bold text-[#12211c]">{note.votes}</span><p className="text-lg font-bold leading-tight tracking-tight">{note.text}</p></Rise></li>)}</ol></> : <div className="lg:col-span-2"><h2 className={title}>No votes yet</h2><Button size="lg" className="mt-6 rounded-full!" onClick={() => go("board")}>Go to the board</Button></div>}
    </div></div>
  );
}

function Areas({ area, setArea, go }) {
  return (
    <div className="h-full overflow-y-auto px-5 pb-14 pt-6 md:px-8"><div className="mx-auto max-w-7xl"><h2 className={title}>Change the areas. Your notes stay where they are.</h2>
      <ul className="mt-8 grid gap-5 md:grid-cols-3">{Object.entries(AREAS).map(([id, [name, columns]], order) => { const on = id === area; return <li key={id}><Rise order={order}><button type="button" aria-pressed={on} onClick={() => setArea(id)} className={`block w-full border-3 bg-card p-4 text-left transition-colors duration-300 ${soft} ${tap} ${on ? "border-(--lift)" : "border-transparent"}`}><span className="grid h-52 grid-cols-3 lg:h-88 gap-2">{columns.map((column, index) => <span key={column} className="flex flex-col gap-2 rounded-[1.25rem] bg-muted p-3 text-sm font-bold leading-tight">{column}{Array.from({ length: 3 - index }, (_, note) => <span key={note} aria-hidden="true" style={{ background: PAPER[(note + index) % 4][1] }} className="h-8 rounded-lg lg:h-16 lg:rounded-xl" />)}</span>)}</span><b className="mt-4 block px-2 text-2xl font-bold tracking-[-0.04em]">{name}</b></button></Rise></li>; })}</ul>
      <Button size="lg" className="mt-7 rounded-full!" iconAfter={<ArrowRight size={18} aria-hidden="true" />} onClick={() => go("board")}>Open the board</Button></div></div>
  );
}

const PAGES = { board: Board, ranked: Ranked, areas: Areas };
