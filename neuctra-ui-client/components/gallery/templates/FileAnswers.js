"use client";

import { useEffect, useRef, useState } from "react";
import { Hubot_Sans } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { ArrowUp, Bookmark, FileText, Files, MessageCircleQuestion, Plus } from "lucide-react";
import { Theme } from "./compactKit";
import { EASE, Flip, NavButtons, Rise } from "./dashboardKit";
import { Chips, soft, tap } from "./phoneKit";

const font = Hubot_Sans({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.045em] md:text-4xl";
const pale = "bg-[#dfe8b8] text-[#20270c]";

const TABS = [["ask", "Ask", MessageCircleQuestion], ["files", "Files", Files], ["saved", "Saved", Bookmark]];
const FILES = { lease: ["Shop lease", 24], flour: ["Flour contract", 6], cover: ["Insurance policy", 41], staff: ["Staff handbook", 18] };
// Sample answers. Swap `answer()` for a call to your own model: each part is [text, file, page, quote].
const KNOWN = [
  { q: "When can we leave the lease?", words: ["lease", "leave", "rent", "move"], parts: [["You can leave on 31 March 2028 or on 31 March 2030. Between those dates the lease runs on.", "lease", 9, "The Tenant may end this lease on the third or the fifth anniversary of the start date."], ["Tell the owner in writing at least six months before. For the first date, that means by 30 September 2027.", "lease", 10, "Not less than six months’ written notice shall be given to the Landlord."]] },
  { q: "What if the oven breaks?", words: ["oven", "break", "breaks", "broken", "insurance", "repair"], parts: [["A sudden fault is covered up to €15,000. Wear over time is not.", "cover", 17, "Sudden and unforeseen damage to baking equipment, to a limit of €15,000 per event."], ["You also get lost sales for up to ten days, starting on the third day you are closed.", "cover", 22, "Loss of income is paid from the third day of closure for no more than ten days."], ["The oven belongs to you, not to the shop owner, so the repair is yours to arrange.", "lease", 14, "Equipment brought in by the Tenant remains the Tenant’s responsibility."]] },
  { q: "Can flour get more expensive this year?", words: ["flour", "price", "prices", "expensive", "cost"], parts: [["Once, on 1 October, and by no more than 4 percent.", "flour", 2, "Prices may be reviewed each 1 October. No increase shall exceed four percent."], ["If it goes up more than that, you can end the contract with 30 days’ notice.", "flour", 5, "A larger increase entitles the Buyer to end this agreement on thirty days’ notice."]] },
  { q: "How early do people ask for holidays?", words: ["holiday", "holidays", "leave", "days", "staff", "off"], parts: [["Four weeks ahead for a week or more, and one week ahead for a single day.", "staff", 6, "Requests of five days or more: four weeks. Single days: one week."], ["December is different: only one person can be away at a time.", "staff", 7, "Between 1 and 24 December one team member may be absent at a time."]] },
];
const START = [{ id: 1, name: "Leaving the shop", turns: [{ id: 1, ...KNOWN[0] }] }, { id: 2, name: "Oven and insurance", turns: [{ id: 2, ...KNOWN[1] }] }];

function answer(question, off) {
  const words = question.toLowerCase().match(/\p{L}+/gu) ?? [];
  const score = (item) => item.words.filter((word) => words.includes(word)).length;
  const best = [...KNOWN].sort((a, b) => score(b) - score(a))[0];
  if (!score(best)) return { parts: [], miss: "None of your files say anything about that. Try the lease, the flour contract, insurance or holidays." };
  const parts = best.parts.filter(([, file]) => !off.includes(file));
  return parts.length ? { parts } : { parts, miss: `The answer may be in ${FILES[best.parts[0][1]][0]}, which is switched off. Turn it on in Files and ask again.` };
}

export default function FileAnswers() {
  const [tab, setTab] = useState("ask");
  const [talks, setTalks] = useState(START);
  const [open, setOpen] = useState(1);
  const [off, setOff] = useState([]);
  const [saved, setSaved] = useState([1, 2]);
  const [fresh, setFresh] = useState(null);
  const talk = talks.find(({ id }) => id === open);
  const turns = talks.flatMap((item) => item.turns);
  const pick = (id) => { setOpen(id); setTab("ask"); };
  const blank = () => { const empty = talks.find((item) => !item.turns.length); if (empty) return pick(empty.id); const id = Math.max(...talks.map((item) => item.id)) + 1; setTalks([{ id, name: "New question", turns: [] }, ...talks]); return pick(id); };
  const ask = (q) => { const id = Math.max(0, ...turns.map((turn) => turn.id)) + 1; setFresh(id); setTalks(talks.map((item) => (item.id === open ? { ...item, name: item.turns.length ? item.name : q, turns: [...item.turns, { id, q, ...answer(q, off) }] } : item))); };
  const keep = (id) => setSaved(saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id]);
  const app = { talk, turns, off, setOff, saved, keep, ask, fresh };
  const Page = PAGES[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#4a5a16", "#4a5a16", "#ffffff", "#1a1e10", "#575e48", "#f1f4e4", "#ffffff", "#dde2cb"]} dark={["#5f731f", "#dfe8b8", "#10120b", "#f2f5e6", "#b1b89e", "#22261a", "#171a11", "#363c28"]} />
      <div className="flex h-dvh min-h-[34rem] flex-col bg-background text-foreground md:grid md:grid-cols-[17rem_minmax(0,1fr)]">
        <header className="flex flex-col gap-3 bg-muted px-4 py-3 md:gap-8 md:p-5">
          <div className="flex items-center justify-between gap-3"><h1 className="text-xl font-semibold tracking-tight">Sidenote</h1><NavButtons label="Main" name="side" items={TABS} value={tab} onChange={setTab} counts={{ saved: saved.length }} className="flex gap-1 md:hidden" itemClass="min-w-11 justify-center rounded-full px-3 [&>span:not([aria-hidden])]:sr-only [&>b]:hidden" onClass="text-[#20270c]" offClass="text-secondary" markClass="rounded-full bg-[#dfe8b8]" /></div>
          <NavButtons label="Pages" name="side-wide" items={TABS} value={tab} onChange={setTab} counts={{ saved: saved.length }} className="hidden gap-1 md:grid" itemClass="w-full gap-3 rounded-[1.25rem] px-4 font-semibold" onClass="text-[#20270c]" offClass="text-secondary hover:text-foreground" markClass="rounded-[1.25rem] bg-[#dfe8b8] [corner-shape:squircle]" />
          <div className="hidden min-h-0 flex-1 flex-col md:flex"><div className="flex items-center justify-between pl-4"><h2 className="text-sm text-secondary">Your talks</h2><button type="button" aria-label="New talk" onClick={blank} className={`grid size-11 place-items-center rounded-full ${tap}`}><Plus size={19} aria-hidden="true" /></button></div>
            <ul className="mt-1 grid content-start gap-1 overflow-y-auto">{talks.map((item) => <li key={item.id}><button type="button" aria-current={tab === "ask" && item.id === open ? "true" : undefined} onClick={() => pick(item.id)} className={`w-full truncate rounded-2xl px-4 py-2.5 text-left transition-colors duration-300 ${tap} ${tab === "ask" && item.id === open ? "bg-background font-semibold" : ""}`}>{item.name}</button></li>)}</ul></div>
          {tab === "ask" && <div className="flex items-center gap-2 md:hidden"><Chips label="Your talks" items={talks.map((item) => [item.id, item.name])} value={open} onChange={pick} className="mx-0! min-w-0 flex-1 px-0!" itemClass="rounded-full px-4 max-w-48 truncate" offClass="bg-background" /><button type="button" aria-label="New talk" onClick={blank} className={`grid size-11 shrink-0 place-items-center rounded-full bg-background ${tap}`}><Plus size={19} aria-hidden="true" /></button></div>}
        </header>
        <main className="min-h-0 flex-1"><motion.div key={tab + (tab === "ask" ? open : "")} initial={tab === "ask" && open === 1 ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="h-full"><Page {...app} /></motion.div></main>
      </div>
    </div></MotionConfig>
  );
}

/** Words arrive one after another, like someone writing. Screen readers get the whole sentence. */
const Written = ({ text, live, wait }) => !live ? text : <><span className="sr-only">{text}</span><span aria-hidden="true">{text.split(" ").map((word, index) => <motion.span key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, delay: wait + index * 0.035 }}>{word} </motion.span>)}</span></>;

