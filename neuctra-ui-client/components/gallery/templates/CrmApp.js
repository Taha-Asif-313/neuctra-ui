"use client";

import { useEffect, useState } from "react";
import { Public_Sans } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { ArrowRight, Check, Columns3, House, Mic, MicOff, Phone, PhoneOff, Search, Target, UsersRound, Volume2 } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, euro, Face, Rise } from "./dashboardKit";
import { Back, Bars, Chips, Phones, photo, Ring, soft, Tabs, tap, View } from "./phoneKit";

const font = Public_Sans({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[1.875rem] font-bold leading-[1.1] tracking-[-0.04em]";
const pale = "bg-[#cdd6f7] text-[#151b36]";

const SCREENS = [["today", "Today"], ["people", "People"], ["person", "One person"], ["call", "On a call"], ["deals", "Deals"], ["numbers", "Numbers"]];
const TABS = [["today", "Today", House], ["people", "People", UsersRound], ["deals", "Deals", Columns3], ["numbers", "Numbers", Target]];
const STAGES = ["New", "Talking", "Offer sent", "Won"];
// How likely each stage is to close. Used for the forecast.
const ODDS = [0.1, 0.35, 0.7, 1];
const GOAL = 60000;
const PEOPLE = {
  marit: { name: "Marit de Wit", role: "Owner, Wit Bakeries", face: "person-3", notes: [["Monday", "Opening a third shop in September. Wants ovens on a lease."], ["2 June", "Met at the food fair in Utrecht."]] },
  yusuf: { name: "Yusuf Aydin", role: "Buyer, Kade Hotels", face: "person-2", notes: [["Yesterday", "Asked for the offer to be split per hotel."]] },
  peter: { name: "Peter Lund", role: "Head of kitchens, Lund & Co", face: "calm-peter", notes: [["Friday", "Happy with the test week. Signing on Thursday."]] },
  sara: { name: "Sara Nowak", role: "Founder, Soup Room", face: "person-1", notes: [["9 June", "Found us through Marit."]] },
  omar: { name: "Omar Haddad", role: "Chef, Haddad Catering", face: "calm-omar", notes: [["5 June", "Needs a van fitted out before August."]] },
};
const DEALS = [
  { id: 1, name: "Ovens for shop three", who: "marit", worth: 18400, stage: 1 }, { id: 2, name: "Kitchens, four hotels", who: "yusuf", worth: 42000, stage: 2 },
  { id: 3, name: "Main kitchen refit", who: "peter", worth: 27500, stage: 3 }, { id: 4, name: "Soup kettles", who: "sara", worth: 3200, stage: 0 },
  { id: 5, name: "Catering van", who: "omar", worth: 15800, stage: 1 }, { id: 6, name: "Yearly service", who: "peter", worth: 4800, stage: 0 },
];
const TASKS = [["Call Marit about the lease", "marit", "10:00"], ["Send Yusuf the split offer", "yusuf", "11:30"], ["Thank Peter for the test week", "peter", "14:00"], ["Book a visit with Sara", "sara", "16:15"]];

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export default function CrmApp() {
  const [people, setPeople] = useState(PEOPLE);
  const [who, setWho] = useState("marit");
  const [deals, setDeals] = useState(DEALS);
  const [done, setDone] = useState([2]);
  const [call, setCall] = useState({ on: true, seconds: 74, muted: false, loud: false });

  useEffect(() => {
    if (!call.on) return undefined;
    const timer = setTimeout(() => setCall({ ...call, seconds: call.seconds + 1 }), 1000);
    return () => clearTimeout(timer);
  }, [call]);

  const note = (id, text) => setPeople({ ...people, [id]: { ...people[id], notes: [["Just now", text], ...people[id].notes] } });
  const app = {
    people, who, setWho, deals, done, call, setCall, note,
    tick: (index) => setDone(done.includes(index) ? done.filter((item) => item !== index) : [...done, index]),
    move: (id) => setDeals(deals.map((deal) => (deal.id === id ? { ...deal, stage: Math.min(3, deal.stage + 1) } : deal))),
    ring: (id) => { setWho(id); setCall({ on: true, seconds: 0, muted: false, loud: false }); },
  };
  return (
    <div className={font.className}>
      <Theme light={["#2f3f94", "#2f3f94", "#ffffff", "#151b36", "#535b7c", "#f0f2fb", "#ffffff", "#dbe0f1"]} dark={["#4a5fc7", "#b4c2ff", "#0b0e1b", "#eff1fb", "#abb3d0", "#1c2138", "#131728", "#2c3353"]} />
      <Phones
        name="Warmline"
        screens={SCREENS}
        className="bg-background text-[#151b36] md:bg-[#cdd6f7]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => !["person", "call"].includes(phone.id) && <Tabs app={phone} items={TABS} className="grid grid-cols-4 gap-1 bg-background px-4 pt-2" itemClass="min-h-15 flex-col justify-center gap-1 rounded-[1.25rem] text-xs font-semibold" onClass="text-[#151b36]" offClass="text-secondary" markClass="rounded-[1.25rem] bg-[#cdd6f7] [corner-shape:squircle]" />}
      />
    </div>
  );
}

const Person = ({ person, children }) => <><Face src={photo(person.face)} size="lg" /><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{person.name}</b><span className="block truncate text-sm text-secondary">{person.role}</span></span>{children}</>;

function Today({ people, done, tick, ring, deals, go }) {
  const next = TASKS.findIndex((_, index) => !done.includes(index));
  const left = TASKS.length - done.length;
  const open = deals.filter((deal) => deal.stage < 3);
  return (
    <View>
      <p className="text-sm text-secondary">Wednesday 11 June</p>
      <h2 aria-live="polite" className={title}>{left ? `${left} people to get back to` : "Everyone has heard from you"}</h2>
      {next >= 0 && <motion.div key={next} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }} className={`mt-5 p-5 ${pale} ${soft}`}><div className="flex items-start justify-between"><Face src={photo(people[TASKS[next][1]].face)} size="xl" /><span className="rounded-full bg-white px-3 py-1 text-sm font-semibold tabular-nums">{TASKS[next][2]}</span></div><h3 className="mt-4 text-xl font-bold leading-tight tracking-tight">{TASKS[next][0]}</h3><div className="mt-4 flex gap-2"><button type="button" onClick={() => { ring(TASKS[next][1]); go("call"); }} className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#2f3f94] font-semibold text-white ${tap}`}><Phone size={17} aria-hidden="true" />Call</button><button type="button" onClick={() => tick(next)} className={`min-h-12 flex-1 rounded-full bg-white font-semibold ${tap}`}>Done</button></div></motion.div>}
      <ul className="mt-4">{TASKS.map(([text, , time], index) => { const on = done.includes(index); return <li key={text}><button type="button" aria-pressed={on} onClick={() => tick(index)} className={`flex min-h-14 w-full items-center gap-3 rounded-2xl text-left ${tap}`}><span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300 ${on ? "border-primary bg-primary text-primary-foreground" : "border-secondary"}`}>{on && <Check size={15} />}</span><span className={`flex-1 ${on ? "text-secondary line-through" : "font-semibold"}`}>{text}</span><span className="text-sm tabular-nums text-secondary">{time}</span></button></li>; })}</ul>
      <button type="button" onClick={() => go("deals")} className={`mt-4 flex w-full items-center justify-between bg-muted p-5 text-left ${soft} ${tap}`}><span><span className="block text-sm text-secondary">{open.length} open deals</span><b className="text-2xl font-bold tracking-tight">{euro(open.reduce((sum, deal) => sum + deal.worth, 0))}</b></span><ArrowRight size={20} aria-hidden="true" /></button>
    </View>
  );
}

function People({ people, setWho, ring, go }) {
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const found = Object.entries(people).filter(([, person]) => `${person.name} ${person.role}`.toLowerCase().includes(words));
  return (
    <View>
      <h2 className={title}>People</h2>
      <Input type="search" label="Search people" labelClassName="sr-only" placeholder="Name or company" value={query} onChange={(event) => setQuery(event.target.value)} size="lg" prefixIcon={Search} wrapperClassName="mt-4" />
      <ul className="mt-4 grid gap-2">{found.map(([id, person], order) => <li key={id} className="min-w-0"><Rise order={order} className="flex items-center rounded-[1.75rem] bg-muted pr-2 [corner-shape:squircle]"><button type="button" onClick={() => { setWho(id); go("person"); }} className={`flex min-w-0 flex-1 items-center gap-3 rounded-[1.75rem] p-3 text-left ${tap}`}><Person person={person} /></button><button type="button" aria-label={`Call ${person.name}`} onClick={() => { ring(id); go("call"); }} className={`grid size-11 shrink-0 place-items-center rounded-full bg-background ${tap}`}><Phone size={18} aria-hidden="true" /></button></Rise></li>)}</ul>
      {!found.length && <p role="status" className="mt-5 text-secondary">Nobody here matches “{query}”.</p>}
    </View>
  );
}

function OnePerson({ people, who, deals, note, ring, go }) {
  const person = people[who];
  const [text, setText] = useState("");
  const theirs = deals.filter((deal) => deal.who === who);
  return (
    <View flush>
      <div className={`rounded-b-[2.25rem] px-5 pb-6 pt-5 [corner-shape:squircle] md:pt-12 ${pale}`}>
        <Back label="Back to people" onClick={() => go("people")} className="bg-white text-[#151b36]" />
        <div className="mt-4 flex items-end gap-4"><img src={photo(person.face)} alt={person.name} className={`size-28 object-cover ${soft}`} /><div className="pb-1"><h2 className="text-2xl font-bold leading-tight tracking-tight">{person.name}</h2><p className="mt-1 text-sm">{person.role}</p></div></div>
        <button type="button" onClick={() => { ring(who); go("call"); }} className={`mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#2f3f94] font-semibold text-white ${tap}`}><Phone size={17} aria-hidden="true" />Call {person.name.split(" ")[0]}</button>
      </div>
      <div className="px-5 pt-5">
        <h3 className="font-bold">Deals</h3>
        <ul className="mt-2 divide-y divide-border">{theirs.map((deal) => <li key={deal.id} className="flex items-center justify-between gap-3 py-3"><span><b className="block font-semibold">{deal.name}</b><span className="text-sm text-secondary">{STAGES[deal.stage]}</span></span><span className="font-semibold tabular-nums">{euro(deal.worth)}</span></li>)}</ul>
        <h3 className="mt-5 font-bold">Notes</h3>
        <form onSubmit={(event) => { event.preventDefault(); if (text.trim()) { note(who, text.trim()); setText(""); } }} className="mt-2 flex items-end gap-2"><Input label="New note" labelClassName="sr-only" placeholder="Write a note" value={text} onChange={(event) => setText(event.target.value)} size="lg" wrapperClassName="flex-1" /><Button type="submit" size="lg" disabled={!text.trim()}>Add</Button></form>
        <ul className="mt-3 grid gap-2"><AnimatePresence initial={false}>{person.notes.map(([when, words]) => <motion.li key={words + when} layout initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="rounded-3xl bg-muted p-4"><span className="text-sm text-secondary">{when}</span><p className="mt-0.5">{words}</p></motion.li>)}</AnimatePresence></ul>
      </div>
    </View>
  );
}

function Call({ people, who, call, setCall, note, go }) {
  const person = people[who];
  const [text, setText] = useState("");
  const end = () => { setCall({ ...call, on: false }); if (text.trim()) note(who, text.trim()); go("person"); };
  return (
    <View flush className="flex flex-col bg-[#151b36] pb-0! text-white">
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-6 text-center md:pt-16">
        <div className="relative grid size-44 place-items-center">{call.on && [0, 1].map((ring) => <motion.span key={ring} aria-hidden="true" initial={{ scale: 0.8, opacity: 0.7 }} animate={{ scale: 1.25, opacity: 0 }} transition={{ duration: 2.4, delay: ring * 1.2, repeat: Infinity, ease: "easeOut" }} className="absolute inset-0 rounded-full border-2 border-[#cdd6f7] motion-reduce:hidden" />)}<img src={photo(person.face)} alt="" className="size-36 rounded-full object-cover" /></div>
        <h2 className="mt-4 text-3xl font-bold tracking-[-0.04em]">{person.name}</h2>
        <p role="timer" aria-label="Call length" className="mt-1 text-lg tabular-nums text-[#cdd6f7]">{clock(call.seconds)}</p>
        <div className="mt-6 flex gap-4">{[["muted", "Mute", call.muted ? MicOff : Mic], ["loud", "Speaker", Volume2]].map(([key, name, Icon]) => <button key={key} type="button" aria-label={name} aria-pressed={call[key]} onClick={() => setCall({ ...call, [key]: !call[key] })} className={`grid size-16 place-items-center rounded-full transition-colors duration-300 focus-visible:outline-white! ${tap} ${call[key] ? "bg-white text-[#151b36]" : "bg-white/15"}`}><Icon size={23} aria-hidden="true" /></button>)}<button type="button" aria-label="End call" onClick={end} className={`grid size-16 place-items-center rounded-full bg-[#c4283a] focus-visible:outline-white! ${tap}`}><PhoneOff size={23} aria-hidden="true" /></button></div>
      </div>
      <div className="rounded-t-[2.25rem] bg-background px-5 pb-6 pt-5 text-foreground [corner-shape:squircle]"><Input type="textarea" label="Note for this call" placeholder="What did they say?" rows={3} value={text} onChange={(event) => setText(event.target.value)} /><p className="mt-2 text-sm text-secondary">Saved to {person.name.split(" ")[0]} when you hang up.</p></div>
    </View>
  );
}

function Deals({ deals, people, move }) {
  const [stage, setStage] = useState(1);
  const shown = deals.filter((deal) => deal.stage === stage);
  return (
    <View>
      <h2 className={title}>{STAGES[stage]}: <Count value={shown.reduce((sum, deal) => sum + deal.worth, 0)} format={euro} /></h2>
      <div role="group" aria-label="Stage" className="mt-5 grid grid-cols-4 gap-1.5">{STAGES.map((name, index) => <button key={name} type="button" aria-pressed={stage === index} onClick={() => setStage(index)} className={`flex min-h-20 flex-col justify-between rounded-[1.25rem] p-3 text-left text-xs font-semibold transition-colors duration-300 [corner-shape:squircle] ${tap} ${stage === index ? "bg-primary text-primary-foreground" : "bg-muted"}`}><b className="text-xl font-bold tabular-nums">{deals.filter((deal) => deal.stage === index).length}</b>{name}</button>)}</div>
      <ul className="mt-5 grid gap-3"><AnimatePresence initial={false} mode="popLayout">{shown.map((deal) => <motion.li key={deal.id} layout initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 80 }} transition={{ duration: 0.35, ease: EASE }} className={`p-5 ${pale} ${soft}`}><div className="flex items-center gap-3"><Face src={photo(people[deal.who].face)} size="md" /><span className="text-sm">{people[deal.who].name}</span></div><h3 className="mt-3 text-lg font-bold leading-tight tracking-tight">{deal.name}</h3><div className="mt-4 flex items-center justify-between gap-2"><b className="text-2xl font-bold tracking-tight">{euro(deal.worth)}</b>{stage < 3 ? <button type="button" aria-label={`Move ${deal.name} to ${STAGES[stage + 1]}`} onClick={() => move(deal.id)} className={`flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold ${tap}`}>{STAGES[stage + 1]}<ArrowRight size={16} aria-hidden="true" /></button> : <span className="flex items-center gap-1.5 text-sm font-semibold"><Check size={17} aria-hidden="true" />Won</span>}</div></motion.li>)}</AnimatePresence></ul>
      {!shown.length && <p role="status" className="mt-5 text-secondary">No deals here right now.</p>}
    </View>
  );
}

function Numbers({ deals }) {
  const [span, setSpan] = useState("month");
  const [at, setAt] = useState(3);
  const sum = (stage) => deals.filter((deal) => deal.stage === stage).reduce((total, deal) => total + deal.worth, 0);
  const won = sum(3);
  const likely = STAGES.reduce((total, _, stage) => total + sum(stage) * ODDS[stage], 0);
  const past = span === "month" ? [["Mar", 38200], ["Apr", 51400], ["May", 44900], ["Jun", won]] : [["Q3", 118000], ["Q4", 142500], ["Q1", 126300], ["Q2", 96300 + won]];
  return (
    <View>
      <h2 className={title}>How June is going</h2>
      <div className={`mt-5 flex items-center gap-5 p-5 ${pale} ${soft}`}><Ring value={won} max={GOAL} className="size-28" track="stroke-white" line="stroke-[#2f3f94]"><b className="text-2xl font-bold tabular-nums">{Math.round((won / GOAL) * 100)}%</b></Ring><p><span className="text-sm">Won of {euro(GOAL)}</span><b className="mt-1 block text-3xl font-bold tracking-[-0.045em]"><Count value={won} format={euro} /></b></p></div>
      <p className="mt-3 flex items-center justify-between rounded-[1.75rem] bg-muted px-5 py-4"><span>Likely by month end</span><b className="text-lg font-bold"><Count value={likely} format={euro} /></b></p>
      <Chips label="Period" items={[["month", "By month"], ["quarter", "By quarter"]]} value={span} onChange={setSpan} className="mt-5" />
      <p aria-live="polite" className="mb-3 mt-4 text-2xl font-bold tracking-tight">{euro(past[at][1])} <span className="text-sm font-normal tracking-normal text-secondary">won in {past[at][0]}</span></p>
      <Bars label="Won per period" data={past} value={at} onChange={setAt} format={euro} className="h-40" />
    </View>
  );
}

const PAGES = { today: Today, people: People, person: OnePerson, call: Call, deals: Deals, numbers: Numbers };
