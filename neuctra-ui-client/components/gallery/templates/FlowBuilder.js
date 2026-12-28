"use client";

import { useEffect, useRef, useState } from "react";
import { Mona_Sans } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { Bell, Blocks, Check, Clock3, CreditCard, FileText, GitFork, History, Mail, MessageSquare, Minus, Play, Plus, Trash2, Workflow } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Flip, NavButtons, Rise } from "./dashboardKit";
import { Bars, soft, tap } from "./phoneKit";

const font = Mona_Sans({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.045em] md:text-4xl";
const ice = "bg-[#b5ecf7] text-[#06262e]";

const TABS = [["flow", "Flow", Workflow], ["runs", "Runs", History], ["apps", "Apps", Blocks]];
const KINDS = { paid: ["Order paid", CreditCard], fork: ["Check", GitFork], mail: ["Send email", Mail], chat: ["Post in chat", MessageSquare], wait: ["Wait", Clock3], file: ["Make a file", FileText], bell: ["Alert", Bell] };
// Steps live on a 1100 x 620 board. `after` is the step it follows and `when` the branch it sits on.
const START = [
  { id: 1, kind: "paid", text: "From the web shop", x: 30, y: 230 }, { id: 2, kind: "fork", text: "Is it over €100?", x: 310, y: 230, after: 1 },
  { id: 3, kind: "chat", text: "Tell the packing room", x: 590, y: 90, after: 2, when: "Yes" }, { id: 4, kind: "mail", text: "Send a thank you", x: 590, y: 370, after: 2, when: "No" },
  { id: 5, kind: "file", text: "Print the gift card", x: 850, y: 90, after: 3 },
];
const WIDE = 220;
const TALL = 104;
const RUNS = [["Order 2084", "€142", "Just now", true, 4], ["Order 2083", "€38", "6 min ago", true, 3], ["Order 2082", "€260", "19 min ago", false, 2], ["Order 2081", "€54", "42 min ago", true, 3], ["Order 2080", "€118", "1 hour ago", true, 4]];
const WEEK = [["Mon", 184], ["Tue", 201], ["Wed", 176], ["Thu", 243], ["Fri", 298], ["Sat", 322], ["Sun", 156]];
const APPS = [["Web shop", "Orders and customers", CreditCard, true], ["Email", "Sends from hello@corneroven.example", Mail, true], ["Team chat", "Posts in #packing", MessageSquare, true], ["Files", "Saves to Gift cards", FileText, true], ["Phone alerts", "For Mina and Tom", Bell, false], ["Calendar", "Not used yet", Clock3, false]];

export default function FlowBuilder() {
  const [tab, setTab] = useState("flow");
  const [steps, setSteps] = useState(START);
  const [live, setLive] = useState(true);
  const Page = PAGES[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#0b5f73", "#0b5f73", "#ffffff", "#06262e", "#466068", "#edf6f8", "#ffffff", "#d0e3e8"]} dark={["#16798f", "#b5ecf7", "#081418", "#eaf6f9", "#a2b9c0", "#152830", "#0f1e24", "#294049"]} />
      <div className="relative flex h-dvh min-h-[36rem] flex-col bg-background text-foreground">
        <header className="pointer-events-none z-20 flex flex-wrap items-center justify-between gap-2 p-3 md:absolute md:inset-x-0 md:top-0 md:p-5">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-border bg-card py-1.5 pl-5 pr-2"><h1 className="font-semibold tracking-tight">Relaybox</h1><span className="hidden text-secondary sm:block">Big orders</span><span className="flex items-center gap-2 text-sm font-semibold">{live ? "On" : "Off"}<Flip label="Flow is on" on={live} onChange={setLive} /></span></div>
          <NavButtons label="Main" name="dock" items={TABS} value={tab} onChange={setTab} className="pointer-events-auto flex gap-1 rounded-full border border-border bg-card p-1.5" itemClass="min-w-11 justify-center gap-2 rounded-full px-3 text-sm font-semibold md:px-5 max-sm:[&>span:not([aria-hidden])]:sr-only" onClass="text-[#06262e]" offClass="text-secondary" markClass="rounded-full bg-[#b5ecf7]" iconSize={18} />
        </header>
        <main className="min-h-0 flex-1"><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="h-full"><Page steps={steps} setSteps={setSteps} live={live} /></motion.div></main>
      </div>
    </div></MotionConfig>
  );
}

const wire = (from, to) => { const [x1, y1, x2, y2] = [from.x + WIDE, from.y + TALL / 2, to.x, to.y + TALL / 2]; const bend = Math.max(40, Math.abs(x2 - x1) / 2); return `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`; };
/** Steps in the order they run. */
const inOrder = (steps, after) => steps.filter((step) => step.after === after).flatMap((step) => [step, ...inOrder(steps, step.id)]);

function Card({ step, on, lit }) {
  const [name, Icon] = KINDS[step.kind];
  return <span className={`flex h-26 w-full items-center gap-3 border-2 p-4 text-left transition-colors duration-300 ${soft} ${lit ? "border-[#0b5f73] bg-[#b5ecf7] text-[#06262e]" : on ? "border-foreground bg-card" : "border-border bg-card"}`}><span aria-hidden="true" className={`grid size-12 shrink-0 place-items-center rounded-[1rem] ${lit ? "bg-[#0b5f73] text-white" : ice}`}>{lit ? <Check size={21} /> : <Icon size={21} />}</span><span className="min-w-0"><b className="block font-semibold leading-tight">{name}</b><span className="block text-sm leading-snug">{step.text}</span></span></span>;
}

function Flow({ steps, setSteps }) {
  const [at, setAt] = useState(2);
  const [zoom, setZoom] = useState(1);
  const [test, setTest] = useState(null);
  const [adding, setAdding] = useState(false);
  const grab = useRef(null);
  const step = steps.find(({ id }) => id === at);
  // The sample order is €142, so a test takes the first branch of every check.
  const route = [];
  for (let next = steps.find(({ after }) => !after); next; next = steps.find(({ after }) => after === route.at(-1).id)) route.push(next);

  useEffect(() => {
    if (test === null || test > route.length) return undefined;
    const timer = setTimeout(() => setTest(test + 1), 650);
    return () => clearTimeout(timer);
  }, [test, route.length]);

  const done = test !== null && test > route.length;
  const lit = (id) => test !== null && route.slice(0, test).some((item) => item.id === id);
  const edit = (id, change) => setSteps(steps.map((item) => (item.id === id ? { ...item, ...change } : item)));
  const place = (id, x, y) => edit(id, { x: Math.min(1100 - WIDE, Math.max(0, x)), y: Math.min(620 - TALL, Math.max(0, y)) });
  const add = (kind) => {
    const id = Math.max(...steps.map((item) => item.id)) + 1;
    // Everything that followed this step now follows the new one, unless this step splits the flow.
    const fork = step.kind === "fork";
    const x = Math.min(1100 - WIDE, step.x + 260);
    let y = step.y;
    while (steps.some((item) => Math.abs(item.x - x) < WIDE && Math.abs(item.y - y) < TALL + 16) && y < 620 - TALL) y += 20;
    setSteps([...steps.map((item) => (!fork && item.after === at ? { ...item, after: id } : item)), { id, kind, text: "Set it up here", x, y: Math.min(y, 620 - TALL), after: at, when: fork ? "Also" : undefined }]);
    setAt(id); setAdding(false); setTest(null);
  };
  const remove = () => { setSteps(steps.filter((item) => item.id !== at).map((item) => (item.after === at ? { ...item, after: step.after, when: step.when } : item))); setAt(step.after); setTest(null); };
  const keys = (event, item) => { const [x, y] = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[event.key] ?? []; if (x === undefined) return; event.preventDefault(); place(item.id, item.x + x, item.y + y); };

  return (
    <div className="flex h-full flex-col md:relative md:block">
      <div tabIndex={0} role="region" aria-label="Flow board" className="hidden h-full overflow-auto bg-muted bg-[radial-gradient(var(--border)_1.5px,transparent_1.5px)] [background-size:22px_22px] md:block">
        <div style={{ width: 1100 * zoom + 400, height: 620 * zoom + 180 }} className="relative">
          <div style={{ scale: zoom }} className="absolute left-6 top-24 h-[620px] w-[1100px] origin-top-left transition-[scale] duration-300 motion-reduce:transition-none">
            <svg aria-hidden="true" viewBox="0 0 1100 620" className="absolute inset-0 size-full overflow-visible fill-none">{steps.filter((item) => item.after).map((item) => { const path = wire(steps.find(({ id }) => id === item.after), item); return <g key={item.id}><path d={path} strokeWidth="3" className="stroke-secondary/50" />{lit(item.id) && <motion.path d={path} strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease: EASE }} className="stroke-(--lift)" />}</g>; })}</svg>
            {steps.filter((item) => item.when).map((item) => <span key={item.id} style={{ left: item.x - 54, top: item.y + TALL / 2 - 14 }} className="absolute rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">{item.when}</span>)}
            {steps.map((item) => <motion.button key={item.id} type="button" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: EASE }} aria-pressed={at === item.id} aria-describedby="flow-help" style={{ left: item.x, top: item.y, width: WIDE }} onClick={() => setAt(item.id)} onKeyDown={(event) => keys(event, item)}
              onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); grab.current = { id: item.id, x: event.clientX / zoom - item.x, y: event.clientY / zoom - item.y }; setAt(item.id); }}
              onPointerMove={(event) => grab.current?.id === item.id && place(item.id, event.clientX / zoom - grab.current.x, event.clientY / zoom - grab.current.y)}
              onPointerUp={() => { grab.current = null; }} onPointerCancel={() => { grab.current = null; }}
              className="absolute cursor-grab touch-none select-none rounded-[2rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground active:z-10 active:cursor-grabbing"><Card step={item} on={at === item.id} lit={lit(item.id)} /></motion.button>)}
          </div>
        </div>
        <p id="flow-help" className="sr-only">Drag a step, or move it with the arrow keys.</p>
      </div>

      <ol aria-label="Steps" className="min-h-0 flex-1 overflow-y-auto bg-muted px-4 py-4 md:hidden">{inOrder(steps).map((item, index) => <li key={item.id}>{index > 0 && <span className="flex h-9 items-center gap-3 pl-9"><span aria-hidden="true" className="h-full w-0.5 bg-secondary/50" />{item.when && <span className="rounded-full bg-foreground px-3 py-0.5 text-xs font-semibold text-background">{item.when}</span>}</span>}<button type="button" aria-pressed={at === item.id} onClick={() => setAt(item.id)} className={`block w-full rounded-[2rem] ${tap}`}><Card step={item} on={at === item.id} lit={lit(item.id)} /></button></li>)}</ol>

      <aside aria-label="Step settings" className="z-10 border-t border-border bg-card px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 md:absolute md:bottom-5 md:right-5 md:w-80 md:rounded-[2rem] md:border md:p-6 md:[corner-shape:squircle]">
        <motion.div key={at} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: EASE }}>
          <div className="flex items-center justify-between"><h2 className="text-xl font-semibold tracking-tight">{KINDS[step.kind][0]}</h2><button type="button" aria-label="Remove step" disabled={!step.after || step.kind === "fork"} onClick={remove} className={`grid size-11 place-items-center rounded-full disabled:opacity-30 ${tap}`}><Trash2 size={18} aria-hidden="true" /></button></div>
          <Input label="What it does" value={step.text} maxLength={32} onChange={(event) => edit(at, { text: event.target.value })} wrapperClassName="mt-2" />
        </motion.div>
        <AnimatePresence initial={false}>{adding && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden"><div role="group" aria-label="New step" className="grid grid-cols-5 gap-2 pt-4">{["mail", "chat", "wait", "file", "bell"].map((kind) => { const [name, Icon] = KINDS[kind]; return <button key={kind} type="button" aria-label={name} title={name} onClick={() => add(kind)} className={`grid aspect-square place-items-center rounded-[1rem] ${ice} ${tap}`}><Icon size={20} aria-hidden="true" /></button>; })}</div></motion.div>}</AnimatePresence>
        <div className="mt-4 grid grid-cols-2 gap-2"><Button variant="outline" size="lg" className="rounded-full!" aria-expanded={adding} onClick={() => setAdding(!adding)}>{adding ? "Close" : "Add step"}</Button><Button size="lg" className="rounded-full!" iconBefore={<Play size={16} aria-hidden="true" />} disabled={test !== null && !done} onClick={() => setTest(1)}>Test it</Button></div>
        <p role="status" className="mt-3 min-h-5 text-sm text-secondary">{test === null ? "Try it with a sample order of €142." : done ? `Worked. ${route.length} steps in 1.4 seconds.` : `Step ${Math.min(test, route.length)} of ${route.length}`}</p>
      </aside>
      <div role="group" aria-label="Zoom" className="absolute bottom-5 left-5 hidden items-center rounded-full border border-border bg-card p-1 md:flex"><button type="button" aria-label="Zoom out" disabled={zoom <= 0.6} onClick={() => setZoom(zoom - 0.2)} className={`grid size-11 place-items-center rounded-full disabled:opacity-40 ${tap}`}><Minus size={18} aria-hidden="true" /></button><span aria-live="polite" className="w-12 text-center text-sm font-semibold tabular-nums">{Math.round(zoom * 100)}%</span><button type="button" aria-label="Zoom in" disabled={zoom >= 1.4} onClick={() => setZoom(zoom + 0.2)} className={`grid size-11 place-items-center rounded-full disabled:opacity-40 ${tap}`}><Plus size={18} aria-hidden="true" /></button></div>
    </div>
  );
}