function Turn({ turn, live, kept, keep }) {
  const [at, setAt] = useState(null);
  const top = useRef(null);
  useEffect(() => { if (live) top.current.scrollIntoView({ block: "start" }); }, [live]);
  // Each part waits until the one before it has been written.
  const waits = turn.parts.map((_, index) => 0.3 + turn.parts.slice(0, index).reduce((sum, [text]) => sum + text.split(" ").length * 0.035 + 0.25, 0));
  return (
    <article ref={top} className="border-b border-border py-8 last:border-0">
      <h2 className={title}>{turn.q}</h2>
      {turn.miss && <p className={`mt-5 max-w-xl p-5 text-lg leading-relaxed ${pale} ${soft}`}>{turn.miss}</p>}
      <ol className="mt-5 grid gap-5">{turn.parts.map(([text, file, page, quote], index) => <li key={quote} onMouseEnter={() => setAt(index)} onMouseLeave={() => setAt(null)} className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-10">
        <p className="max-w-2xl text-lg leading-relaxed md:text-xl md:leading-relaxed"><Written text={text} live={live} wait={waits[index]} /></p>
        <motion.blockquote initial={live ? { opacity: 0, x: 24 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: live ? waits[index] + 0.4 : 0, ease: EASE }} className={`rounded-[1.25rem] px-4 py-3 text-sm leading-relaxed transition-colors duration-300 [corner-shape:squircle] ${at === index ? pale : "bg-muted"}`}><p>“{quote}”</p><footer className="mt-1.5 font-semibold">{FILES[file][0]}, page {page}</footer></motion.blockquote>
      </li>)}</ol>
      {!turn.miss && <button type="button" aria-pressed={kept} onClick={() => keep(turn.id)} className={`mt-5 flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-300 ${tap} ${kept ? pale : "bg-muted"}`}><Bookmark size={17} aria-hidden="true" className={kept ? "fill-current" : ""} />{kept ? "Saved" : "Save answer"}</button>}
    </article>
  );
}

