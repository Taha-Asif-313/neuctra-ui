"use client";

import { useState } from "react";
import { Work_Sans } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Progress } from "@neuctra/ui";
import { ArrowRight, Boxes, ChartNoAxesColumn, Check, Landmark, Minus, PackageCheck, Plus, Store, UsersRound } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, euro, Face, Flip, LineChart, Rise } from "./dashboardKit";
import { Back, Bars, Chips, Phones, photo, soft, Tabs, tap, View } from "./phoneKit";

const font = Work_Sans({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[1.875rem] font-semibold leading-[1.08] tracking-[-0.045em]";
const apricot = "bg-[#ffd0a3] text-[#2e1220]";

const SCREENS = [["sales", "Sales"], ["orders", "Orders"], ["order", "One order"], ["stock", "Stock"], ["team", "Team"], ["payouts", "Payouts"]];
const TABS = [["sales", "Sales", ChartNoAxesColumn], ["orders", "Orders", PackageCheck], ["stock", "Stock", Boxes], ["team", "Team", UsersRound], ["payouts", "Payouts", Landmark]];
// Every span has the same number of points, so the line morphs from one to the next.
const SPANS = {
  day: { names: ["9:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"], data: [84, 190, 240, 410, 365, 298, 452], total: 2039, orders: 61, back: 38 },
  week: { names: ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"], data: [1480, 1920, 2860, 2310, 1190, 1640, 2039], total: 13439, orders: 402, back: 44 },
  month: { names: ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"], data: [61200, 38400, 41900, 47300, 52800, 55100, 58600], total: 58600, orders: 1738, back: 47 },
};
const GOODS = { bread: ["Seeded loaf", "bread", 6], cake: ["Chocolate cake", "cake", 34], mug: ["House mug", "mug", 18], pots: ["Clay pots", "ceramics", 46], aloe: ["Little aloe", "plant", 22] };
const ORDERS = [
  { id: 1184, who: "Noor Bakker", when: "4 min ago", lines: [["cake", 1], ["mug", 2]], state: "new", how: "Pick up at 17:00" },
  { id: 1183, who: "Dev Malik", when: "18 min ago", lines: [["bread", 3]], state: "new", how: "Pick up at 16:30" },
  { id: 1182, who: "Ilse Vos", when: "1 hour ago", lines: [["pots", 1], ["aloe", 1]], state: "new", how: "Send to Haarlem" },
  { id: 1181, who: "Rafael Costa", when: "2 hours ago", lines: [["bread", 1], ["cake", 1]], state: "ready", how: "Pick up at 15:30" },
  { id: 1180, who: "Hanna Roos", when: "This morning", lines: [["mug", 4]], state: "ready", how: "Send to Leiden" },
];
const TEAM = [["Joost", "Oven", "calm-omar", "6:00 to 14:00", true], ["Mina", "Counter", "person-6", "9:00 to 17:00", true], ["Rafael", "Counter", "person-4", "12:00 to 18:00", true], ["Tom", "Deliveries", "calm-tom", "Off today", false]];

const worth = (order) => order.lines.reduce((sum, [id, count]) => sum + GOODS[id][2] * count, 0);

export default function SellerApp() {
  const [open, setOpen] = useState(true);
  const [orders, setOrders] = useState(ORDERS);
  const [at, setAt] = useState(1184);
  const [stock, setStock] = useState({ bread: 24, cake: 3, mug: 41, pots: 2, aloe: 9 });
  const [team, setTeam] = useState(TEAM);
  const fresh = orders.filter((order) => order.state === "new").length;
  const app = { open, setOpen, orders, at, setAt, stock, setStock, team, setTeam, fresh, ready: (id) => setOrders(orders.map((order) => (order.id === id ? { ...order, state: "ready" } : order))) };
  return (
    <div className={font.className}>
      <Theme light={["#7a1f4b", "#7a1f4b", "#ffffff", "#2e1220", "#6b515d", "#f8f1f4", "#ffffff", "#ead9e1"]} dark={["#a83a6e", "#ffb3d2", "#160b11", "#faeff4", "#c9adba", "#2b1a22", "#1f1219", "#422b36"]} />
      <Phones
        name="Tillside"
        screens={SCREENS}
        className="bg-background text-[#2e1220] md:bg-[#ffd0a3]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => phone.id !== "order" && <Tabs app={phone} items={TABS} className="flex justify-between bg-background px-4 pt-2" itemClass="min-h-13 min-w-13 justify-center gap-2 px-3.5 text-sm font-semibold" onClass="text-primary-foreground" offClass="text-secondary [&>span]:sr-only" markClass="rounded-[1.25rem] bg-primary [corner-shape:squircle]" iconSize={22} />}
      />
    </div>
  );
}

function Sales({ open, setOpen, fresh, stock, go }) {
  const [span, setSpan] = useState("day");
  const { names, data, total, orders, back } = SPANS[span];
  const low = Object.values(stock).filter((left) => left < 5).length;
  return (
    <View>
      <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight"><Store size={20} aria-hidden="true" />Corner Oven</h2><span className="flex items-center gap-1 text-sm font-semibold">{open ? "Open" : "Closed"}<Flip label="Shop is open" on={open} onChange={setOpen} /></span></div>
      <Chips label="Period" items={[["day", "Today"], ["week", "7 days"], ["month", "7 months"]]} value={span} onChange={setSpan} className="mt-3" onClass="text-primary-foreground" markClass="rounded-full bg-primary" />
      <div className={`mt-3 p-5 ${apricot} [--color-foreground:#2e1220] [--color-secondary:#2e1220] [--color-muted-foreground:#2e1220] [--color-primary:#7a1f4b] [--color-card:#fff] ${soft}`}><LineChart data={data} names={names} format={euro} label="Sales" className="h-36" /></div>
      <dl className="mt-3 grid grid-cols-3 gap-2">{[["Sold", total, euro], ["Orders", orders], ["Came back", back, (value) => `${Math.round(value)}%`]].map(([name, value, format]) => <div key={name} className="rounded-[1.5rem] bg-muted p-3.5 [corner-shape:squircle]"><dt className="text-xs text-secondary">{name}</dt><dd className="mt-1 text-lg font-semibold tracking-tight"><Count value={value} format={format} /></dd></div>)}</dl>
      <div className="mt-3 grid gap-2">{[["orders", fresh ? `${fresh} orders to pack` : "All orders are packed", PackageCheck], ["stock", low ? `${low} things running low` : "Stock looks fine", Boxes]].map(([id, text, Icon]) => <button key={id} type="button" onClick={() => go(id)} className={`flex min-h-14 items-center gap-3 rounded-[1.5rem] border border-border px-4 text-left font-semibold ${tap}`}><Icon size={20} aria-hidden="true" /><span className="flex-1">{text}</span><ArrowRight size={18} aria-hidden="true" /></button>)}</div>
    </View>
  );
}

function Orders({ orders, fresh, setAt, go }) {
  const [state, setState] = useState("new");
  return (
    <View>
      <h2 aria-live="polite" className={title}>{fresh ? `${fresh} to pack` : "All packed"}</h2>
      <Chips label="Orders" items={[["new", "To pack"], ["ready", "Ready"]]} value={state} onChange={setState} className="mt-4" />
      <ul className="mt-4 grid gap-3"><AnimatePresence initial={false} mode="popLayout">{orders.filter((order) => order.state === state).map((order, place) => <motion.li key={order.id} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.35, delay: place * 0.05, ease: EASE }}><button type="button" onClick={() => { setAt(order.id); go("order"); }} className={`w-full p-4 text-left ${soft} ${tap} ${state === "new" ? apricot : "bg-muted"}`}><span className="flex justify-between gap-3"><b className="font-semibold">{order.who}</b><span className="font-semibold tabular-nums">{euro(worth(order))}</span></span><span className="mt-0.5 block text-sm">{order.how}, {order.when.toLowerCase()}</span><span className="mt-3 flex gap-2">{order.lines.map(([id, count]) => <span key={id} className="relative"><img src={photo(GOODS[id][1])} alt="" className="size-14 rounded-[1.125rem] object-cover" /><span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-[#2e1220] text-xs font-semibold text-white">{count}</span><span className="sr-only">{GOODS[id][0]}</span></span>)}</span></button></motion.li>)}</AnimatePresence></ul>
      {!orders.some((order) => order.state === state) && <p className="mt-2 text-secondary">New orders land here with a sound.</p>}
    </View>
  );
}

function Order({ orders, at, ready, go }) {
  const order = orders.find(({ id }) => id === at);
  const [packed, setPacked] = useState([]);
  const done = order.state === "ready";
  const all = done || packed.length === order.lines.length;
  return (
    <View foot={done ? <Button size="lg" fullWidth variant="outline" className="rounded-full!" onClick={() => go("orders")}>Back to orders</Button> : <Button size="lg" fullWidth className="rounded-full!" disabled={!all} onClick={() => ready(at)}>{all ? "Mark as ready" : "Tick everything first"}</Button>}>
      <Back label="Back to orders" onClick={() => go("orders")} />
      <h2 aria-live="polite" className={`mt-5 ${title}`}>{done ? `${order.who.split(" ")[0]}'s order is ready` : `Pack for ${order.who}`}</h2>
      <p className="mt-1 text-secondary">Order {order.id}. {order.how}.</p>
      <ul className="mt-5 grid gap-3">{order.lines.map(([id, count]) => { const on = done || packed.includes(id); return <li key={id}><button type="button" aria-pressed={on} disabled={done} onClick={() => setPacked(on ? packed.filter((item) => item !== id) : [...packed, id])} className={`flex w-full items-center gap-4 p-3 text-left transition-colors duration-300 ${soft} ${tap} ${on ? apricot : "bg-muted"}`}><img src={photo(GOODS[id][1])} alt="" className="size-22 rounded-[1.5rem] object-cover" /><span className="flex-1"><b className="block text-lg font-semibold leading-tight">{count} × {GOODS[id][0]}</b><span className="text-sm">{euro(GOODS[id][2] * count)}</span></span><span aria-hidden="true" className={`mr-2 grid size-9 place-items-center rounded-full border-2 border-current ${on ? "bg-[#7a1f4b] text-white" : ""}`}>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}><Check size={18} /></motion.span>}</span></button></li>; })}</ul>
      <p className="mt-5 flex justify-between border-t border-border pt-4 text-xl font-semibold"><span>Paid</span><span>{euro(worth(order))}</span></p>
    </View>
  );
}

function Stock({ stock, setStock }) {
  const low = Object.keys(stock).filter((id) => stock[id] < 5);
  const set = (id, left) => setStock({ ...stock, [id]: Math.max(0, left) });
  return (
    <View>
      <h2 aria-live="polite" className={title}>{low.length ? `${low.length} running low` : "Shelves are full"}</h2>
      <ul className="mt-5 grid gap-3">{Object.entries(GOODS).map(([id, [name, image]], order) => <li key={id}><Rise order={order} className={`p-3 transition-colors duration-500 ${soft} ${stock[id] < 5 ? apricot : "bg-muted"}`}><div className="flex items-center gap-3"><img src={photo(image)} alt="" className="size-16 rounded-[1.25rem] object-cover" /><div className="min-w-0 flex-1"><h3 className="font-semibold leading-tight">{name}</h3><p aria-live="polite" className="text-sm tabular-nums">{stock[id]} left</p></div><div className="flex gap-1.5">{[[-1, "Take one away from", Minus], [1, "Add one to", Plus]].map(([step, text, Icon]) => <button key={step} type="button" aria-label={`${text} ${name}`} disabled={step < 0 && !stock[id]} onClick={() => set(id, stock[id] + step)} className={`grid size-11 place-items-center rounded-full bg-background text-foreground disabled:opacity-40 ${tap}`}><Icon size={18} aria-hidden="true" /></button>)}</div></div><Progress label={`${name} left`} value={Math.min(stock[id], 50)} max={50} className="mt-3 px-1" trackClassName={stock[id] < 5 ? "bg-white/70" : "bg-border"} fillClassName={stock[id] < 5 ? "bg-[#7a1f4b]" : ""} /></Rise></li>)}</ul>
    </View>
  );
}

function Team({ team, setTeam }) {
  const here = team.filter(([, , , , on]) => on);
  return (
    <View>
      <h2 aria-live="polite" className={title}>{here.length} {here.length === 1 ? "person" : "people"} on shift</h2>
      <ul className="mt-5 grid grid-cols-2 gap-3">{team.map(([name, job, image, hours, on], index) => <li key={name}><Rise order={index}><button type="button" aria-pressed={on} aria-label={`${name}, ${on ? "on shift" : "off"}`} onClick={() => setTeam(team.map((row, place) => (place === index ? [name, job, image, hours, !on] : row)))} className={`w-full p-2 pb-4 text-left transition-colors duration-300 ${soft} ${tap} ${on ? apricot : "bg-muted"}`}><img src={photo(image)} alt="" className={`aspect-square w-full rounded-[1.625rem] object-cover transition-[filter] duration-500 [corner-shape:squircle] ${on ? "" : "grayscale"}`} /><span className="mt-3 block px-2 font-semibold">{name}</span><span className="block px-2 text-sm">{job}</span></button></Rise></li>)}</ul>
      <h3 className="mt-6 font-semibold">Hours today</h3>
      <ul className="mt-2 divide-y divide-border">{here.map(([name, job, image, hours]) => <li key={name} className="flex items-center gap-3 py-3"><Face src={photo(image)} size="md" /><span className="flex-1 font-semibold">{name}<span className="block text-sm font-normal text-secondary">{job}</span></span><span className="text-sm tabular-nums">{hours === "Off today" ? "Called in" : hours}</span></li>)}</ul>
    </View>
  );
}

const WEEKS = [["12 May", 9120], ["19 May", 10480], ["26 May", 9870], ["2 Jun", 11640], ["9 Jun", 7350]];
function Payouts() {
  const [at, setAt] = useState(4);
  const [name, sum] = WEEKS[at];
  const fees = Math.round(sum * 0.018);
  const tax = Math.round(sum * 0.09);
  return (
    <View flush>
      <div className={`rounded-b-[2.25rem] px-5 pb-6 pt-6 [corner-shape:squircle] md:pt-14 ${apricot}`}><h2 className="font-semibold">{at === 4 ? "Paid out on Friday" : `Paid out, week of ${name}`}</h2><p className="mt-1 text-5xl font-semibold tracking-[-0.06em]"><Count value={sum - fees} format={euro} /></p><p className="mt-2 text-sm">To the account ending in 4410</p></div>
      <div className="px-5 pt-6"><Bars label="Sales per week" data={WEEKS} value={at} onChange={setAt} format={euro} className="h-44" />
        <dl className="mt-6 grid gap-3">{[["Sales", sum], ["Card fees", -fees], ["Set aside for tax", tax]].map(([label, value]) => <div key={label} className="flex justify-between border-b border-border pb-3"><dt className="text-secondary">{label}</dt><dd className="font-semibold"><Count value={value} format={euro} /></dd></div>)}</dl>
      </div>
    </View>
  );
}

const PAGES = { sales: Sales, orders: Orders, order: Order, stock: Stock, team: Team, payouts: Payouts };