function Runs({ live }) {
  const [day, setDay] = useState(5);
  const [again, setAgain] = useState([]);
  return (
    <div className="mx-auto h-full max-w-5xl overflow-y-auto px-5 pb-16 pt-6 md:px-8 md:pt-28">
      <h2 className={title}>{!live ? "The flow is off" : again.length ? "Running, and nothing is stuck" : "One run needs a second try"}</h2>
      <div className="mt-7 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Rise className={`p-6 ${ice} ${soft}`}><p><b className="block text-6xl font-semibold tracking-[-0.06em]"><Count value={WEEK[day][1]} /></b>runs on {WEEK[day][0]}</p><div className="mt-6"><Bars label="Runs per day" data={WEEK} value={day} onChange={setDay} format={(value) => `${value} runs`} className="h-52 md:h-[23rem]" onClass="bg-[#0b5f73]" offClass="bg-white/75" /></div></Rise>
        <ul className="grid content-start gap-2">{RUNS.map(([name, sum, when, worked, count], order) => { const fine = worked || again.includes(name); return <li key={name}><Rise order={order} className="flex min-h-18 items-center gap-4 md:min-h-[6.1rem] rounded-[1.5rem] bg-muted px-4 py-3 [corner-shape:squircle]"><span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-500 ${fine ? "bg-primary text-primary-foreground" : "bg-[#b3261e] text-white"}`}>{fine ? <Check size={18} /> : "!"}</span><span className="min-w-0 flex-1"><b className="block font-semibold">{name}, {sum}</b><span className="text-sm text-secondary">{fine ? `${worked ? count : 4} steps, ${when.toLowerCase()}` : "Chat did not answer"}</span></span>{!worked && <Button variant="outline" className="rounded-full!" disabled={fine} onClick={() => setAgain([...again, name])}>{fine ? "Fixed" : "Run again"}</Button>}</Rise></li>; })}</ul>
      </div>
    </div>
  );
}

function Apps() {
  const [on, setOn] = useState(APPS.filter((app) => app[3]).map(([name]) => name));
  return (
    <div className="mx-auto h-full max-w-5xl overflow-y-auto px-5 pb-16 pt-6 md:px-8 md:pt-28">
      <h2 aria-live="polite" className={title}>{on.length} apps connected</h2>
      <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{APPS.map(([name, text, Icon], order) => { const yes = on.includes(name); return <li key={name}><Rise order={order} className={`flex h-48 flex-col justify-between p-6 md:h-68 transition-colors duration-500 ${soft} ${yes ? ice : "bg-muted"}`}><div className="flex items-start justify-between"><Icon size={30} aria-hidden="true" /><Flip label={`${name} connected`} on={yes} onChange={(next) => setOn(next ? [...on, name] : on.filter((item) => item !== name))} track="bg-[#0b5f73]" /></div><div><h3 className="text-lg font-semibold tracking-tight">{name}</h3><p className="text-sm">{yes || text === "Not used yet" ? text : "Not connected"}</p></div></Rise></li>; })}</ul>
    </div>
  );
}

const PAGES = { flow: Flow, runs: Runs, apps: Apps };
