"use client";

import { useState } from "react";
import { Kumbh_Sans } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { Check, Columns3, FileUser, Megaphone, Plus, Star, X } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Face, Flip, focusRing, NavButtons, Rise } from "./dashboardKit";
import { Chips, photo, soft, tap } from "./phoneKit";

const font = Kumbh_Sans({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-bold leading-[1.05] tracking-[-0.05em] md:text-5xl";
const plum = "bg-[#f0d6e4] text-[#3b0f26]";

const TABS = [["people", "People", FileUser], ["compare", "Compare", Columns3], ["post", "Job page", Megaphone]];
const STAGES = ["Applied", "Call", "Trial day", "Offer"];
const SKILLS = [["craft", "Baking"], ["calm", "Calm under pressure"], ["team", "Works with others"], ["fit", "Hours fit"]];
const START = [
  { id: 1, name: "Omar Haddad", face: "calm-omar", from: "Haddad Catering, 4 years", stage: 0, reply: "I get up at four anyway. My sourdough starter is older than my daughter and nearly as demanding.", craft: 4, calm: 5, team: 4, fit: 5 },
  { id: 2, name: "Hanna Roos", face: "person-3", from: "Hotel pastry kitchen, 6 years", stage: 0, reply: "I ran breakfast for two hundred guests. I would like to know the names of the people I bake for.", craft: 5, calm: 4, team: 3, fit: 3 },
  { id: 3, name: "Tom Berger", face: "calm-tom", from: "Changing jobs, was a carpenter", stage: 0, reply: "I am used to early mornings, sharp tools and measuring twice. The rest I want to learn from you.", craft: 2, calm: 4, team: 5, fit: 5 },
  { id: 4, name: "Lena Brandt", face: "person-6", from: "Corner bakery, 3 years", stage: 1, reply: "Croissants are my thing. I can show you mine on the trial day, still warm.", craft: 5, calm: 3, team: 4, fit: 4 },
  { id: 5, name: "Yusuf Aydin", face: "person-2", from: "Pizza kitchen, 5 years", stage: 2, reply: "Friday nights taught me to stay friendly at 260 orders. Dough is dough.", craft: 4, calm: 5, team: 5, fit: 3 },
];
const JOB = { name: "Baker, early shift", pay: "€17.50 an hour", hours: "Tuesday to Saturday, 4:30 to 12:30", text: "You make the bread our street wakes up to. We are five people, one oven and a radio that only gets one station.", open: true };
const average = (person) => SKILLS.reduce((sum, [id]) => sum + person[id], 0) / SKILLS.length;

export default function HiringBoard() {
  const [tab, setTab] = useState("people");
  const [people, setPeople] = useState(START);
  const [job, setJob] = useState(JOB);
  const change = (id, next) => setPeople(people.map((person) => (person.id === id ? { ...person, ...next } : person)));
  const app = { people, change, job, setJob };
  const Page = PAGES[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#7a1f4e", "#7a1f4e", "#ffffff", "#2a0d1c", "#6a4f5d", "#f8f1f4", "#ffffff", "#ead9e1"]} dark={["#9c3568", "#f0d6e4", "#140a0f", "#faf0f5", "#c3aab6", "#2a1a22", "#1e1218", "#47303b"]} />
      <div className="min-h-dvh bg-background text-foreground">
        <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border px-5 pt-4 md:px-8"><p className="pb-3 text-xl font-bold tracking-tight">Longlist</p><p className="flex items-center gap-2 pb-3 text-sm md:order-last"><span aria-hidden="true" className={`size-2.5 rounded-full ${job.open ? "bg-(--lift)" : "border-2 border-secondary"}`} />{job.name}, {job.open ? "open" : "closed"}</p>
          <NavButtons label="Main" name="under" items={TABS} value={tab} onChange={setTab} className="flex max-md:w-full" itemClass="justify-center gap-2 px-2 pb-3 font-semibold max-md:flex-1 max-md:text-sm md:px-6" onClass="" offClass="text-secondary" markClass="top-auto! h-1 rounded-t-full bg-(--lift)" iconSize={18} /></header>
        <main className="mx-auto max-w-7xl px-5 pb-16 pt-8 md:px-8 md:pt-12"><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }}><Page {...app} /></motion.div></main>
      </div>
    </div></MotionConfig>
  );
}

