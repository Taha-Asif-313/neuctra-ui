"use client";

import { useEffect, useRef, useState } from "react";
import { Commissioner } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { ArrowLeft, ChartNoAxesColumn, Check, Inbox, MessageSquareQuote, Search, Send } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Face, NavButtons, Rise } from "./dashboardKit";
import { Bars, Chips, photo, Ring, soft, tap } from "./phoneKit";

const font = Commissioner({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-bold leading-[1.08] tracking-[-0.035em] md:text-4xl";
const lime = "bg-[#d9f26b] text-[#10241b]";

const TABS = [["inbox", "Inbox", Inbox], ["answers", "Saved answers", MessageSquareQuote], ["numbers", "Numbers", ChartNoAxesColumn]];
const TEAM = { mina: ["Mina", "person-6"], tom: ["Tom", "calm-tom"], dev: ["Dev", "person-2"] };
const START = [
  { id: 1, who: "Hanna Roos", face: "person-3", at: "Roos Interiors", plan: "Studio, €49 a month", since: "March 2024", subject: "Invoice shows the old address", tag: "Billing", wait: 12, owner: "mina", state: "open", talk: [["them", "Hi, we moved in May but the June invoice still has our old address. Can you change it? Our accountant needs it by Friday."]] },
  { id: 2, who: "Omar Haddad", face: "calm-omar", at: "Haddad Catering", plan: "Team, €99 a month", since: "January 2023", subject: "Can two people edit the same menu?", tag: "How to", wait: 26, owner: "tom", state: "open", talk: [["them", "My brother and I both work on the menu. Yesterday his changes replaced mine."], ["us", "That should not happen. Were you both online?"], ["them", "He was on the train, so probably not."]] },
  { id: 3, who: "Sara Nowak", face: "person-1", at: "Soup Room", plan: "Starter, free", since: "June 2026", subject: "Export stops at 500 rows", tag: "Bug", wait: 41, owner: "dev", state: "open", talk: [["them", "I tried three times. The file always ends at row 500 and I have 812 customers."]] },
  { id: 4, who: "Peter Lund", face: "calm-peter", at: "Lund & Co", plan: "Team, €99 a month", since: "October 2022", subject: "Adding our second office", tag: "How to", wait: 0, owner: "mina", state: "waiting", talk: [["them", "We are opening in Aarhus. Do we need a second account?"], ["us", "No, one account covers both. Which date do you open? I will set it up the day before."]] },
  { id: 5, who: "Yusuf Aydin", face: "person-2", at: "Kade Hotels", plan: "Company, €340 a month", since: "February 2025", subject: "Sign-in code never arrives", tag: "Bug", wait: 0, owner: "dev", state: "solved", talk: [["them", "The code email does not come through."], ["us", "Your mail filter held it back. I sent your IT team the address to allow."], ["them", "Works now, thank you!"]] },
];
const ANSWERS = [
  { id: 1, name: "Changing an address", text: "I changed the address on your account and sent the invoice again. It should be in your inbox now.", used: 64 },
  { id: 2, name: "Working offline", text: "Changes made offline are saved when you are back online. Turn on “Ask before replacing” in Settings and nothing gets lost.", used: 38 },
  { id: 3, name: "We found the bug", text: "Thank you for the clear steps. We found the cause and a fix goes out today. I will write as soon as it is live.", used: 91 },
];
const HOURS = [["9", 14], ["10", 22], ["11", 31], ["12", 18], ["13", 12], ["14", 27], ["15", 24], ["16", 16]];

export default function SupportDesk() {
  const [tab, setTab] = useState("inbox");
  const [tickets, setTickets] = useState(START);
  const [open, setOpen] = useState(1);
  const [answers, setAnswers] = useState(ANSWERS);
  const change = (id, next) => setTickets(tickets.map((ticket) => (ticket.id === id ? { ...ticket, ...next } : ticket)));
  const counts = { inbox: tickets.filter((ticket) => ticket.state === "open").length };
  const app = { tickets, open, setOpen, answers, setAnswers, change };
  const Page = PAGES[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#0d6b4a", "#0d6b4a", "#ffffff", "#10241b", "#4d6158", "#eff5f1", "#ffffff", "#d8e4dc"]} dark={["#178560", "#d9f26b", "#0a1410", "#ecf5f0", "#a6bab0", "#17261f", "#101c17", "#273a31"]} />
      <div className="flex h-dvh min-h-[36rem] flex-col bg-[#0b3d2c] text-foreground">
        <header className="flex items-end gap-6 px-3 pt-3 md:px-5 md:pt-4">
          <h1 className="sr-only text-xl font-bold tracking-tight text-white lg:not-sr-only lg:pb-3!">Pillarbox</h1>
          <NavButtons label="Main" name="folders" items={TABS} value={tab} onChange={setTab} counts={counts} className="flex min-w-0 flex-1 gap-1" itemClass="min-w-0 flex-1 justify-center gap-2 rounded-t-[1.25rem] px-3 pb-3.5 pt-3 text-sm font-semibold focus-visible:outline-[#d9f26b]! md:flex-none md:px-6 [&>span:not([aria-hidden])]:truncate [&>b]:bg-[#d9f26b]! [&>b]:text-[#10241b]! [&>b]:ml-0 max-md:[&>svg]:hidden" onClass="text-foreground" offClass="text-white" markClass="rounded-t-[1.25rem] bg-background" iconSize={18} />
          <div className="hidden items-center gap-3 pb-2.5 text-sm text-white md:flex">{Object.values(TEAM).map(([name, face]) => <Face key={name} src={photo(face)} size="sm" />)}<span>3 on shift</span></div>
        </header>
        <main className="min-h-0 flex-1 overflow-hidden rounded-t-[1.75rem] bg-background md:mx-2.5"><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} className="h-full"><Page {...app} /></motion.div></main>
      </div>
    </div></MotionConfig>
  );
}

function InboxPage({ tickets, open, setOpen, answers, setAnswers, change }) {
  const [state, setState] = useState("open");
  const [query, setQuery] = useState("");
  const [reading, setReading] = useState(false);
  const words = query.trim().toLowerCase();
  const shown = tickets.filter((ticket) => ticket.state === state && `${ticket.who} ${ticket.subject} ${ticket.at}`.toLowerCase().includes(words));
  const ticket = tickets.find(({ id }) => id === open);
  const send = (text, solved) => {
    change(open, { talk: [...ticket.talk, ["us", text]], state: solved ? "solved" : "waiting", wait: 0 });
    const next = tickets.find(({ id, state: now }) => id !== open && now === "open");
    if (solved && next) setOpen(next.id);
  };
  return (
    <div className="grid h-full md:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)_19rem]">
      <section aria-label="Messages" className={`min-h-0 overflow-y-auto border-border px-4 pb-8 pt-5 md:block md:border-r ${reading ? "hidden" : ""}`}>
        <h2 className="px-1 text-2xl font-bold tracking-tight">{shown.length ? `${shown.length} ${{ open: "to answer", waiting: "waiting on them", solved: "solved" }[state]}` : "Nothing here"}</h2>
        <Input type="search" label="Search messages" labelClassName="sr-only" placeholder="Name, company or subject" value={query} onChange={(event) => setQuery(event.target.value)} prefixIcon={Search} wrapperClassName="mt-3" />
        <Chips label="Show" items={[["open", "Open"], ["waiting", "Waiting"], ["solved", "Solved"]]} value={state} onChange={setState} className="mx-0! mt-2 px-0!" />
        <ul className="mt-3 grid grid-cols-1 gap-1.5"><AnimatePresence initial={false} mode="popLayout">{shown.map((item) => <motion.li key={item.id} layout exit={{ opacity: 0, x: 50 }} transition={{ duration: 0.3, ease: EASE }}><button type="button" aria-current={item.id === open ? "true" : undefined} onClick={() => { setOpen(item.id); setReading(true); }} className={`flex w-full items-start gap-3 rounded-[1.5rem] p-3.5 text-left transition-colors duration-300 [corner-shape:squircle] ${tap} ${item.id === open ? lime : "hover:bg-muted"}`}><Face src={photo(item.face)} size="md" /><span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><b className="truncate font-semibold">{item.who}</b>{item.wait > 0 && <span className="shrink-0 text-sm tabular-nums">{item.wait} min</span>}</span><span className="block truncate">{item.subject}</span><span className="text-sm">{item.tag}</span></span></button></motion.li>)}</AnimatePresence></ul>
      </section>
      <Thread key={open} ticket={ticket} answers={answers} send={send} reopen={() => change(open, { state: "open" })} used={(id) => setAnswers(answers.map((answer) => (answer.id === id ? { ...answer, used: answer.used + 1 } : answer)))} className={reading ? "flex" : "hidden md:flex"} onBack={() => setReading(false)} />
      <aside aria-label="Customer" className="hidden min-h-0 overflow-y-auto border-l border-border p-5 xl:block">
        <img src={photo(ticket.face)} alt="" className={`aspect-square w-full object-cover ${soft}`} />
        <h2 className="mt-4 text-xl font-bold tracking-tight">{ticket.who}</h2><p className="text-secondary">{ticket.at}</p>
        <dl className="mt-4 grid gap-3">{[["Plan", ticket.plan], ["Customer since", ticket.since]].map(([name, value]) => <div key={name}><dt className="text-sm text-secondary">{name}</dt><dd className="font-semibold">{value}</dd></div>)}</dl>
        <h3 className="mt-6 text-sm text-secondary">Who answers</h3>
        <div role="group" aria-label="Who answers" className="mt-2 grid gap-1">{Object.entries(TEAM).map(([id, [name, face]]) => <button key={id} type="button" aria-pressed={ticket.owner === id} onClick={() => change(open, { owner: id })} className={`flex min-h-12 items-center gap-3 rounded-2xl px-2 font-semibold transition-colors duration-300 ${tap} ${ticket.owner === id ? "bg-muted" : ""}`}><Face src={photo(face)} size="sm" /><span className="flex-1 text-left">{name}</span>{ticket.owner === id && <Check size={18} aria-hidden="true" />}</button>)}</div>
      </aside>
    </div>
  );
}

function Thread({ ticket, answers, send, reopen, used, className, onBack }) {
  const [text, setText] = useState("");
  const box = useRef(null);
  const count = ticket.talk.length;
  useEffect(() => { box.current.scrollTo({ top: box.current.scrollHeight }); }, [count]);
  const post = (solved) => { send(text.trim(), solved); setText(""); };
  return (
    <section aria-label={`Talk with ${ticket.who}`} className={`min-h-0 flex-col ${className}`}>
      <header className="flex items-center gap-3 border-b border-border px-4 py-4 md:px-6"><button type="button" aria-label="Back to messages" onClick={onBack} className={`grid size-11 shrink-0 place-items-center rounded-full bg-muted md:hidden ${tap}`}><ArrowLeft size={20} aria-hidden="true" /></button><div className="min-w-0"><h2 className="truncate text-xl font-bold tracking-tight md:text-2xl">{ticket.subject}</h2><p role="status" className="text-sm text-secondary">{ticket.who}, {{ open: `waiting ${ticket.wait} minutes`, waiting: "we answered", solved: "solved" }[ticket.state]}</p></div></header>
      <div ref={box} tabIndex={0} role="log" aria-label="Messages in this talk" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-6 -outline-offset-2 md:px-6">{ticket.talk.map(([from, words], index) => <motion.p key={index} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className={`max-w-[34rem] rounded-[1.5rem] px-5 py-3.5 leading-relaxed ${from === "us" ? "self-end rounded-br-md bg-primary text-primary-foreground" : "self-start rounded-bl-md bg-muted"}`}>{words}</motion.p>)}</div>
      {ticket.state === "solved" ? <div className={`m-4 flex items-center justify-between gap-3 p-5 ${lime} ${soft}`}><p className="flex items-center gap-2 font-semibold"><Check size={20} aria-hidden="true" />Solved</p><button type="button" onClick={reopen} className={`min-h-11 rounded-full bg-white px-5 font-semibold ${tap}`}>Open again</button></div> : (
        <div className="border-t border-border px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 md:px-6">
          <div role="group" aria-label="Saved answers" className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]">{answers.map((answer) => <button key={answer.id} type="button" onClick={() => { setText(answer.text); used(answer.id); }} className={`min-h-10 shrink-0 rounded-full bg-muted px-4 text-sm font-semibold ${tap}`}>{answer.name}</button>)}</div>
          <Input type="textarea" label="Your answer" labelClassName="sr-only" placeholder={`Write to ${ticket.who.split(" ")[0]}`} rows={3} value={text} onChange={(event) => setText(event.target.value)} wrapperClassName="mt-2" />
          <div className="mt-3 flex justify-end gap-2"><Button variant="outline" size="lg" className="rounded-full!" disabled={!text.trim()} onClick={() => post(true)}>Send and solve</Button><Button size="lg" className="rounded-full!" disabled={!text.trim()} iconAfter={<Send size={17} aria-hidden="true" />} onClick={() => post(false)}>Send</Button></div>
        </div>
      )}
    </section>
  );
}

