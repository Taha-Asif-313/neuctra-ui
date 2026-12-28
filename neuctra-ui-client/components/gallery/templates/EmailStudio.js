"use client";

import { useState } from "react";
import { Radio_Canada_Big } from "next/font/google";
import { AnimatePresence, MotionConfig, Reorder, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { ArrowDown, ArrowUp, ChartNoAxesColumn, Check, Image as Picture, MousePointerClick, PenLine, Percent, Send, Trash2, Type, Users } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, NavButtons, Rise } from "./dashboardKit";
import { Bars, Chips, photo, Ring, soft, tap } from "./phoneKit";

const font = Radio_Canada_Big({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-bold leading-[1.08] tracking-[-0.045em] md:text-5xl md:leading-[1.02]";
const sky = "bg-[#cfe6f8] text-[#0b2740]";

const TABS = [["write", "Write", PenLine], ["people", "People", Users], ["send", "Send", Send], ["results", "Results", ChartNoAxesColumn]];
const KINDS = { head: ["Headline", Type, "Say it in five words"], text: ["Text", PenLine, "Write what people need to know."], photo: ["Photo", Picture, "bread"], button: ["Button", MousePointerClick, "See more"], offer: ["Offer", Percent, "10% off this week"] };
const PHOTOS = [["bread", "Bread"], ["cake", "Cake"], ["coffee", "Coffee"], ["shop-till", "The shop"]];
const START = [{ id: 1, kind: "photo", value: "bread" }, { id: 2, kind: "head", value: "The summer loaf is back" }, { id: 3, kind: "text", value: "Lemon, thyme and olive oil. We bake it at five and it is usually gone by eleven, so tell us if we should keep one for you." }, { id: 4, kind: "button", value: "Keep one for me" }];
const GROUPS = [["regular", "Regulars", 1240, "Bought three times or more"], ["new", "New this month", 318, "First order in June"], ["quiet", "Gone quiet", 862, "No order since March"], ["office", "Offices", 74, "Order for a team"]];
const DAYS = ["Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = [["7", 34], ["9", 46], ["11", 39], ["13", 28], ["15", 24], ["17", 41], ["19", 37]];
const PAST = [["Father’s Day cakes", 2104, 48, 9], ["We open on Mondays", 1987, 41, 6], ["Your June loaf card", 1204, 62, 21]];

export default function EmailStudio() {
  const [tab, setTab] = useState("write");
  const [subject, setSubject] = useState("The summer loaf is back");
  const [blocks, setBlocks] = useState(START);
  const [groups, setGroups] = useState(["regular", "new"]);
  const [time, setTime] = useState({ day: "Thu", hour: 1 });
  const [sent, setSent] = useState(PAST);
  const people = GROUPS.reduce((sum, [id, , count]) => sum + (groups.includes(id) ? count : 0), 0);
  const app = { subject, setSubject, blocks, setBlocks, groups, setGroups, time, setTime, people, sent, go: setTab, send: () => { setSent([[subject.trim(), people, null], ...sent]); setTab("results"); } };
  const Page = PAGES[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={`${font.className} [&_.tabular-nums]:[font-variant-numeric:normal]`}>
      <Theme light={["#145a94", "#145a94", "#ffffff", "#0b2740", "#47617a", "#eef5fb", "#ffffff", "#d2e1ee"]} dark={["#1f6fae", "#cfe6f8", "#08121b", "#ecf4fb", "#a3b8ca", "#142433", "#0e1b27", "#263c50"]} />
      <div className="min-h-dvh bg-background pb-24 text-foreground md:pb-0">
        <header className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 pt-5 md:px-8 md:pt-7"><p className="text-xl font-bold tracking-tight">Postcrate</p>
          <NavButtons label="Main" name="steps" items={TABS} value={tab} onChange={setTab} className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-4 gap-1 rounded-[1.75rem] border border-border bg-card p-1.5 md:static md:flex md:gap-0 md:rounded-none md:border-0 md:p-0" itemClass="justify-center gap-2 rounded-[1.4rem] px-2 text-sm font-semibold max-md:flex-col max-md:gap-0.5 max-md:py-1.5 max-md:text-xs md:px-6" onClass="text-white" offClass="text-secondary" markClass="rounded-[1.4rem] bg-primary md:rounded-full" iconSize={18} />
          <p className="text-sm text-secondary">{people.toLocaleString("en-US")} people</p></header>
        <main className="mx-auto max-w-7xl px-5 pb-14 pt-9 md:px-8 md:pt-12"><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: EASE }}><Page {...app} /></motion.div></main>
      </div>
    </div></MotionConfig>
  );
}

const Block = ({ kind, value }) => ({
  head: <span className="block text-balance px-6 py-3 text-3xl font-bold leading-[1.05] tracking-[-0.04em]">{value}</span>,
  text: <span className="block px-6 py-2.5 leading-relaxed">{value}</span>,
  photo: <img src={photo(value)} alt="" fetchPriority="high" className="aspect-[16/10] w-full object-cover" />,
  button: <span className="block px-6 py-3"><span className="inline-block rounded-full bg-[#145a94] px-6 py-3 font-semibold text-white">{value}</span></span>,
  offer: <span className="block px-6 py-3"><span className="block rounded-[1.5rem] bg-[#cfe6f8] px-5 py-6 text-center text-2xl font-bold tracking-tight text-[#0b2740]">{value}</span></span>,
})[kind];

function Write({ subject, setSubject, blocks, setBlocks, go }) {
  const [at, setAt] = useState(2);
  const place = blocks.findIndex(({ id }) => id === at);
  const block = blocks[place];
  const edit = (value) => setBlocks(blocks.map((item) => (item.id === at ? { ...item, value } : item)));
  const add = (kind) => { const id = Math.max(0, ...blocks.map((item) => item.id)) + 1; const next = [...blocks]; next.splice(place + 1, 0, { id, kind, value: KINDS[kind][2] }); setBlocks(next); setAt(id); };
  const shift = (by) => { const next = [...blocks]; next.splice(place, 1); next.splice(place + by, 0, block); setBlocks(next); };
  const remove = () => { setBlocks(blocks.filter(({ id }) => id !== at)); setAt((blocks[place + 1] ?? blocks[place - 1])?.id); };
  const icon = `grid size-11 place-items-center rounded-full bg-muted disabled:opacity-35 ${tap}`;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[23rem_minmax(0,1fr)] lg:gap-14">
      <div className="lg:sticky lg:top-8">
        <h1 className={title}>Write the email</h1>
        <Input label="Subject" value={subject} maxLength={60} onChange={(event) => setSubject(event.target.value)} size="lg" helperText={subject.length > 40 ? "Phones cut this off after 40 letters" : `${40 - subject.length} letters before phones cut it off`} wrapperClassName="mt-7" />
        <h2 className="mt-7 text-sm font-semibold">Add a block</h2>
        <div role="group" aria-label="Add a block" className="mt-2 grid grid-cols-5 gap-2">{Object.entries(KINDS).map(([kind, [name, Icon]]) => <button key={kind} type="button" onClick={() => add(kind)} className={`grid min-h-18 place-items-center content-center gap-1.5 rounded-[1.25rem] text-xs font-semibold [corner-shape:squircle] ${sky} ${tap}`}><Icon size={20} aria-hidden="true" />{name}</button>)}</div>
        <AnimatePresence mode="wait" initial={false}>{block && <motion.section key={at} aria-label="Chosen block" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: EASE }} className={`mt-6 border border-border p-5 ${soft}`}>
          <div className="flex items-center justify-between gap-2"><h2 className="text-xl font-bold tracking-tight">{KINDS[block.kind][0]}</h2><div className="flex gap-1"><button type="button" aria-label="Move up" disabled={!place} onClick={() => shift(-1)} className={icon}><ArrowUp size={18} aria-hidden="true" /></button><button type="button" aria-label="Move down" disabled={place === blocks.length - 1} onClick={() => shift(1)} className={icon}><ArrowDown size={18} aria-hidden="true" /></button><button type="button" aria-label="Remove block" onClick={remove} className={icon}><Trash2 size={18} aria-hidden="true" /></button></div></div>
          {block.kind === "photo" ? <div role="group" aria-label="Photo" className="mt-4 grid grid-cols-4 gap-2">{PHOTOS.map(([file, name]) => <button key={file} type="button" aria-label={name} aria-pressed={block.value === file} onClick={() => edit(file)} className={`aspect-square overflow-hidden rounded-[1.1rem] border-3 ${tap} ${block.value === file ? "border-(--lift)" : "border-transparent"}`}><img src={photo(file)} alt="" className="size-full object-cover" /></button>)}</div> : <Input type={block.kind === "text" ? "textarea" : "text"} rows={5} label="Words" labelClassName="sr-only" maxLength={block.kind === "text" ? 400 : 60} value={block.value} onChange={(event) => edit(event.target.value)} wrapperClassName="mt-4" />}
        </motion.section>}</AnimatePresence>
        <Button size="lg" fullWidth className="mt-6 rounded-full!" disabled={!blocks.length || !subject.trim()} onClick={() => go("people")}>Next, choose people</Button>
      </div>
      <section aria-label="The email" className={`bg-muted px-3 py-6 md:px-10 md:py-12 ${soft}`}>
        <div className="mx-auto max-w-[34rem] overflow-hidden rounded-[1.75rem] bg-white text-[#0b2740] [corner-shape:squircle]">
          <div className="flex items-center gap-3 px-6 py-4 text-sm"><span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-[#145a94] font-bold text-white">C</span><p className="min-w-0"><b className="block font-semibold">Corner Oven</b><span className="block truncate">{subject || "No subject yet"}</span></p></div>
          <Reorder.Group axis="y" values={blocks} onReorder={setBlocks} className="pb-5"><AnimatePresence initial={false}>{blocks.map((item) => /* A press on the button itself would not start a drag, so the row takes the pointer. */ <Reorder.Item key={item.id} value={item} onTap={() => setAt(item.id)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative cursor-grab bg-white active:cursor-grabbing max-md:touch-auto!"><button type="button" aria-pressed={item.id === at} aria-label={`${KINDS[item.kind][0]}: ${item.value}`} onClick={() => setAt(item.id)} className="pointer-events-none block w-full text-left outline-none focus-visible:underline [&_img]:pointer-events-none"><Block {...item} />{item.id === at && <motion.span layoutId="chosen" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 38 }} className="pointer-events-none absolute inset-1 rounded-[1.25rem] border-3 border-[#145a94] outline-2 outline-white" />}</button></Reorder.Item>)}</AnimatePresence></Reorder.Group>
          {!blocks.length && <p className="px-6 pb-10 text-lg">Empty so far. Add a headline first.</p>}
          <p className="border-t border-[#d2e1ee] px-6 py-5 text-sm">Corner Oven, 14 Mill Street. You get this because you ordered from us.</p>
        </div>
      </section>
    </div>
  );
}

function People({ groups, setGroups, people, go }) {
  const all = GROUPS.reduce((sum, [, , count]) => sum + count, 0);
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
      <div><h1 className={title}>Who gets it?</h1>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">{GROUPS.map(([id, name, count, why], order) => { const on = groups.includes(id); return <li key={id}><Rise order={order}><button type="button" aria-pressed={on} onClick={() => setGroups(on ? groups.filter((item) => item !== id) : [...groups, id])} className={`flex min-h-44 w-full lg:min-h-64 flex-col justify-between p-6 text-left transition-colors duration-300 ${soft} ${tap} ${on ? "bg-primary text-white" : "bg-muted"}`}><span className="flex w-full items-start justify-between"><b className="text-4xl font-bold tracking-[-0.05em]">{count.toLocaleString("en-US")}</b><span aria-hidden="true" className={`grid size-9 place-items-center rounded-full border-2 border-current ${on ? "" : "opacity-40"}`}>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}><Check size={20} strokeWidth={3} /></motion.span>}</span></span><span><b className="block text-lg font-semibold">{name}</b>{why}</span></button></Rise></li>; })}</ul></div>
      <div className="grid justify-items-center gap-6 text-center"><Ring value={people} max={all} className="size-64 md:size-80" stroke={12} line="stroke-(--lift)"><b className="block text-6xl font-bold tracking-[-0.06em]"><Count value={people} /></b>of {all.toLocaleString("en-US")} people</Ring><Button size="lg" className="rounded-full!" disabled={!people} onClick={() => go("send")}>Next, pick a time</Button></div>
    </div>
  );
}

function SendPage({ subject, blocks, time, setTime, people, send, go }) {
  const boost = { Tue: 1, Wed: -2, Thu: 3, Fri: -4, Sat: -8 }[time.day];
  const data = HOURS.map(([hour, share]) => [hour, share + boost]);
  const checks = [["A subject", Boolean(subject.trim()), "write"], ["Something to press", blocks.some(({ kind }) => kind === "button"), "write"], ["People to send to", people > 0, "people"]];
  const ready = checks.every(([, fine]) => fine);
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
      <section className={`p-6 md:p-9 ${sky} ${soft}`}><h1 aria-live="polite" className={title}>About {data[time.hour][1]}% will open it on {time.day} at {data[time.hour][0]}:00</h1>
        <Chips label="Day" items={DAYS.map((day) => [day, day])} value={time.day} onChange={(day) => setTime({ ...time, day })} className="mx-0! mt-6 px-0!" offClass="bg-white text-[#0b2740]" onClass="text-white" markClass="rounded-full bg-[#145a94]" />
        <div className="mt-6"><Bars label="People who open, by hour" data={data} value={time.hour} onChange={(hour) => setTime({ ...time, hour })} format={(value) => `${value} percent`} className="h-60 md:h-72 lg:h-[26rem]" onClass="bg-[#145a94]" offClass="bg-white" /></div></section>
      <section aria-label="Last check" className="flex flex-col"><h2 className="text-2xl font-bold tracking-tight">Last check</h2>
        <ul className="mt-4 grid gap-2">{checks.map(([name, fine, page]) => <li key={name} className="flex min-h-15 items-center gap-3 rounded-[1.5rem] bg-muted px-4 [corner-shape:squircle]"><span aria-hidden="true" className={`grid size-8 place-items-center rounded-full ${fine ? "bg-primary text-white" : "border-2 border-dashed border-secondary"}`}>{fine && <Check size={17} strokeWidth={3} />}</span><span className="flex-1 font-semibold">{name}<span className="sr-only">{fine ? ", done" : ", missing"}</span></span>{!fine && <button type="button" onClick={() => go(page)} className={`min-h-11 rounded-full bg-background px-4 text-sm font-semibold ${tap}`}>Fix</button>}</li>)}</ul>
        <div className="mt-6 lg:mt-auto"><p className="font-semibold">{subject || "No subject yet"}</p><p className="text-secondary">To {people.toLocaleString("en-US")} people</p><Button size="lg" fullWidth className="mt-4 rounded-full!" iconAfter={<Send size={18} aria-hidden="true" />} disabled={!ready} onClick={send}>Send on {time.day} at {data[time.hour][0]}:00</Button></div></section>
    </div>
  );
}

function Results({ sent, time }) {
  const [at, setAt] = useState(0);
  const [name, count, opened, clicked] = sent[at];
  const waiting = opened === null;
  return (
    <div className="grid gap-8 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-12">
      <div><h1 className={title}>How they did</h1><ul className="mt-7 grid gap-2">{sent.map(([subject, people, rate], index) => <li key={sent.length - index}><button type="button" aria-pressed={index === at} onClick={() => setAt(index)} className={`flex min-h-18 w-full items-center justify-between gap-3 rounded-[1.5rem] px-5 py-3 text-left transition-colors duration-300 [corner-shape:squircle] ${tap} ${index === at ? sky : "bg-muted"}`}><span className="min-w-0"><b className="block truncate font-semibold">{subject}</b><span className="text-sm">{people.toLocaleString("en-US")} people</span></span><b className="shrink-0 text-xl">{rate === null ? `${time.day} ${HOURS[time.hour][0]}:00` : `${rate}%`}</b></button></li>)}</ul></div>
      <motion.section key={at} aria-label={name} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: EASE }} className={`flex min-h-[28rem] flex-col lg:min-h-[38rem] justify-between bg-primary p-7 text-white md:p-10 ${soft}`}>
        <h2 className="max-w-xl text-balance text-3xl font-bold leading-[1.05] tracking-[-0.045em] md:text-5xl">{name}</h2>
        {waiting ? <p className="text-xl">Ready to go on {time.day} at {HOURS[time.hour][0]}:00. Numbers show up an hour later.</p> : <dl className="grid gap-3">{[["Arrived", 100, count], ["Opened", opened, Math.round((count * opened) / 100)], ["Pressed the button", clicked, Math.round((count * clicked) / 100)]].map(([label, share, total], order) => <div key={label} className="relative isolate flex min-h-20 items-center justify-between overflow-hidden rounded-[1.5rem] bg-black/20 px-5 [corner-shape:squircle]"><motion.span aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: share / 100 }} transition={{ duration: 0.8, delay: order * 0.12, ease: EASE }} className="absolute inset-0 -z-10 origin-left bg-black/25" /><dt className="font-semibold">{label}</dt><dd className="text-3xl font-bold tracking-tight"><Count value={total} /></dd></div>)}</dl>}
      </motion.section>
    </div>
  );
}

const PAGES = { write: Write, people: People, send: SendPage, results: Results };
