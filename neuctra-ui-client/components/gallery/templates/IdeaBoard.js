"use client";

import { useState } from "react";
import { Epilogue } from "next/font/google";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { ArrowRight, ChevronUp, Lightbulb, MapPinned, Megaphone, Plus, Search } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Face, NavButtons, Rise } from "./dashboardKit";
import { Chips, photo, soft, tap } from "./phoneKit";

const font = Epilogue({ subsets: ["latin"], display: "swap", preload: false });
const yellow = "bg-[#ffd84d] text-[#26221a]";

const TABS = [["ideas", "Ideas", Lightbulb], ["map", "Roadmap", MapPinned], ["news", "News", Megaphone]];
const STAGES = ["Thinking", "Planned", "Building", "Live"];
const PEOPLE = { hanna: ["Hanna", "person-3"], omar: ["Omar", "calm-omar"], sara: ["Sara", "person-1"], yusuf: ["Yusuf", "person-2"], lena: ["Lena", "person-6"], tom: ["Tom", "calm-tom"] };
const START = [
  { id: 1, name: "Dark mode for the night shift", text: "Our kitchen closes at two in the morning and the screen is the brightest thing in the room.", votes: 214, by: "omar", area: "App", stage: 2, said: [["sara", "Yes please, my eyes."], ["tom", "Would use this every day."]] },
  { id: 2, name: "Export everything as one file", text: "My accountant wants one file a month, not nine.", votes: 187, by: "hanna", area: "Reports", stage: 1, said: [["yusuf", "Same here, and in Excel."]] },
  { id: 3, name: "Two people in one document", text: "We keep replacing each other's changes when we both work on the menu.", votes: 156, by: "yusuf", area: "App", stage: 1, said: [["omar", "This cost us a full evening."]] },
  { id: 4, name: "Remind customers by text message", text: "Half of them never open email.", votes: 98, by: "sara", area: "Messages", stage: 0, said: [] },
  { id: 5, name: "Undo for deleted rows", text: "One wrong tap and a week of orders was gone.", votes: 91, by: "tom", area: "App", stage: 3, said: [["lena", "Saved me twice already."]] },
  { id: 6, name: "Compare two months", text: "I want June beside May without opening two windows.", votes: 64, by: "lena", area: "Reports", stage: 0, said: [] },
  { id: 7, name: "Longer messages", text: "The limit cuts off our opening hours.", votes: 43, by: "hanna", area: "Messages", stage: 3, said: [] },
];
const NEWS = [["12 June", "Undo is here", "Deleted a row by mistake? You now have thirty days to bring it back.", 5], ["3 June", "Messages got longer", "Write up to 1,000 characters. Your opening hours fit now.", 7]];

export default function IdeaBoard() {
  const [tab, setTab] = useState("ideas");
  const [ideas, setIdeas] = useState(START);
  const [mine, setMine] = useState([2]);
  const [open, setOpen] = useState(1);
  const [news, setNews] = useState(NEWS);
  const edit = (id, change) => setIdeas(ideas.map((idea) => (idea.id === id ? { ...idea, ...change } : idea)));
  const app = {
    ideas, mine, open, setOpen, news, setNews, edit, go: setTab,
    vote: (idea) => { const on = mine.includes(idea.id); setMine(on ? mine.filter((id) => id !== idea.id) : [...mine, idea.id]); edit(idea.id, { votes: idea.votes + (on ? -1 : 1) }); },
    add: (name) => { const id = Math.max(...ideas.map((idea) => idea.id)) + 1; setIdeas([...ideas, { id, name, text: "Tell us more when you have a minute.", votes: 1, by: "lena", area: "App", stage: 0, said: [] }]); setMine([...mine, id]); setOpen(id); },
  };
  const Page = PAGES[tab];
  const head = { ideas: "What should we build next?", map: "Where things stand", news: "What just went live" }[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#26221a", "#26221a", "#ffffff", "#26221a", "#665f50", "#f6f3ea", "#ffffff", "#e6e0cf"]} dark={["#7d6414", "#ffd84d", "#13110b", "#f8f4e8", "#bfb7a2", "#26221a", "#1b1811", "#3b3527"]} />
      <div className="min-h-dvh bg-background text-foreground">
        <header className={`rounded-b-[2.5rem] px-5 pb-24 pt-5 [corner-shape:squircle] md:px-8 md:pb-28 md:pt-6 ${yellow}`}><div className="mx-auto max-w-7xl"><div className="flex items-center justify-between gap-4"><p className="text-xl font-bold tracking-tight">Heardly</p><NavButtons label="Main" name="line" items={TABS} value={tab} onChange={setTab} className="flex gap-1 md:gap-4" itemClass="gap-2 px-2.5 text-sm font-semibold focus-visible:outline-[#26221a]! max-sm:[&>span:not([aria-hidden])]:sr-only" onClass="" offClass="" markClass="top-auto! h-[3px] rounded-full bg-[#26221a]" iconSize={18} /></div>
          <h1 className="mt-10 max-w-3xl text-balance text-[2.5rem] font-bold leading-[1] tracking-[-0.05em] md:mt-14 md:text-6xl"><motion.span key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }} className="block">{head}</motion.span></h1></div></header>
        <main className="-mt-16 px-4 pb-16 md:px-8"><div className="mx-auto max-w-7xl"><Page {...app} /></div></main>
      </div>
    </div></MotionConfig>
  );
}