function Ask({ talk, off, saved, keep, ask, fresh }) {
  const [text, setText] = useState("");
  const asked = talk.turns.map((turn) => turn.q);
  const more = KNOWN.filter(({ q }) => !asked.includes(q));
  const on = Object.keys(FILES).length - off.length;
  return (
    <div className="flex h-full flex-col">
      <div tabIndex={0} role="log" aria-label="Questions and answers" className="min-h-0 flex-1 overflow-y-auto px-5 -outline-offset-2 md:px-10"><div className="mx-auto w-full max-w-5xl">{talk.turns.length ? talk.turns.map((turn) => <Turn key={turn.id} turn={turn} live={turn.id === fresh} kept={saved.includes(turn.id)} keep={keep} />) : <h2 className={`${title} max-w-xl py-10`}>Ask your files anything. Every answer shows its page.</h2>}</div></div>
      <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-10 md:pb-7"><div className="mx-auto max-w-5xl">
        {more.length > 0 && <div role="group" aria-label="Try asking" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1.5 [scrollbar-width:none]">{more.map(({ q }) => <button key={q} type="button" onClick={() => ask(q)} className={`min-h-11 shrink-0 rounded-full border border-border px-4 text-sm font-semibold ${tap}`}>{q}</button>)}</div>}
        <form onSubmit={(event) => { event.preventDefault(); if (!text.trim()) return; ask(text.trim()); setText(""); }} className="mt-2 flex items-center gap-2"><Input label="Your question" labelClassName="sr-only" placeholder={`Ask ${on} ${on === 1 ? "file" : "files"}`} value={text} maxLength={120} onChange={(event) => setText(event.target.value)} size="lg" wrapperClassName="min-w-0 flex-1" /><Button type="submit" size="lg" aria-label="Ask" className="size-13 shrink-0 rounded-full! p-0!" disabled={!text.trim()} icon={<ArrowUp size={21} aria-hidden="true" />} /></form>
      </div></div>
    </div>
  );
}

function FilesPage({ off, setOff, turns }) {
  const used = (id) => turns.reduce((sum, turn) => sum + turn.parts.filter(([, file]) => file === id).length, 0);
  const pages = Object.entries(FILES).reduce((sum, [id, [, count]]) => sum + (off.includes(id) ? 0 : count), 0);
  return (
    <div className="h-full overflow-y-auto px-5 py-9 md:px-10"><div className="mx-auto max-w-5xl">
      <h2 aria-live="polite" className={title}>Answers come from {pages} pages</h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">{Object.entries(FILES).map(([id, [name, count]], order) => { const on = !off.includes(id); return <li key={id}><Rise order={order} className={`flex min-h-52 flex-col lg:min-h-72 justify-between p-6 transition-colors duration-300 ${soft} ${on ? pale : "bg-muted"}`}><div className="flex items-start justify-between"><FileText size={34} strokeWidth={1.5} aria-hidden="true" /><Flip label={`Use ${name}`} on={on} onChange={() => setOff(on ? [...off, id] : off.filter((item) => item !== id))} track="bg-[#4a5a16]" /></div><div><h3 className="text-2xl font-semibold tracking-[-0.03em]">{name}</h3><p className="mt-1">{count} pages, quoted {used(id)} {used(id) === 1 ? "time" : "times"}</p></div></Rise></li>; })}</ul>
    </div></div>
  );
}

function Saved({ turns, saved, keep }) {
  const list = turns.filter(({ id }) => saved.includes(id));
  return (
    <div className="h-full overflow-y-auto px-5 py-9 md:px-10"><div className="mx-auto max-w-5xl">
      <h2 aria-live="polite" className={title}>{list.length ? `${list.length} ${list.length === 1 ? "answer" : "answers"} worth keeping` : "Nothing saved yet"}</h2>
      <ul className="mt-8 grid gap-4"><AnimatePresence initial={false} mode="popLayout">{list.map((turn) => <motion.li key={turn.id} layout exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.3, ease: EASE }} className={`grid gap-5 bg-muted p-6 md:grid-cols-[16rem_minmax(0,1fr)_auto] md:p-8 ${soft}`}><h3 className="text-xl font-semibold leading-tight tracking-tight">{turn.q}</h3><div className="grid gap-2 leading-relaxed">{turn.parts.map(([text]) => <p key={text}>{text}</p>)}</div><button type="button" aria-label={`Remove ${turn.q}`} onClick={() => keep(turn.id)} className={`grid size-11 place-items-center rounded-full bg-background ${tap}`}><Bookmark size={18} aria-hidden="true" className="fill-current" /></button></motion.li>)}</AnimatePresence></ul>
      {!list.length && <p className="text-lg text-secondary">Press Save under any answer and it waits for you here.</p>}
    </div></div>
  );
}

const PAGES = { ask: Ask, files: FilesPage, saved: Saved };