function People({ people, change }) {
  const [last, setLast] = useState(null);
  const queue = people.filter(({ stage }) => stage === 0);
  const going = people.filter(({ stage }) => stage > 0);
  const top = queue[0];
  const decide = (person, stage) => { setLast({ id: person.id, name: person.name, stage: person.stage, now: stage }); change(person.id, { stage }); };
  const hired = going.filter(({ stage }) => stage === 3).length;
  return (
    <>
      <section aria-label="New people" className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14">
        <div><h1 aria-live="polite" className={title}>{queue.length ? `${queue.length} ${queue.length === 1 ? "person is" : "people are"} waiting for an answer` : "Everyone has an answer"}</h1>
          <p role="status" className="mt-5 flex min-h-11 flex-wrap items-center gap-3 text-lg text-secondary">{last ? <>{last.name} {last.now < 0 ? "gets a kind no" : `moved to ${STAGES[last.now].toLowerCase()}`}<button type="button" onClick={() => { change(last.id, { stage: last.stage }); setLast(null); }} className={`min-h-11 rounded-full bg-muted px-4 text-sm font-semibold text-foreground ${tap}`}>Undo</button></> : "Read their words first. The rest can wait."}</p></div>
        <div className="relative min-h-[30rem] sm:min-h-80">
          {queue.slice(1, 3).reverse().map((person, index, all) => <div key={person.id} aria-hidden="true" style={{ transform: `rotate(${(all.length - index) * 2}deg)` }} className={`absolute inset-0 border border-border bg-muted transition-transform duration-500 motion-reduce:transition-none ${soft}`} />)}
          <AnimatePresence mode="popLayout" initial={false}>{top && <motion.article key={top.id} aria-label={top.name} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: last?.now < 0 ? -260 : 260, rotate: last?.now < 0 ? -10 : 10 }} transition={{ duration: 0.4, ease: EASE }} className={`relative grid min-h-[30rem] overflow-hidden sm:min-h-80 sm:grid-cols-[14rem_minmax(0,1fr)] ${plum} ${soft}`}>
            <img src={photo(top.face)} alt="" className="h-52 w-full object-cover sm:absolute sm:inset-y-0 sm:left-0 sm:h-full sm:w-56" /><div className="flex flex-col justify-between gap-5 p-6 sm:col-start-2 md:p-8"><div><h2 className="text-2xl font-bold tracking-tight">{top.name}</h2><p>{top.from}</p><blockquote className="mt-4 text-lg leading-snug md:text-xl">“{top.reply}”</blockquote></div>
              <div className="flex gap-2"><button type="button" onClick={() => decide(top, -1)} className={`flex min-h-13 items-center gap-2 rounded-full bg-white px-5 font-semibold ${tap}`}><X size={19} aria-hidden="true" />No</button><button type="button" onClick={() => decide(top, 1)} className={`flex min-h-13 flex-1 items-center justify-center gap-2 rounded-full bg-[#7a1f4e] px-5 font-semibold text-white ${tap}`}><Check size={19} aria-hidden="true" />Plan a call</button></div></div></motion.article>}</AnimatePresence>
          {!top && <div className={`grid min-h-80 place-items-center p-8 text-center text-2xl font-bold tracking-tight ${plum} ${soft}`}>New people show up here.</div>}
        </div>
      </section>
      <section aria-label="In progress" className="mt-14"><h2 className="text-2xl font-bold tracking-tight md:text-3xl">{hired ? `${hired} ${hired === 1 ? "offer" : "offers"} out` : `${going.length} on their way`}</h2>
        <ul className="mt-5 grid grid-cols-1 gap-3"><AnimatePresence initial={false} mode="popLayout">{going.map((person) => <motion.li key={person.id} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className={`grid items-center gap-4 bg-muted p-4 md:grid-cols-[17rem_minmax(0,1fr)_2.75rem] md:px-6 ${soft}`}>
          <div className="flex min-w-0 items-center gap-3"><Face src={photo(person.face)} size="lg" /><p className="min-w-0"><b className="block truncate text-lg font-semibold">{person.name}</b><span className="block truncate text-sm text-secondary">{person.from}</span></p></div>
          <div role="group" aria-label={`Stage of ${person.name}`} className="relative grid grid-cols-4"><span aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-[1.3rem] h-1 rounded-full bg-border"><motion.span initial={false} animate={{ width: `${(person.stage / 3) * 100}%` }} transition={{ duration: 0.5, ease: EASE }} className="block h-full rounded-full bg-(--lift)" /></span>{STAGES.map((stage, index) => <button key={stage} type="button" aria-label={`${person.name}: ${stage}`} aria-pressed={person.stage === index} onClick={() => index !== person.stage && decide(person, index)} className={`relative grid justify-items-center gap-1 rounded-2xl py-1.5 text-xs font-semibold md:text-sm ${tap}`}><span aria-hidden="true" className={`grid size-8 place-items-center rounded-full border-3 transition-colors duration-300 ${index <= person.stage ? "border-(--lift) bg-(--lift) text-background" : "border-border bg-background"}`}>{index <= person.stage && <Check size={16} strokeWidth={3} />}</span>{stage}</button>)}</div>
          <button type="button" aria-label={`Say no to ${person.name}`} onClick={() => decide(person, -1)} className={`grid size-11 place-items-center rounded-full bg-background max-md:hidden ${tap}`}><X size={18} aria-hidden="true" /></button></motion.li>)}</AnimatePresence></ul></section>
    </>
  );
}