const Vote = ({ idea, mine, vote, className = "" }) => {
  const on = mine.includes(idea.id);
  return <button type="button" aria-pressed={on} aria-label={`Vote for ${idea.name}, ${idea.votes} votes`} onClick={() => vote(idea)} className={`flex h-18 w-15 shrink-0 flex-col items-center justify-center rounded-[1.25rem] font-bold transition-colors duration-300 [corner-shape:squircle] ${tap} ${on ? yellow : "bg-muted"} ${className}`}><motion.span key={String(on)} aria-hidden="true" initial={{ y: on ? 8 : 0 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}><ChevronUp size={22} /></motion.span><Count value={idea.votes} /></button>;
};

function Ideas({ ideas, mine, open, setOpen, vote, add, edit, go }) {
  const [area, setArea] = useState("All");
  const [order, setOrder] = useState("top");
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const words = query.trim().toLowerCase();
  const shown = ideas.filter((idea) => (area === "All" || idea.area === area) && `${idea.name} ${idea.text}`.toLowerCase().includes(words)).sort((a, b) => (order === "top" ? b.votes - a.votes : b.id - a.id));
  const idea = ideas.find(({ id }) => id === open);
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <section aria-label="Ideas" className="rounded-[2.25rem] border border-border bg-card p-4 [corner-shape:squircle] md:p-6">
        <form onSubmit={(event) => { event.preventDefault(); if (!name.trim()) return; add(name.trim()); setName(""); setArea("All"); setQuery(""); setOrder("new"); }} className="flex gap-2"><Input label="Your idea" labelClassName="sr-only" placeholder="It would help if…" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} size="lg" wrapperClassName="min-w-0 flex-1" /><Button type="submit" size="lg" className="rounded-full!" disabled={!name.trim()} iconBefore={<Plus size={18} aria-hidden="true" />}>Add</Button></form>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><Chips label="Area" items={["All", "App", "Reports", "Messages"].map((text) => [text, text])} value={area} onChange={setArea} className="mx-0! px-0!" /><Chips label="Order" items={[["top", "Most votes"], ["new", "Newest"]]} value={order} onChange={setOrder} className="mx-0! px-0!" /></div>
        <Input type="search" label="Search ideas" labelClassName="sr-only" placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} prefixIcon={Search} wrapperClassName="mt-3" />
        <ul className="mt-4 grid gap-1"><AnimatePresence initial={false} mode="popLayout">{shown.map((item) => <motion.li key={item.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 36 }} className={`flex items-center gap-4 rounded-[1.75rem] p-2.5 transition-colors duration-300 [corner-shape:squircle] ${open === item.id ? "bg-muted" : ""}`}><Vote idea={item} mine={mine} vote={vote} className={open === item.id && !mine.includes(item.id) ? "bg-background!" : ""} /><button type="button" aria-current={open === item.id ? "true" : undefined} onClick={() => setOpen(item.id)} className={`min-w-0 flex-1 rounded-2xl py-1 text-left ${tap}`}><b className="block text-lg font-semibold leading-tight tracking-tight">{item.name}</b><span className="text-sm text-secondary">{STAGES[item.stage]}, {item.area.toLowerCase()}</span></button></motion.li>)}</AnimatePresence></ul>
        {!shown.length && <p role="status" className="p-3 text-secondary">No idea like that yet. Add it above.</p>}
      </section>
      <Detail key={open} idea={idea} mine={mine} vote={vote} edit={edit} go={go} />
    </div>
  );
}