function AnswersPage({ answers, setAnswers }) {
  const [at, setAt] = useState(1);
  const answer = answers.find(({ id }) => id === at);
  const edit = (next) => setAnswers(answers.map((item) => (item.id === at ? { ...item, ...next } : item)));
  const add = () => { const id = Math.max(...answers.map((item) => item.id)) + 1; setAnswers([...answers, { id, name: "New answer", text: "", used: 0 }]); setAt(id); };
  return (
    <div className="mx-auto h-full max-w-6xl overflow-y-auto px-5 pb-16 pt-8 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className={title}>{answers.length} answers, ready to send</h2><Button size="lg" className="rounded-full!" onClick={add}>New answer</Button></div>
      <div className="mt-7 grid gap-6 md:grid-cols-[18rem_minmax(0,1fr)]">
        <ul className="grid content-start gap-2">{answers.map((item, order) => <li key={item.id}><Rise order={order}><button type="button" aria-pressed={item.id === at} onClick={() => setAt(item.id)} className={`w-full p-5 text-left transition-colors duration-300 ${soft} ${tap} ${item.id === at ? lime : "bg-muted"}`}><b className="block font-semibold">{item.name}</b><span className="text-sm">Sent {item.used} times</span></button></Rise></li>)}</ul>
        <div className={`border border-border p-5 md:p-7 ${soft}`}>
          <Input label="Name" value={answer.name} onChange={(event) => edit({ name: event.target.value })} size="lg" />
          <Input type="textarea" label="Answer" rows={9} value={answer.text} onChange={(event) => edit({ text: event.target.value })} wrapperClassName="mt-5" />
          <h3 className="mt-6 text-sm font-semibold">What Hanna sees</h3><p className="mt-2 max-w-md rounded-[1.5rem] rounded-br-md bg-primary px-5 py-3.5 leading-relaxed text-primary-foreground">Hi Hanna, {answer.text || "…"}</p>
        </div>
      </div>
    </div>
  );
}