function Compare({ people, change }) {
  const list = people.filter(({ stage }) => stage >= 0);
  const [picked, setPicked] = useState([4, 5, 1]);
  const [weight, setWeight] = useState("all");
  const score = (person) => (weight === "all" ? average(person) : person[weight]);
  const chosen = list.filter(({ id }) => picked.includes(id)).sort((a, b) => score(b) - score(a));
  return (
    <><h1 aria-live="polite" className={title}>{chosen.length ? `${chosen[0].name.split(" ")[0]} comes first` : "Pick two or three people"}</h1>
      <div role="group" aria-label="People to compare" className="mt-6 flex flex-wrap gap-2">{list.map((person) => { const on = picked.includes(person.id); return <button key={person.id} type="button" aria-pressed={on} disabled={!on && picked.length === 3} onClick={() => setPicked(on ? picked.filter((id) => id !== person.id) : [...picked, person.id])} className={`flex min-h-12 items-center gap-2.5 rounded-full py-1 pl-1.5 pr-4 font-semibold transition-colors duration-300 disabled:opacity-50 ${tap} ${on ? "bg-primary text-white" : "bg-muted"}`}><Face src={photo(person.face)} size="sm" />{person.name.split(" ")[0]}</button>; })}</div>
      <h2 className="mt-7 text-sm font-semibold">What matters most</h2><Chips label="What matters most" items={[["all", "Everything"], ...SKILLS]} value={weight} onChange={setWeight} className="mt-1" />
      <ul className="mt-6 grid gap-4 md:grid-cols-3"><AnimatePresence initial={false} mode="popLayout">{chosen.map((person, index) => <motion.li key={person.id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 280, damping: 32 }} className={`p-6 transition-colors duration-300 ${soft} ${index ? "bg-muted" : plum}`}>
        <div className="flex items-end justify-between"><img src={photo(person.face)} alt="" className="size-24 rounded-[1.75rem] object-cover [corner-shape:squircle]" /><b className="text-6xl font-bold tracking-[-0.06em]"><Count value={score(person)} format={(value) => value.toFixed(1)} /></b></div><h2 className="mt-4 text-2xl font-bold tracking-tight">{person.name}</h2>
        <div className="mt-4 grid gap-2">{SKILLS.map(([id, name]) => <div key={id} className={`transition-opacity duration-300 ${weight === "all" || weight === id ? "" : "opacity-75"}`}><h3 className="text-sm">{name}</h3><div role="group" aria-label={`${name}, ${person.name}`} className="flex">{[1, 2, 3, 4, 5].map((mark) => <button key={mark} type="button" aria-label={`${mark} of 5`} aria-pressed={person[id] === mark} onClick={() => change(person.id, { [id]: mark })} className={`grid h-11 w-9 place-items-center rounded-xl ${tap}`}><Star size={21} aria-hidden="true" className={mark <= person[id] ? "fill-current" : "opacity-50"} /></button>)}</div></div>)}</div></motion.li>)}</AnimatePresence></ul></>
  );
}