function Detail({ idea, mine, vote, edit, go }) {
  const [text, setText] = useState("");
  const [name, face] = PEOPLE[idea.by];
  return (
    <motion.aside aria-label="Open idea" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: EASE }} className="rounded-[2.25rem] bg-[#26221a] p-6 text-white [corner-shape:squircle] lg:sticky lg:top-5">
      <div className="flex items-start justify-between gap-4"><h2 className="text-balance text-2xl font-bold leading-[1.1] tracking-[-0.035em]">{idea.name}</h2><Vote idea={idea} mine={mine} vote={vote} className={`focus-visible:outline-white! ${mine.includes(idea.id) ? "" : "bg-white/15"}`} /></div>
      <p className="mt-4 leading-relaxed">{idea.text}</p>
      <div className="mt-4 flex items-center gap-2.5 text-sm"><Face src={photo(face)} size="sm" />{name} asked for this</div>
      <button type="button" onClick={() => go("map")} className={`mt-5 flex min-h-12 w-full items-center justify-between rounded-full bg-white/15 px-5 font-semibold focus-visible:outline-white! ${tap}`}>{STAGES[idea.stage]}<ArrowRight size={18} aria-hidden="true" /></button>
      <h3 className="mt-6 font-semibold">{idea.said.length ? `${idea.said.length} ${idea.said.length === 1 ? "comment" : "comments"}` : "No comments yet"}</h3>
      <ul className="mt-3 grid gap-2"><AnimatePresence initial={false}>{idea.said.map(([who, words], index) => <motion.li key={index} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} className="flex items-start gap-3 rounded-[1.25rem] bg-white/10 p-3"><Face src={photo(PEOPLE[who][1])} size="sm" /><span><b className="block text-sm font-semibold">{PEOPLE[who][0]}</b>{words}</span></motion.li>)}</AnimatePresence></ul>
      <form onSubmit={(event) => { event.preventDefault(); if (!text.trim()) return; edit(idea.id, { said: [...idea.said, ["lena", text.trim()]] }); setText(""); }} className="mt-3 flex gap-2"><Input label="Comment" labelClassName="sr-only" placeholder="Say something" value={text} onChange={(event) => setText(event.target.value)} wrapperClassName="min-w-0 flex-1" inputClassName="bg-white! text-[#26221a]! placeholder:text-[#665f50]!" /><button type="submit" disabled={!text.trim()} className={`min-h-11 rounded-full px-5 font-semibold focus-visible:outline-white! disabled:opacity-50 ${tap} ${yellow}`}>Send</button></form>
    </motion.aside>
  );
}