function NumbersPage({ tickets }) {
  const [hour, setHour] = useState(2);
  const solved = 37 + tickets.filter((ticket) => ticket.state === "solved").length;
  return (
    <div className="mx-auto h-full max-w-6xl overflow-y-auto px-5 pb-16 pt-8 md:px-8">
      <h2 className={title}>Most people hear back in nine minutes</h2>
      <div className="mt-7 grid gap-4 lg:grid-cols-3">
        <Rise className={`p-6 lg:col-span-2 ${lime} ${soft}`}><p><b className="text-5xl font-bold tracking-tight"><Count value={HOURS[hour][1]} /></b><span className="ml-2">messages at {HOURS[hour][0]}:00</span></p><div className="mt-6"><Bars label="Messages per hour" data={HOURS} value={hour} onChange={setHour} format={(value) => `${value} messages`} className="h-52 md:h-80" onClass="bg-[#0b3d2c]" offClass="bg-white/70" /></div></Rise>
        <Rise order={1} className={`flex flex-col items-center justify-center gap-4 bg-muted p-6 ${soft}`}><Ring value={solved} max={50} className="size-44 md:size-60"><b className="block text-5xl font-bold tracking-tight"><Count value={solved} /></b><span className="text-sm">of 50</span></Ring><p className="font-semibold">Solved today</p></Rise>
        {Object.entries(TEAM).map(([id, [name, face]], order) => { const mine = tickets.filter((ticket) => ticket.owner === id && ticket.state === "open").length; return <Rise key={id} order={order + 2} className={`flex items-center gap-4 border border-border p-4 ${soft}`}><img src={photo(face)} alt="" className="size-24 rounded-[1.375rem] object-cover [corner-shape:squircle]" /><div><h3 className="text-lg font-bold">{name}</h3><p className="text-secondary">{mine ? `${mine} open` : "All answered"}</p></div></Rise>; })}
      </div>
    </div>
  );
}

const PAGES = { inbox: InboxPage, answers: AnswersPage, numbers: NumbersPage };