function Post({ job, setJob }) {
  const [asks, setAsks] = useState(["Why us?", "When can you start?"]);
  const [ask, setAsk] = useState("");
  const [sent, setSent] = useState(false);
  const field = (id, label, extra) => <Input label={label} value={job[id]} maxLength={60} onChange={(event) => setJob({ ...job, [id]: event.target.value })} {...extra} />;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-14">
      <div className="grid gap-4"><h1 className={title}>Job page</h1><div className="flex items-center justify-between rounded-[1.5rem] bg-muted px-5 py-2 font-semibold">{job.open ? "Taking applications" : "Closed for now"}<Flip label="Take applications" on={job.open} onChange={(open) => setJob({ ...job, open })} /></div>{field("name", "Job")}{field("pay", "Pay")}{field("hours", "Hours")}{field("text", "About the job", { type: "textarea", rows: 4, maxLength: 260 })}
        <form onSubmit={(event) => { event.preventDefault(); if (!ask.trim() || asks.includes(ask.trim())) return; setAsks([...asks, ask.trim()]); setAsk(""); }} className="flex items-end gap-2"><Input label="Ask one more thing" value={ask} maxLength={50} onChange={(event) => setAsk(event.target.value)} wrapperClassName="min-w-0 flex-1" /><Button type="submit" aria-label="Add question" className="size-11 shrink-0 rounded-full! p-0!" disabled={!ask.trim()} icon={<Plus size={19} aria-hidden="true" />} /></form></div>
      <Rise className={`overflow-hidden bg-muted ${soft}`}><section aria-label="How people see it"><img src={photo("aid-bread")} alt="" className="h-56 w-full object-cover md:h-72" /><div className="p-6 md:p-10"><p className="font-semibold">Corner Oven</p><h2 className="mt-1 text-balance text-4xl font-bold leading-none tracking-[-0.05em] md:text-6xl">{job.name || "Name the job"}</h2><p className="mt-4 max-w-xl text-lg leading-relaxed">{job.text}</p>
        <dl className="mt-6 grid gap-2 sm:grid-cols-2">{[["Pay", job.pay], ["Hours", job.hours]].map(([name, value]) => <div key={name} className="rounded-[1.5rem] bg-background p-5 [corner-shape:squircle]"><dt className="text-sm text-secondary">{name}</dt><dd className="mt-1 font-semibold">{value}</dd></div>)}</dl>
        {job.open ? sent ? <p role="status" className={`mt-6 p-6 text-xl font-bold tracking-tight ${plum} ${soft}`}>Thank you. We answer everyone within a week.</p> : <form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="mt-7 grid gap-4">{asks.map((text) => <div key={text} className="flex items-end gap-2"><label className="min-w-0 flex-1 text-sm font-semibold">{text}<input required maxLength={200} className={`mt-1.5 block h-12 w-full rounded-2xl border border-secondary bg-background px-4 text-base font-normal ${focusRing}`} /></label><button type="button" aria-label={`Remove question ${text}`} onClick={() => setAsks(asks.filter((item) => item !== text))} className={`grid size-12 place-items-center rounded-full ${tap}`}><X size={18} aria-hidden="true" /></button></div>)}<Button type="submit" size="lg" className="justify-self-start rounded-full!">Apply</Button></form> : <p className="mt-6 text-lg font-semibold">This job is closed. Come by for bread anyway.</p>}</div></section></Rise>
    </div>
  );
}

const PAGES = { people: People, compare: Compare, post: Post };
