"use client";

import { useState } from "react";
import { Rubik } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { ArrowDown, ArrowUp, ArrowRight, Check, Copy, ListChecks, Palette, PencilRuler, Plus, Share2, Star, Trash2 } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Flip, NavButtons, Rise } from "./dashboardKit";
import { Chips, photo, soft, tap } from "./phoneKit";

const font = Rubik({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.035em] md:text-4xl";
const pink = "bg-[#ffc2dc] text-[#300a1d]";

const TABS = [["build", "Questions", PencilRuler], ["look", "Look", Palette], ["share", "Share", Share2], ["answers", "Answers", ListChecks]];
const KINDS = { choice: "Pick one", stars: "Stars", text: "Own words" };
const START = [
  { id: 1, kind: "choice", ask: "What brought you in today?", options: ["Lunch", "Coffee", "A birthday", "Just passing"], got: { Lunch: 84, Coffee: 61, "A birthday": 12, "Just passing": 27 } },
  { id: 2, kind: "stars", ask: "How was the food?", options: ["1", "2", "3", "4", "5"], got: { 1: 2, 2: 5, 3: 19, 4: 71, 5: 87 } },
  { id: 3, kind: "text", ask: "What should we cook next?", options: [], got: ["More soups in winter, please", "That lemon cake again", "Something with aubergine"] },
];
// Every pair is readable in light and dark: [name, background, text, button, button text].
const LOOKS = [["Berry", "#ffc2dc", "#300a1d", "#a3195b", "#ffffff"], ["Night", "#1d1830", "#ffffff", "#ffd166", "#1d1830"], ["Sage", "#dbe8d4", "#1c2b17", "#2f5a24", "#ffffff"], ["Paper", "#f7f3ea", "#2a2418", "#2a2418", "#ffffff"]];
const CORNERS = [["0.375rem", "Sharp"], ["1.25rem", "Round"], ["2rem", "Full"]];
const LINK = "https://askwell.example/corner-oven";

export default function FormBuilder() {
  const [tab, setTab] = useState("build");
  const [asks, setAsks] = useState(START);
  const [look, setLook] = useState({ colour: 0, corner: "1.25rem", picture: true });
  const [share, setShare] = useState({ open: true, once: false, mail: true });
  const [sent, setSent] = useState(184);
  const submit = (given) => {
    setSent(sent + 1);
    setAsks(asks.map((ask) => { const answer = given[ask.id]; if (!answer) return ask; return { ...ask, got: ask.kind === "text" ? [answer, ...ask.got] : { ...ask.got, [answer]: (ask.got[answer] ?? 0) + 1 } }; }));
  };
  const app = { asks, setAsks, look, setLook, share, setShare, sent };
  const Page = PAGES[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#a3195b", "#a3195b", "#ffffff", "#300a1d", "#6a4d5b", "#faf0f5", "#ffffff", "#efd8e3"]} dark={["#c22f76", "#ffc2dc", "#170a11", "#fbeef4", "#c9aebb", "#2c1a23", "#201219", "#442937"]} />
      <div className="flex h-dvh min-h-[36rem] flex-col bg-background text-foreground">
        <header className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-border px-4 py-3 md:px-6">
          <h1 className="text-xl font-semibold tracking-tight">Askwell</h1><p className="mr-auto text-secondary max-md:hidden">How was lunch?</p>
          <NavButtons label="Main" name="steps" items={TABS} value={tab} onChange={setTab} className="order-last flex w-full gap-1 md:order-none md:w-auto" itemClass="flex-1 justify-center gap-2 rounded-full px-2 text-sm font-medium md:px-5 max-md:[&>svg]:hidden" onClass="text-primary-foreground" offClass="text-secondary" markClass="rounded-full bg-primary" iconSize={17} />
          <p className="ml-auto text-sm md:ml-0"><b className="font-semibold"><Count value={sent} /></b> answers</p>
        </header>
        <main className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,1fr)_24rem] lg:grid-cols-[minmax(0,1fr)_30rem]">
          <motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: EASE }} tabIndex={tab === "answers" ? 0 : undefined} className="min-h-0 overflow-y-auto px-4 pb-16 -outline-offset-2 pt-7 md:px-8 md:pt-9"><div className="mx-auto max-w-2xl"><Page {...app} /><div className="mt-10 md:hidden"><h2 className="mb-3 text-lg font-semibold">What people see</h2><Preview asks={asks} look={look} open={share.open} submit={submit} /></div></div></motion.div>
          <section aria-label="What people see" className="hidden min-h-0 overflow-y-auto border-l border-border bg-muted p-6 md:grid md:place-items-center"><Preview asks={asks} look={look} open={share.open} submit={submit} /></section>
        </main>
      </div>
    </div></MotionConfig>
  );
}