function Roadmap({ ideas, edit, setOpen, go }) {
  return (
    <LayoutGroup><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{STAGES.map((stage, index) => { const here = ideas.filter((idea) => idea.stage === index).sort((a, b) => b.votes - a.votes); return (
      <section key={stage} aria-label={stage} className="rounded-[2.25rem] border border-border bg-card p-3 [corner-shape:squircle] xl:min-h-[30rem]">
        <h2 className="flex items-center justify-between px-3 py-2.5 text-lg font-bold tracking-tight">{stage}<span aria-live="polite" className="text-secondary">{here.length}</span></h2>
        <ul className="grid gap-2">{here.map((idea) => <motion.li key={idea.id} layoutId={`idea-${idea.id}`} transition={{ type: "spring", stiffness: 300, damping: 32 }} style={{ borderRadius: 28 }} className={`p-4 ${index === 2 ? yellow : "bg-muted"}`}><button type="button" onClick={() => { setOpen(idea.id); go("ideas"); }} className={`block w-full rounded-xl text-left ${tap}`}><b className="block font-semibold leading-tight">{idea.name}</b><span className="mt-1 block text-sm">{idea.votes} votes</span></button><div className="mt-3 flex items-center justify-between"><Face src={photo(PEOPLE[idea.by][1])} size="sm" />{index < 3 ? <button type="button" aria-label={`Move ${idea.name} to ${STAGES[index + 1]}`} onClick={() => edit(idea.id, { stage: index + 1 })} className={`flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold ${tap} ${index === 2 ? "bg-white" : "bg-background"}`}>{STAGES[index + 1]}<ArrowRight size={15} aria-hidden="true" /></button> : <button type="button" onClick={() => go("news")} className={`min-h-10 rounded-full bg-background px-3.5 text-sm font-semibold ${tap}`}>Tell people</button>}</div></motion.li>)}</ul>
        {!here.length && <p className="px-3 pb-3 text-secondary">Nothing here</p>}
      </section>); })}</div></LayoutGroup>
  );
}

function News({ ideas, news, setNews }) {
  const live = ideas.filter((idea) => idea.stage === 3);
  const [about, setAbout] = useState(live[0]?.id ?? null);
  const [head, setHead] = useState("");
  const [text, setText] = useState("");
  const votes = (id) => ideas.find((idea) => idea.id === id)?.votes ?? 0;
  const post = (event) => { event.preventDefault(); if (!head.trim() || !text.trim()) return; setNews([["Just now", head.trim(), text.trim(), about], ...news]); setHead(""); setText(""); };
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[25rem_minmax(0,1fr)]">
      <form onSubmit={post} className="rounded-[2.25rem] border border-border bg-card p-6 [corner-shape:squircle]"><h2 className="text-2xl font-bold tracking-tight">Tell the people who asked</h2>
        <Input label="Headline" value={head} maxLength={60} onChange={(event) => setHead(event.target.value)} size="lg" wrapperClassName="mt-5" /><Input type="textarea" label="What changed" rows={4} value={text} onChange={(event) => setText(event.target.value)} wrapperClassName="mt-4" />
        <h3 className="mt-5 text-sm font-semibold">Goes to everyone who voted for</h3><div role="group" aria-label="Idea" className="mt-2 grid gap-2">{live.map((idea) => <button key={idea.id} type="button" aria-pressed={about === idea.id} onClick={() => setAbout(idea.id)} className={`min-h-12 rounded-[1.25rem] px-4 text-left font-semibold transition-colors duration-300 ${tap} ${about === idea.id ? yellow : "bg-muted"}`}>{idea.name}</button>)}</div>
        <Button type="submit" size="lg" fullWidth className="mt-5 rounded-full!" disabled={!head.trim() || !text.trim()}>Send to {votes(about)} people</Button></form>
      <ol className="grid gap-4"><AnimatePresence initial={false}>{news.map(([when, name, words, id], index) => <motion.li key={name + when} layout initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }} className={`p-6 md:p-9 ${soft} ${index ? "bg-muted" : "bg-[#26221a] text-white"}`}><p className="text-sm">{when}</p><h2 className="mt-2 text-balance text-3xl font-bold tracking-[-0.045em] md:text-4xl">{name}</h2><p className="mt-3 max-w-xl text-lg leading-relaxed">{words}</p><p className="mt-5 text-sm">Sent to {votes(id)} people who asked</p></motion.li>)}</AnimatePresence><li><Rise order={2} className={`flex flex-wrap items-center gap-4 border border-border p-5 ${soft}`}><span className="flex -space-x-2">{Object.values(PEOPLE).map(([name, face]) => <Face key={name} src={photo(face)} size="md" />)}</span><p className="font-semibold">Six people wrote back this week</p></Rise></li></ol>
    </div>
  );
}

const PAGES = { ideas: Ideas, map: Roadmap, news: News };
