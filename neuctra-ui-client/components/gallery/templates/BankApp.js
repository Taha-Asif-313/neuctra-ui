"use client";

import { useState } from "react";
import { Reddit_Sans } from "next/font/google";
import { Button, Progress, Slider } from "@neuctra/ui";
import { ChartPie, Check, CreditCard, Delete, Eye, EyeOff, House, PiggyBank, Plus, Send as SendIcon, ShoppingBasket, Snowflake, Ticket, Train, Zap } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, Face, Flip } from "./dashboardKit";
import { money, Phones, photo, Tabs, tap, View } from "./phoneKit";

const font = Reddit_Sans({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-bold leading-[1.08] tracking-[-0.035em]";
const pink = "bg-[#ffc4d6] text-[#10231a]";

const SCREENS = [["unlock", "Unlock"], ["home", "Home"], ["send", "Send"], ["card", "Card"], ["spending", "Spending"], ["pots", "Pots"]];
const TABS = [["home", "Home", House], ["send", "Send", SendIcon], ["card", "Card", CreditCard], ["spending", "Spending", ChartPie], ["pots", "Pots", PiggyBank]];
const PEOPLE = [["Ilse", "person-3"], ["Rafael", "person-4"], ["Noor", "person-1"], ["Dev", "person-2"], ["Opa Henk", "person-5"]];
const KINDS = { Groceries: [ShoppingBasket, "#1f7a45"], Home: [Zap, "#e0527e"], Travel: [Train, "#86c49f"], "Going out": [Ticket, "#f0a13a"], People: [SendIcon, "#7c8b83"] };
// Amounts are whole cents everywhere. What you spend is negative.
const START = [
  ["Today", "Market on the square", "Groceries", -2365], ["Today", "Train to Utrecht", "Travel", -940], ["Yesterday", "Salary, Studio Vonk", null, 284000], ["Yesterday", "Cinema Rialto", "Going out", -2450],
  ["23 October", "Electricity", "Home", -8420], ["22 October", "Corner grocer", "Groceries", -5180], ["21 October", "Bike repair", "Travel", -4500], ["18 October", "Dinner with Noor", "Going out", -3875],
];
const POTS = [["Lisbon in spring", 42000, 90000, "Four days, two people"], ["New bike", 61500, 75000, "The green one"], ["Rainy day", 120000, 200000, "Do not touch"]];

export default function BankApp() {
  const [balance, setBalance] = useState(318642);
  const [moves, setMoves] = useState(START);
  const [pots, setPots] = useState(POTS);
  const [card, setCard] = useState({ frozen: false, online: true, limit: 1500 });
  const send = (cents, name) => { setBalance(balance - cents); setMoves([["Today", name, "People", -cents], ...moves]); };
  const save = (index, cents) => { setBalance(balance - cents); setPots(pots.map((pot, place) => (place === index ? [pot[0], pot[1] + cents, pot[2], pot[3]] : pot))); };
  const app = { balance, moves, pots, card, setCard, send, save };
  return (
    <div className={font.className}>
      <Theme light={["#14532d", "#14532d", "#ffffff", "#10231a", "#4c5f55", "#eff4f1", "#ffffff", "#dbe5df"]} dark={["#1f7a45", "#8fdcae", "#0a120e", "#eaf5ee", "#a5b9ad", "#1a2820", "#121d17", "#2a3b31"]} />
      <Phones
        name="Tuppence"
        screens={SCREENS}
        className="bg-background text-[#10231a] md:bg-[#ffc4d6]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => phone.id !== "unlock" && <Tabs app={phone} items={TABS} className="grid grid-cols-5 bg-background px-2 pt-1 md:px-4" itemClass="min-h-14 flex-col justify-center gap-1 rounded-2xl text-xs font-semibold" onClass="text-[#10231a]" offClass="text-secondary" markClass="rounded-2xl bg-[#ffc4d6]" />}
      />
    </div>
  );
}

/** The number pad for the code and for amounts. */
function Keys({ onDigit, onDelete, className = "bg-muted" }) {
  return <div role="group" aria-label="Number pad" className="grid grid-cols-3 gap-2">{[1, 2, 3, 4, 5, 6, 7, 8, 9, "00", 0].map((key) => <button key={key} type="button" onClick={() => onDigit(String(key))} className={`h-13 rounded-2xl text-xl font-semibold tabular-nums ${tap} ${className}`}>{key}</button>)}<button type="button" aria-label="Delete last number" onClick={onDelete} className={`grid h-13 place-items-center rounded-2xl ${tap} ${className}`}><Delete size={22} aria-hidden="true" /></button></div>;
}

function Unlock({ go }) {
  const [code, setCode] = useState("");
  const type = (digits) => {
    const next = (code + digits).slice(0, 4);
    setCode(next);
    // Sample only. Check the code on your own server before you open anything.
    if (next.length === 4) go("home");
  };
  return (
    <View flush className={`flex flex-col ${pink}`}>
      <div className="flex flex-1 flex-col justify-between gap-8 px-5 pt-8 md:pt-16">
        <div><p className="text-xl font-bold tracking-tight">Tuppence</p><h2 className="mt-8 text-[3.25rem] font-bold leading-[0.95] tracking-[-0.055em]">Good evening, Fenna</h2><p className="mt-4">Any four numbers open this sample.</p></div>
        <div><p role="status" className="mb-7 flex justify-center gap-4"><span className="sr-only">{code.length} of 4 numbers typed</span>{[0, 1, 2, 3].map((place) => <span key={place} aria-hidden="true" className={`size-4 rounded-full border-2 border-[#10231a] ${place < code.length ? "bg-[#10231a]" : ""}`} />)}</p><Keys onDigit={type} onDelete={() => setCode(code.slice(0, -1))} className="bg-white/60" /></div>
      </div>
    </View>
  );
}

const Row = ({ move: [, name, kind, cents], hidden }) => {
  const Icon = kind ? KINDS[kind][0] : Plus;
  return <li className="flex items-center gap-3 py-3"><span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-full ${kind ? "bg-muted" : pink}`}><Icon size={19} /></span><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{name}</b><span className="text-sm text-secondary">{kind ?? "Income"}</span></span><span className="font-semibold tabular-nums">{hidden ? "•••" : `${cents > 0 ? "+" : ""}${money(cents)}`}</span></li>;
};

function Home({ balance, moves, card, go }) {
  const [hidden, setHidden] = useState(false);
  const days = [...new Set(moves.map(([day]) => day))];
  return (
    <View flush>
      <div className={`rounded-b-[2.25rem] px-5 pb-5 pt-6 md:pt-14 ${pink}`}>
        <div className="flex items-center justify-between"><h2 className="font-semibold">Your money</h2><button type="button" aria-label="Hide amounts" aria-pressed={hidden} onClick={() => setHidden(!hidden)} className={`-mr-2 grid size-11 place-items-center rounded-full ${tap}`}>{hidden ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}</button></div>
        <p className="mt-1 text-5xl font-bold tracking-[-0.055em]">{hidden ? <span aria-label="Hidden">€ • • • •</span> : <Count value={balance} format={(value) => money(Math.round(value))} />}</p>
        <div className="mt-6 grid grid-cols-3 gap-2">{[["send", "Send", SendIcon], ["pots", "Save", PiggyBank], ["card", card.frozen ? "Frozen" : "Card", card.frozen ? Snowflake : CreditCard]].map(([id, name, Icon]) => <button key={id} type="button" onClick={() => go(id)} className={`flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#14532d] text-sm font-semibold text-white ${tap}`}><Icon size={17} aria-hidden="true" />{name}</button>)}</div>
      </div>
      <div className="px-5 pt-5">{days.map((day) => <section key={day} className="mb-3"><h3 className="text-sm font-semibold text-secondary">{day}</h3><ul>{moves.filter((move) => move[0] === day).map((move, index) => <Row key={`${move[1]}${index}`} move={move} hidden={hidden} />)}</ul></section>)}</div>
    </View>
  );
}

function Send({ balance, send, go }) {
  const [who, setWho] = useState(0);
  const [cents, setCents] = useState(1250);
  const [sent, setSent] = useState(false);
  const [name, face] = PEOPLE[who];
  const over = cents > balance;
  if (sent) return <View className={`flex flex-col ${pink}`}><span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-[#14532d] text-white"><Check size={30} /></span><h2 aria-live="polite" className="mt-6 text-5xl font-bold leading-[0.98] tracking-[-0.05em]">{name} has your {money(cents)}</h2><p className="mt-4">It arrived just now. You have {money(balance)} left.</p><div className="mt-auto grid gap-2 pt-8"><Button size="lg" fullWidth className="bg-[#14532d]! text-white!" onClick={() => go("home")}>Back to home</Button><Button size="lg" variant="ghost" fullWidth className="text-[#10231a]! hover:bg-white/40!" onClick={() => { setSent(false); setCents(0); }}>Send more</Button></div></View>;
  return (
    <View foot={<Button size="lg" fullWidth disabled={!cents || over} onClick={() => { send(cents, name); setSent(true); }}>Send to {name}</Button>}>
      <h2 className={title}>Who gets it?</h2>
      <div role="group" aria-label="Person" className="-mx-5 mt-4 flex gap-1 overflow-x-auto px-4 py-1 [scrollbar-width:none]">{PEOPLE.map(([person, image], index) => <button key={person} type="button" aria-pressed={who === index} onClick={() => setWho(index)} className={`flex w-19 shrink-0 flex-col items-center gap-2 rounded-2xl px-1 py-3 text-xs font-semibold ${tap} ${who === index ? pink : ""}`}><Face src={photo(image)} size="md" />{person}</button>)}</div>
      <p className="mt-4 text-center text-6xl font-bold tracking-[-0.055em] tabular-nums">{money(cents)}</p>
      <p role="status" className={`mb-4 mt-1 text-center text-sm ${over ? "font-semibold text-[#b3123f] dark:text-[#ff9db9]" : "text-secondary"}`}>{over ? `You have ${money(balance)}` : `${money(balance - cents)} left after this`}</p>
      {/* Numbers push in from the right like on a till, so there is no comma to type. */}
      <Keys onDigit={(digits) => setCents((now) => Math.min(9999999, Number(`${now}${digits}`)))} onDelete={() => setCents((now) => Math.floor(now / 10))} />
    </View>
  );
}

function Card({ card, setCard }) {
  const [shown, setShown] = useState(false);
  const set = (change) => setCard({ ...card, ...change });
  return (
    <View>
      <h2 className={title}>{card.frozen ? "Your card is frozen" : "Your card is ready"}</h2>
      <div className={`relative mt-5 flex aspect-[1.586] flex-col justify-between overflow-hidden rounded-[1.5rem] p-5 text-white transition-[filter,opacity] duration-500 motion-reduce:transition-none ${card.frozen ? "opacity-70 grayscale" : ""} bg-[#14532d]`}>
        <span aria-hidden="true" className="absolute -bottom-24 -right-12 size-64 rounded-full bg-[#ffc4d6]" /><span aria-hidden="true" className="absolute -bottom-8 right-24 size-28 rounded-full bg-[#f0527e]" />
        <p className="relative flex justify-between font-bold"><span className="text-xl tracking-tight">Tuppence</span>{card.frozen && <Snowflake size={22} aria-hidden="true" />}</p>
        <p className="relative self-start rounded-full bg-[#14532d] py-1 pr-3 font-semibold tabular-nums tracking-wider">{shown ? "0000 1234 5678 9010" : "Ends in 9010"}</p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2"><Button size="lg" variant="outline" onClick={() => setShown(!shown)}>{shown ? "Hide number" : "Show number"}</Button><Button size="lg" iconBefore={<Snowflake size={17} aria-hidden="true" />} onClick={() => set({ frozen: !card.frozen })}>{card.frozen ? "Unfreeze" : "Freeze"}</Button></div>
      <div className="mt-6 flex items-center justify-between gap-3 border-y border-border py-4"><span><b className="block font-semibold">Pay online</b><span className="text-sm text-secondary">Shops and apps on the web</span></span><Flip label="Pay online" on={card.online} onChange={(online) => set({ online })} /></div>
      <Slider showValue wrapperClassName="mt-5" label="Most I can spend in a month" min={100} max={3000} step={50} value={card.limit} onChange={(limit) => set({ limit })} formatValue={(value) => `€${value.toLocaleString("en-IE")}`} />
    </View>
  );
}

function Spending({ moves }) {
  const [kind, setKind] = useState(null);
  const out = moves.filter(([, , , cents]) => cents < 0);
  const sum = (list) => list.reduce((total, [, , , cents]) => total - cents, 0);
  const total = sum(out);
  const kinds = Object.keys(KINDS).map((name) => [name, sum(out.filter((move) => move[2] === name))]).filter(([, cents]) => cents).sort((a, b) => b[1] - a[1]);
  return (
    <View>
      <p className="font-semibold text-secondary">Spent in October</p>
      <h2 className="mt-1 text-5xl font-bold tracking-[-0.055em] tabular-nums">{money(total)}</h2>
      <div aria-hidden="true" className="mt-6 flex h-28 gap-1.5">{kinds.map(([name, cents]) => <span key={name} style={{ flexGrow: cents, backgroundColor: KINDS[name][1] }} className={`min-w-3 basis-0 rounded-xl transition-[flex-grow,opacity] duration-500 motion-reduce:transition-none ${kind && kind !== name ? "opacity-25" : ""}`} />)}</div>
      <div role="group" aria-label="Show one kind" className="mt-4 grid gap-1">{kinds.map(([name, cents]) => <button key={name} type="button" aria-pressed={kind === name} onClick={() => setKind(kind === name ? null : name)} className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-left ${tap} ${kind === name ? "bg-muted" : ""}`}><span aria-hidden="true" className="size-3 rounded-full" style={{ backgroundColor: KINDS[name][1] }} /><span className="flex-1 font-semibold">{name}</span><span className="text-sm text-secondary">{Math.round((cents / total) * 100)}%</span><span className="w-20 text-right font-semibold tabular-nums">{money(cents)}</span></button>)}</div>
      <h3 className="mt-6 font-bold">{kind ?? "Everything"}</h3>
      <ul className="mt-1 divide-y divide-border">{out.filter((move) => !kind || move[2] === kind).map((move, index) => <Row key={`${move[1]}${index}`} move={move} />)}</ul>
    </View>
  );
}

function Pots({ balance, pots, save }) {
  const saved = pots.reduce((sum, [, cents]) => sum + cents, 0);
  return (
    <View>
      <h2 className={title}>{money(saved)} set aside</h2><p className="mt-2 text-secondary">Out of sight, not out of reach. {money(balance)} is free to move.</p>
      <ul className="mt-5 grid gap-3">{pots.map(([name, cents, goal, text], index) => {
        const left = goal - cents;
        const tone = index ? "bg-muted text-foreground" : pink;
        return <li key={name} className={`rounded-[1.75rem] p-5 ${tone}`}><div className="flex items-start justify-between gap-3"><h3 className="text-lg font-bold leading-tight tracking-tight">{name}<span className="mt-0.5 block text-sm font-normal tracking-normal">{text}</span></h3><p aria-live="polite" className="text-xl font-bold tabular-nums">{money(cents)}</p></div><Progress label={`${name}: ${money(cents)} of ${money(goal)}`} value={cents} max={goal} className="mt-4" trackClassName={index ? "bg-border" : "bg-white/60"} fillClassName={index ? "" : "bg-[#14532d]"} /><div className="mt-4 flex items-center gap-2">{left > 0 ? [...new Set([Math.min(1000, left), Math.min(5000, left)])].map((add) => <button key={add} type="button" aria-label={`Add ${money(add)} to ${name}`} disabled={add > balance} onClick={() => save(index, add)} className={`min-h-11 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${tap} ${index ? "bg-background" : "bg-white"}`}>Add €{add / 100}</button>) : <p className="flex min-h-11 items-center gap-2 font-semibold"><Check size={18} aria-hidden="true" />You made it</p>}{left > 0 && <span className="ml-auto text-right text-sm">€{left / 100} to go</span>}</div></li>;
      })}</ul>
    </View>
  );
}

const PAGES = { unlock: Unlock, home: Home, send: Send, card: Card, spending: Spending, pots: Pots };
