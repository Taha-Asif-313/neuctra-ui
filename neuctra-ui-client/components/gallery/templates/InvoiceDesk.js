"use client";

import { useState } from "react";
import { Libre_Franklin } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { ArrowRight, BellRing, ChartNoAxesColumn, Check, FilePen, Files, Plus, X } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Flip, NavButtons, Rise } from "./dashboardKit";
import { Bars, Chips, money, soft, tap } from "./phoneKit";

const font = Libre_Franklin({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-bold leading-[1.05] tracking-[-0.05em] md:text-5xl";
const ink = "bg-[#dcd9fb] text-[#1b1748]";

const TABS = [["new", "New invoice", FilePen], ["all", "Invoices", Files], ["money", "Money in", ChartNoAxesColumn]];
const CLIENTS = { roos: ["Roos Interiors", "Prinsengracht 48, Amsterdam"], kade: ["Kade Hotels", "Harbour Quay 3, Rotterdam"], soup: ["Soup Room", "19 Mill Street, Dublin"] };
const LINES = [{ id: 1, name: "Website design", count: 6, each: 48000 }, { id: 2, name: "Photo day", count: 1, each: 65000 }];
const VAT = 21;
const DAY = 86400000;
const TODAY = Date.UTC(2026, 5, 15);
const date = (days) => new Date(TODAY + days * DAY).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
// `due` counts days from today, so a late invoice is below zero.
const START = [{ id: 241, client: "kade", sum: 484000, due: -9, state: "sent" }, { id: 240, client: "soup", sum: 72600, due: 5, state: "sent" }, { id: 239, client: "roos", sum: 193600, due: 12, state: "sent" }, { id: 238, client: "kade", sum: 484000, due: -31, state: "paid" }, { id: 237, client: "soup", sum: 36300, due: -20, state: "paid" }];
const MONTHS = [["Jan", 612000], ["Feb", 548000], ["Mar", 731000], ["Apr", 690000], ["May", 842000], ["Jun", 520300]];
const late = ({ state, due }) => state === "sent" && due < 0;

export default function InvoiceDesk() {
  const [tab, setTab] = useState("new");
  const [list, setList] = useState(START);
  const open = list.filter(({ state }) => state === "sent");
  const app = { list, setList, go: setTab };
  const Page = PAGES[tab];
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#3a32a3", "#3a32a3", "#ffffff", "#16142e", "#5a5778", "#f3f2fb", "#ffffff", "#dedcef"]} dark={["#5148c4", "#dcd9fb", "#0e0d18", "#f1f0fb", "#b0adcb", "#211f35", "#171626", "#353253"]} />
      <div className="min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-[21rem_minmax(0,1fr)]">
        <header className="bg-[#1b1748] px-5 pb-5 pt-5 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:p-8">
          <div className="flex items-baseline justify-between lg:block"><p className="text-xl font-bold tracking-tight">Inkline</p><p className="lg:mt-14"><span className="block text-sm max-lg:sr-only">People owe you</span><b aria-live="polite" className="text-2xl font-bold tracking-[-0.05em] lg:mt-1 lg:block lg:text-5xl"><Count value={open.reduce((sum, item) => sum + item.sum, 0) / 100} format={(value) => `€${Math.round(value).toLocaleString("en-US")}`} /></b><span className="mt-2 hidden lg:block">{open.length} open, {open.filter(late).length} late</span></p></div>
          <NavButtons label="Main" name="ledger" items={TABS} value={tab} onChange={setTab} counts={{ all: open.filter(late).length }} className="mt-4 flex gap-1 lg:mt-auto lg:grid lg:gap-0" itemClass="gap-3 rounded-full px-4 font-semibold focus-visible:outline-white! max-lg:flex-1 max-lg:justify-center max-lg:px-2 max-lg:text-sm lg:min-h-16 lg:rounded-none lg:border-t lg:border-white/20 lg:px-0 lg:text-xl max-lg:[&>svg]:hidden [&>b]:bg-[#dcd9fb]! [&>b]:text-[#1b1748]! max-lg:[&>b]:ml-0 max-lg:[&>b]:hidden" onClass="max-lg:text-[#1b1748]" offClass="lg:text-white/70" markClass="rounded-full bg-[#dcd9fb] lg:top-[-2px]! lg:bottom-auto! lg:h-[3px]" iconSize={20} />
        </header>
        <main className="min-w-0 px-5 pb-16 pt-8 md:px-10 lg:py-12"><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="mx-auto max-w-5xl"><Page {...app} /></motion.div></main>
      </div>
    </div></MotionConfig>
  );
}

const Cash = ({ cents }) => <Count value={cents} format={(value) => money(Math.round(value))} />;

function New({ list, setList, go }) {
  const [client, setClient] = useState("roos");
  const [lines, setLines] = useState(LINES);
  const [vat, setVat] = useState(true);
  const [days, setDays] = useState(14);
  const [note, setNote] = useState("");
  const [name, address] = CLIENTS[client];
  const number = Math.max(...list.map(({ id }) => id)) + 1;
  const sum = lines.reduce((total, line) => total + line.count * line.each, 0);
  const tax = vat ? Math.round((sum * VAT) / 100) : 0;
  const edit = (id, change) => setLines(lines.map((line) => (line.id === id ? { ...line, ...change } : line)));
  const add = () => setLines([...lines, { id: Math.max(0, ...lines.map(({ id }) => id)) + 1, name: "New line", count: 1, each: 10000 }]);
  const number0 = (text, most) => Math.min(most, Math.max(0, Number(text) || 0));
  const send = () => { setList([{ id: number, client, sum: sum + tax, due: days, state: "sent" }, ...list]); go("all"); };
  return (
    <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_25rem]">
      <div><h1 className={title}>New invoice</h1>
        <h2 className="mt-7 text-sm font-semibold">For</h2><Chips label="Client" items={Object.entries(CLIENTS).map(([id, [text]]) => [id, text])} value={client} onChange={setClient} className="mt-1" />
        <h2 className="mt-6 text-sm font-semibold">What you did</h2>
        <ul className="mt-2 grid gap-3"><AnimatePresence initial={false} mode="popLayout">{lines.map((line, index) => <motion.li key={line.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.3, ease: EASE }} className={`grid grid-cols-[4.5rem_minmax(0,1fr)_2.75rem] items-end gap-2 bg-muted p-4 sm:grid-cols-[minmax(0,1fr)_5rem_7rem_2.75rem] ${soft}`}>
          <Input label={`Line ${index + 1}`} value={line.name} maxLength={40} onChange={(event) => edit(line.id, { name: event.target.value })} wrapperClassName="max-sm:col-span-3" />
          <Input type="number" label="Amount" min={0} max={999} value={String(line.count)} onChange={(event) => edit(line.id, { count: Math.round(number0(event.target.value, 999)) })} />
          <Input type="number" label="Each, €" min={0} max={99999} value={String(line.each / 100)} onChange={(event) => edit(line.id, { each: Math.round(number0(event.target.value, 99999) * 100) })} />
          <button type="button" aria-label={`Remove ${line.name || "line"}`} onClick={() => setLines(lines.filter(({ id }) => id !== line.id))} className={`grid size-11 place-items-center rounded-full ${tap}`}><X size={18} aria-hidden="true" /></button></motion.li>)}</AnimatePresence></ul>
        <button type="button" onClick={add} className={`mt-3 flex min-h-12 items-center gap-2 rounded-full px-4 font-semibold ${ink} ${tap}`}><Plus size={18} aria-hidden="true" />Add line</button>
        <div className="mt-7 grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto]"><div><h2 className="text-sm font-semibold">Pay within</h2><Chips label="Pay within" items={[[7, "7 days"], [14, "14 days"], [30, "30 days"]]} value={days} onChange={setDays} className="mt-1 mx-0! px-0!" /></div><div><h2 className="text-sm font-semibold">Add {VAT}% VAT</h2><Flip label="Add VAT" on={vat} onChange={setVat} /></div></div>
        <Input type="textarea" rows={2} label="A note at the bottom" value={note} maxLength={140} onChange={(event) => setNote(event.target.value)} placeholder="Thank you, it was fun." wrapperClassName="mt-3" />
      </div>
      <section aria-label="The invoice" className="xl:sticky xl:top-12">
        <div className="rounded-[1.75rem] bg-[#dcd9fb] p-7 text-[#1b1748] [corner-shape:squircle]">
          <div className="flex items-start justify-between"><b className="text-lg font-bold tracking-tight">Studio Lund</b><span className="text-right text-sm">No. {number}<br />{date(0)}</span></div>
          <motion.p key={client} initial={client === "roos" ? false : { opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="mt-10"><b className="block text-2xl font-bold tracking-[-0.03em]">{name}</b><span className="text-sm">{address}</span></motion.p>
          <ul className="mt-7 border-t-2 border-[#1b1748]"><AnimatePresence initial={false}>{lines.map((line) => <motion.li key={line.id} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden border-b border-[#1b1748]/25"><span className="flex justify-between gap-4 py-3"><span className="min-w-0"><b className="block truncate font-semibold">{line.name || "Untitled"}</b><span className="text-sm">{line.count} × {money(line.each)}</span></span><span className="shrink-0 font-semibold tabular-nums">{money(line.count * line.each)}</span></span></motion.li>)}</AnimatePresence></ul>
          {vat && <p className="flex justify-between py-3 text-sm"><span>VAT {VAT}%</span><Cash cents={tax} /></p>}
          <p className="mt-4 text-sm">Pay by {date(days)}</p><p className="text-5xl font-bold tracking-[-0.06em]"><Cash cents={sum + tax} /></p>
          {note && <p className="mt-5 leading-relaxed">{note}</p>}
        </div>
        <Button size="lg" fullWidth className="mt-4 rounded-full!" disabled={!sum} iconAfter={<ArrowRight size={18} aria-hidden="true" />} onClick={send}>Send to {name}</Button>
      </section>
    </div>
  );
}

const when = (item) => item.state === "paid" ? "Paid" : item.due < 0 ? `${-item.due} days late` : item.due === 0 ? "Due today" : `${item.due} days left`;

function All({ list, setList }) {
  const [show, setShow] = useState("all");
  const [told, setTold] = useState([]);
  const shown = list.filter((item) => show === "all" || (show === "late" ? late(item) : item.state === show));
  const behind = list.filter(late).length;
  return (
    <div><h1 aria-live="polite" className={title}>{behind ? `${behind} ${behind === 1 ? "invoice is" : "invoices are"} late` : "Everyone is on time"}</h1>
      <Chips label="Show" items={[["all", "All"], ["late", "Late"], ["sent", "Open"], ["paid", "Paid"]]} value={show} onChange={setShow} className="mt-6" />
      <ul className="mt-5 grid grid-cols-1 gap-2"><AnimatePresence initial={false} mode="popLayout">{shown.map((item) => <motion.li key={item.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 p-5 transition-colors duration-300 md:grid-cols-[minmax(0,1fr)_8rem_10rem_15rem] ${soft} ${late(item) ? ink : "bg-muted"}`}>
        <span className="min-w-0"><b className="block truncate text-lg font-semibold tracking-tight">{CLIENTS[item.client][0]}</b><span className="text-sm">No. {item.id}</span></span><span className="text-sm font-semibold max-md:text-right">{when(item)}</span><b className="text-2xl font-bold tracking-[-0.04em] tabular-nums">{money(item.sum)}</b>
        <span className="flex justify-end gap-2">{item.state === "paid" ? <span className="flex min-h-11 items-center gap-2 font-semibold"><Check size={19} aria-hidden="true" />Done</span> : <>{late(item) && <button type="button" aria-label={`Remind ${CLIENTS[item.client][0]} about ${item.id}`} disabled={told.includes(item.id)} onClick={() => setTold([...told, item.id])} className={`flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold ${tap}`}><BellRing size={16} aria-hidden="true" />{told.includes(item.id) ? "Reminded" : "Remind"}</button>}<button type="button" aria-label={`Mark ${item.id} as paid`} onClick={() => setList(list.map((other) => (other.id === item.id ? { ...other, state: "paid" } : other)))} className={`min-h-11 rounded-full bg-primary px-4 text-sm font-semibold text-white ${tap}`}>Paid</button></>}</span></motion.li>)}</AnimatePresence></ul>
      {!shown.length && <p className="mt-6 text-lg text-secondary">Nothing in this list.</p>}
    </div>
  );
}

function MoneyIn({ list }) {
  const [at, setAt] = useState(5);
  // June already includes the two invoices that start out paid.
  const fresh = list.filter(({ id, state }) => state === "paid" && id > 238).reduce((sum, item) => sum + item.sum, 0);
  const data = MONTHS.map(([name, sum], index) => [name, index === 5 ? sum + fresh : sum]);
  const next = [["This week", (item) => item.due <= 7], ["Next week", (item) => item.due > 7 && item.due <= 14], ["Later", (item) => item.due > 14]].map(([name, test]) => [name, list.filter((item) => item.state === "sent" && test(item)).reduce((sum, item) => sum + item.sum, 0)]);
  const best = [...Object.entries(CLIENTS)].map(([id, [name]]) => [name, list.filter((item) => item.client === id).reduce((sum, item) => sum + item.sum, 0)]).sort((a, b) => b[1] - a[1]);
  return (
    <div><h1 className={title}><Cash cents={data[at][1]} /> came in during {data[at][0]}</h1>
      <div className={`mt-8 p-6 md:p-9 ${ink} ${soft}`}><Bars label="Money in per month" data={data} value={at} onChange={setAt} format={money} className="h-64 md:h-80" onClass="bg-[#3a32a3]" offClass="bg-white" /></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2"><Rise order={1} className={`bg-muted p-7 ${soft}`}><h2 className="text-xl font-bold tracking-tight">Still to come</h2><dl className="mt-4 grid gap-3">{next.map(([name, sum]) => <div key={name} className="flex items-baseline justify-between"><dt>{name}</dt><dd className="text-xl font-bold tabular-nums tracking-tight">{money(sum)}</dd></div>)}</dl></Rise>
        <Rise order={2} className={`bg-muted p-7 ${soft}`}><h2 className="text-xl font-bold tracking-tight">Who pays the most</h2><ol className="mt-4 grid gap-3">{best.map(([name, sum]) => <li key={name}><span className="flex justify-between"><b className="font-semibold">{name}</b><span className="tabular-nums">{money(sum)}</span></span><span aria-hidden="true" className="mt-1.5 block h-2 rounded-full bg-background"><motion.span initial={{ width: 0 }} animate={{ width: `${(sum / best[0][1]) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} className="block h-full rounded-full bg-(--lift)" /></span></li>)}</ol></Rise></div>
    </div>
  );
}

const PAGES = { new: New, all: All, money: MoneyIn };