/** The real form. What you send here lands under Answers. */
function Preview({ asks, look, open, submit }) {
  const [at, setAt] = useState(0);
  const [given, setGiven] = useState({});
  const [, back, ink, button, onButton] = LOOKS[look.colour];
  const place = Math.min(at, asks.length);
  const ask = asks[place];
  const answer = ask && given[ask.id];
  const next = () => { if (place === asks.length - 1) submit(given); setAt(place + 1); };
  const shape = { borderRadius: look.corner };
  return (
    <div style={{ backgroundColor: back, color: ink }} className="w-full max-w-sm overflow-hidden rounded-[2.5rem] transition-colors duration-500 [corner-shape:squircle]">
      <AnimatePresence initial={false}>{look.picture && <motion.div initial={{ height: 0 }} animate={{ height: 150 }} exit={{ height: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden"><img src={photo("salad")} alt="" className="h-[150px] w-full object-cover" /></motion.div>}</AnimatePresence>
      <div className="flex min-h-[24rem] flex-col p-6">
        <div aria-hidden="true" className="flex gap-1.5">{asks.map((item, index) => <span key={item.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-current/20"><motion.span initial={false} animate={{ scaleX: index < place ? 1 : 0 }} transition={{ duration: 0.4, ease: EASE }} className="block size-full origin-left bg-current" /></span>)}</div>
        <motion.div key={open ? (ask?.id ?? "end") : "closed"} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: EASE }} className="mt-6 flex flex-1 flex-col">
          {!open ? <p className="my-auto text-center text-2xl font-semibold">This form is closed. Thank you for looking.</p> : !ask ? <div className="my-auto text-center"><motion.span aria-hidden="true" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 15 }} style={{ backgroundColor: button, color: onButton }} className="mx-auto grid size-16 place-items-center rounded-full"><Check size={30} /></motion.span><p role="status" className="mt-5 text-2xl font-semibold tracking-tight">Thank you. See you soon.</p><button type="button" onClick={() => { setAt(0); setGiven({}); }} className="mt-4 min-h-11 cursor-pointer rounded-full px-4 font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-current">Fill it in again</button></div> : <>
            <p className="text-balance text-2xl font-semibold leading-tight tracking-tight">{ask.ask || "Your question"}</p>
            {ask.kind === "text" ? <textarea aria-label={ask.ask} rows={4} value={answer ?? ""} onChange={(event) => setGiven({ ...given, [ask.id]: event.target.value })} style={shape} className="mb-6 mt-5 w-full resize-none border-2 border-current/70 bg-transparent p-4 outline-offset-2 focus-visible:outline-2 focus-visible:outline-current" /> : (
              <div role="group" aria-label={ask.ask} className={`mb-6 mt-5 ${ask.kind === "stars" ? "flex justify-between" : "grid gap-2"}`}>{ask.options.map((option) => { const on = ask.kind === "stars" ? Number(answer) >= Number(option) : answer === option; return ask.kind === "stars" ? <button key={option} type="button" aria-label={`${option} ${option === "1" ? "star" : "stars"}`} aria-pressed={answer === option} onClick={() => setGiven({ ...given, [ask.id]: option })} className="grid size-13 cursor-pointer place-items-center rounded-full transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-current active:scale-90 motion-reduce:transform-none"><Star size={34} aria-hidden="true" className={on ? "fill-current" : ""} /></button> : <button key={option} type="button" aria-pressed={on} onClick={() => setGiven({ ...given, [ask.id]: option })} style={{ ...shape, ...(on ? { backgroundColor: button, color: onButton, borderColor: button } : {}) }} className="flex min-h-12 cursor-pointer items-center justify-between border-2 border-current/70 px-4 text-left font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">{option}{on && <Check size={18} aria-hidden="true" />}</button>; })}</div>
            )}
            <button type="button" disabled={!answer?.trim()} onClick={next} style={{ ...shape, backgroundColor: button, color: onButton }} className="mt-auto flex min-h-13 cursor-pointer items-center justify-center gap-2 font-semibold transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:cursor-not-allowed disabled:opacity-40">{place === asks.length - 1 ? "Send" : "Next"}<ArrowRight size={18} aria-hidden="true" /></button>
          </>}
        </motion.div>
      </div>
    </div>
  );
}

function Build({ asks, setAsks }) {
  const [at, setAt] = useState(1);
  const edit = (id, change) => setAsks(asks.map((ask) => (ask.id === id ? { ...ask, ...change } : ask)));
  const move = (from, to) => { const next = [...asks]; next.splice(to, 0, next.splice(from, 1)[0]); setAsks(next); };
  const kindOf = (kind) => ({ kind, options: { choice: ["Yes", "No"], stars: ["1", "2", "3", "4", "5"], text: [] }[kind], got: kind === "text" ? [] : {} });
  const add = () => { const id = Math.max(0, ...asks.map((ask) => ask.id)) + 1; setAsks([...asks, { id, ask: "Would you come back?", ...kindOf("choice") }]); setAt(id); };
  const small = `grid size-11 place-items-center rounded-full bg-white/70 disabled:opacity-40 ${tap}`;
  return (
    <>
      <h2 className={title}>{asks.length} {asks.length === 1 ? "question" : "questions"}, about {Math.max(1, Math.round(asks.length / 3))} minute</h2>
      <ol className="mt-6 grid gap-3">{asks.map((ask, index) => { const on = ask.id === at; return (
        <motion.li key={ask.id} layout="position" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className={`transition-colors duration-300 ${soft} ${on ? pink : "bg-muted"}`}>
          <button type="button" aria-expanded={on} onClick={() => setAt(on ? null : ask.id)} className={`flex w-full items-center gap-4 p-5 text-left ${soft} ${tap}`}><b className="grid size-10 shrink-0 place-items-center rounded-[0.875rem] bg-[#a3195b] font-semibold text-white">{index + 1}</b><span className="min-w-0 flex-1"><span className="block font-semibold leading-tight">{ask.ask || "Empty question"}</span><span className="text-sm">{KINDS[ask.kind]}</span></span></button>
          {on && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="px-5 pb-5 [--color-foreground:#300a1d] [--color-muted-foreground:#6a4d5b]">
            <Input label="Question" value={ask.ask} onChange={(event) => edit(ask.id, { ask: event.target.value })} size="lg" inputClassName="bg-white! text-[#300a1d]!" />
            <Chips label="Kind of answer" items={Object.entries(KINDS)} value={ask.kind} onChange={(kind) => kind !== ask.kind && edit(ask.id, kindOf(kind))} className="mx-0! mt-3 px-0!" onClass="text-white" offClass="bg-white/70 text-[#300a1d]" markClass="rounded-full bg-[#300a1d]" />
            {ask.kind === "choice" && <div className="mt-3 grid gap-2">{ask.options.map((option, place) => <div key={place} className="flex items-center gap-2"><Input label={`Choice ${place + 1}`} labelClassName="sr-only" value={option} onChange={(event) => edit(ask.id, { options: ask.options.map((item, spot) => (spot === place ? event.target.value : item)) })} wrapperClassName="flex-1" inputClassName="bg-white! text-[#300a1d]!" /><button type="button" aria-label={`Remove choice ${place + 1}`} disabled={ask.options.length < 3} onClick={() => edit(ask.id, { options: ask.options.filter((_, spot) => spot !== place) })} className={small}><Trash2 size={17} aria-hidden="true" /></button></div>)}{ask.options.length < 6 && <button type="button" onClick={() => edit(ask.id, { options: [...ask.options, `Choice ${ask.options.length + 1}`] })} className={`flex min-h-11 items-center gap-2 justify-self-start rounded-full px-3 font-medium ${tap}`}><Plus size={18} aria-hidden="true" />Add choice</button>}</div>}
            <div className="mt-4 flex justify-end gap-2"><button type="button" aria-label="Move up" disabled={!index} onClick={() => move(index, index - 1)} className={small}><ArrowUp size={18} aria-hidden="true" /></button><button type="button" aria-label="Move down" disabled={index === asks.length - 1} onClick={() => move(index, index + 1)} className={small}><ArrowDown size={18} aria-hidden="true" /></button><button type="button" aria-label="Remove question" disabled={asks.length === 1} onClick={() => setAsks(asks.filter((item) => item.id !== ask.id))} className={small}><Trash2 size={18} aria-hidden="true" /></button></div>
          </motion.div>}
        </motion.li>); })}</ol>
      <Button size="lg" className="mt-4 rounded-full!" iconBefore={<Plus size={18} aria-hidden="true" />} onClick={add}>Add question</Button>
    </>
  );
}

function Look({ look, setLook }) {
  const set = (change) => setLook({ ...look, ...change });
  return (
    <>
      <h2 className={title}>Make it yours</h2>
      <div role="group" aria-label="Colours" className="mt-6 grid grid-cols-2 gap-3">{LOOKS.map(([name, back, ink, button], index) => <Rise key={name} order={index}><button type="button" aria-pressed={look.colour === index} onClick={() => set({ colour: index })} style={{ backgroundColor: back, color: ink }} className={`flex h-36 w-full flex-col justify-between p-5 text-left ${soft} ${tap}`}><span className="flex w-full items-center justify-between"><span aria-hidden="true" style={{ backgroundColor: button }} className="h-8 w-16 rounded-full" />{look.colour === index && <Check size={24} aria-hidden="true" />}</span><b className="text-lg font-semibold">{name}</b></button></Rise>)}</div>
      <h3 className="mt-8 font-semibold">Corners</h3><Chips label="Corners" items={CORNERS} value={look.corner} onChange={(corner) => set({ corner })} className="mx-0! mt-2 px-0!" onClass="text-primary-foreground" markClass="rounded-full bg-primary" />
      <div className="mt-6 flex items-center justify-between border-t border-border pt-5"><span><b className="block font-semibold">Picture on top</b><span className="text-sm text-secondary">A photo above the first question</span></span><Flip label="Picture on top" on={look.picture} onChange={(picture) => set({ picture })} /></div>
    </>
  );
}

function Share({ share, setShare }) {
  const [copied, setCopied] = useState(null);
  const copy = async (text) => { try { await navigator.clipboard.writeText(text); setCopied(text); } catch { setCopied("blocked"); } };
  const embed = `<iframe src="${LINK}" title="How was lunch?" width="100%" height="560"></iframe>`;
  return (
    <>
      <h2 className={title}>Send it to your guests</h2>
      {[["Link", LINK], ["For your website", embed]].map(([name, text], order) => <Rise key={name} order={order} className={`mt-4 p-5 ${order ? "bg-muted" : pink} ${soft}`}><h3 className="font-semibold">{name}</h3><div className="mt-3 flex items-center gap-3"><code className="min-w-0 flex-1 break-all text-sm">{text}</code><button type="button" aria-label={`Copy ${name.toLowerCase()}`} onClick={() => copy(text)} className={`grid size-12 shrink-0 place-items-center rounded-full bg-[#a3195b] text-white ${tap}`}>{copied === text ? <Check size={19} aria-hidden="true" /> : <Copy size={19} aria-hidden="true" />}</button></div></Rise>)}
      <p role="status" className="mt-3 min-h-6 text-sm text-secondary">{copied === "blocked" ? "Your browser blocked copying. Select the text instead." : copied ? "Copied" : ""}</p>
      <ul className="divide-y divide-border">{[["open", "Take answers", "Turn off to close the form"], ["once", "One answer per person", "Remembers the browser"], ["mail", "Email me", "Once a day, with new answers"]].map(([key, name, text]) => <li key={key} className="flex items-center justify-between gap-3 py-4"><span><b className="block font-semibold">{name}</b><span className="text-sm text-secondary">{text}</span></span><Flip label={name} on={share[key]} onChange={(on) => setShare({ ...share, [key]: on })} /></li>)}</ul>
    </>
  );
}

function Answers({ asks, sent }) {
  return (
    <>
      <h2 className={title}><Count value={sent} /> people answered</h2>
      <div className="mt-6 grid gap-4">{asks.map((ask, order) => {
        const total = ask.kind === "text" ? 0 : Object.values(ask.got).reduce((sum, count) => sum + count, 0);
        const top = ask.kind === "text" ? 0 : Math.max(1, ...Object.values(ask.got));
        return <Rise key={ask.id} order={order} className={`p-6 ${order ? "bg-muted" : pink} ${soft}`}><h3 className="text-lg font-semibold leading-tight">{ask.ask}</h3>{ask.kind === "text" ? <ul className="mt-4 grid gap-2">{ask.got.slice(0, 4).map((words, index) => <motion.li key={words + index} layout className="rounded-[1.25rem] bg-background px-4 py-3">{words}</motion.li>)}</ul> : <ul className="mt-4 grid gap-3">{ask.options.map((option) => { const count = ask.got[option] ?? 0; return <li key={option}><p className="flex justify-between"><span>{ask.kind === "stars" ? `${option} ${option === "1" ? "star" : "stars"}` : option}</span><b className="font-semibold tabular-nums">{total ? Math.round((count / total) * 100) : 0}%</b></p><span aria-hidden="true" className={`mt-1.5 block h-4 overflow-hidden rounded-full ${order ? "bg-background" : "bg-white"}`}><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: count / top }} transition={{ duration: 0.7, ease: EASE }} className={`block size-full origin-left rounded-full bg-[#a3195b] ${order ? "dark:bg-[#d8528f]" : ""}`} /></span></li>; })}</ul>}{ask.kind === "text" && !ask.got.length && <p className="mt-3">No answers yet.</p>}</Rise>;
      })}</div>
    </>
  );
}

const PAGES = { build: Build, look: Look, share: Share, answers: Answers };
