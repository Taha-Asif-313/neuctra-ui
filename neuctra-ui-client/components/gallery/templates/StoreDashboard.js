"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button, NumberInput, Slider } from "@neuctra/ui";
import { ArrowLeft, ArrowRight, Calculator, ChevronRight, Coins, Flag, House, Package, PackageCheck, PackageOpen, ReceiptText, ShoppingBag, Tag, Truck, MessageCircle } from "lucide-react";
import DashboardMessages, { useChat } from "./DashboardMessages";
import { Choice, Count, euro, Face, Flip, focusRing, FootBar, Frame, heading, LineChart, NavButtons, panel, press, Reload, Rise, SidePanel, Stage, useLoading, useScreens } from "./dashboardKit";

const THEME = `
html:root { --primary: #0a6b4c; --primary-foreground: #ffffff; --lift: #0a6b4c; --background: #eaf4ef; --foreground: #08221a; --secondary: #3d584d; --muted: #dcece4; --muted-foreground: #486157; --card: #ffffff; --card-foreground: #08221a; --border: #c2d9ce; }
html.dark:root { --primary: #0d7a57; --lift: #7fe0b8; --background: #07140f; --foreground: #eafaf3; --secondary: #afcbbf; --muted: #1a3329; --muted-foreground: #a1bfb2; --card: #10231b; --card-foreground: #eafaf3; --border: #28473a; }`;

const SCREENS = [["today", "Today", House], ["orders", "Orders", ReceiptText], ["products", "Products", ShoppingBag], ["chat", "Messages", MessageCircle], ["offer", "Offer", Tag]];
const TITLES = { chat: ["Messages", "Dark bubbles were answered by your shop helper."], today: ["Good morning, Ines", "Seven parcels are on the move."], orders: ["Orders", "Newest first. Open one to move it along."], products: ["Products", "What is on the shelf and who can see it."], offer: ["Plan an offer", "See what is left for you before you publish it."] };
const THREADS = [
  { who: "Theo Lindqvist", photo: "/gallery/photos/person-2.webp", wants: "Wants to change the colour", messages: [["them", "Hi, I just ordered the Hush headphones. Can I still change the colour?"], ["bot", "Order 1048 is not packed yet, so yes. Which colour would you like?"], ["them", "The light grey. Can someone confirm it please?"]], reply: "Perfect, thank you for being so quick." },
  { who: "Noor Haddad", photo: "/gallery/photos/person-1.webp", wants: "Asked about the invoice", messages: [["them", "I need an invoice with my company name on it."], ["bot", "I have passed this on. Someone will answer today."]], reply: "Got it. That is exactly what I needed." },
  { who: "Lena Brandt", photo: "/gallery/photos/person-3.webp", wants: "Where is my parcel?", messages: [["them", "Is my parcel coming today?"], ["bot", "Order 1043 left this morning and is on its way to you."], ["them", "Can it go to my neighbour if I am out?"]], reply: "Great, number 14 is the blue door." },
];
const STAGES = [["Paid", PackageOpen, "Pack it"], ["Packed", Package, "Send it"], ["On its way", Truck, "Mark as delivered"], ["Delivered", PackageCheck, ""]];
const PRODUCTS = [
  ["hush", "Hush headphones", 189, 92, 24], ["loop", "Loop watch", 149, 71, 6], ["buds", "Pebble buds", 79, 31, 41], ["pad", "Couch pad", 45, 19, 3],
  ["mouse", "Glide mouse", 39, 14, 58], ["cable", "Two-metre cable", 15, 4, 120], ["glass", "Plain phone", 499, 340, 9], ["daylight", "Daylight headphones", 119, 55, 17],
].map(([id, name, price, cost, stock]) => ({ id, name, price, cost, stock, live: true, photo: `/gallery/photos/store-${id}.webp` }));
const priceOf = (id) => PRODUCTS.find((product) => product.id === id).price;
const ORDERS = [
  [1048, "Theo Lindqvist", 2, "09:41", 0, [["hush", 1], ["cable", 2]]], [1047, "Amara Osei", 3, "09:20", 0, [["buds", 1]]], [1046, "Jun Takeda", 4, "08:52", 0, [["pad", 2], ["mouse", 1]]],
  [1045, "Noor Haddad", 1, "08:15", 1, [["glass", 1]]], [1044, "Sam Whitlock", 6, "07:48", 1, [["loop", 1], ["cable", 1]]],
  [1043, "Lena Brandt", 3, "07:30", 2, [["daylight", 1]]], [1042, "Oskar Nilsen", 5, "07:02", 2, [["buds", 2]]], [1041, "Ruth Adler", 1, "06:40", 3, [["mouse", 2]]],
].map(([id, who, photo, time, stage, items]) => ({ id, who, time, stage, items, photo: `/gallery/photos/person-${photo}.webp`, total: items.reduce((sum, [item, count]) => sum + priceOf(item) * count, 0) }));
const RANGES = {
  week: { data: [820, 910, 760, 1040, 1180, 990, 1445], names: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
  month: { data: [5200, 5650, 5480, 6120, 6900, 6640, 7145], names: ["Week 17", "Week 18", "Week 19", "Week 20", "Week 21", "Week 22", "Week 23"] },
};
const GOAL = 2000;
const ME = "/gallery/photos/person-5.webp";

function Belt({ orders, onMove }) {
  return (
    <section aria-labelledby="belt" className={`${panel} h-full`}>
      <h2 id="belt" className={heading}>Parcels</h2><p className="mt-1 text-sm text-secondary">Press a parcel to send it one step on.</p>
      <ol className="mt-6 grid gap-3 sm:grid-cols-4">
        {STAGES.map(([name, Icon, action], stage) => {
          const here = orders.filter((order) => order.stage === stage);
          return (
            <li key={name} className="flex min-h-16 items-center gap-3 rounded-3xl bg-muted p-3 sm:min-h-52 sm:flex-col sm:items-stretch">
              <p className="flex w-28 shrink-0 items-center gap-2 text-sm font-semibold text-foreground sm:w-auto sm:px-1"><Icon size={18} aria-hidden="true" className="text-(--lift)" /><span className="flex-1 whitespace-nowrap">{name}</span><span className="tabular-nums">{here.length}</span></p>
              <div className="flex min-w-0 flex-1 flex-wrap content-start gap-2 ">
                {here.map(({ id, who }) => (
                  <motion.button key={id} layoutId={`parcel-${id}`} transition={{ type: "spring", stiffness: 300, damping: 30 }} type="button" disabled={!action} onClick={() => onMove(id, 1)} aria-label={`Order ${id}, ${who}. ${action || "Delivered"}`} className={`flex h-10 items-center justify-between gap-2 rounded-2xl px-3 text-sm font-bold tabular-nums ${focusRing} ${stage === 3 ? "bg-card text-foreground" : "cursor-pointer bg-primary text-primary-foreground"}`}>{id}{action && <ArrowRight size={14} aria-hidden="true" className="max-sm:hidden" />}</motion.button>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Today({ orders, onMove, products, onStock }) {
  const [range, setRange] = useState("week");
  const sold = orders.reduce((sum, order) => sum + order.total, 0);
  const low = products.filter(({ stock }) => stock < 10);
  return (
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Rise className="xl:col-span-2"><Belt orders={orders} onMove={onMove} /></Rise>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:col-span-2">
        {[["Sold today", sold, euro, Coins], ["Orders", orders.length, undefined, ReceiptText], ["Per order", sold / orders.length, euro, Calculator], ["Left to today's goal", Math.max(0, GOAL - sold), euro, Flag]].map(([name, value, format, Icon], order) => (
          <Rise key={name} order={order + 1} className={`flex flex-col-reverse justify-between gap-5 rounded-[1.75rem] p-5 ${order ? "bg-card text-foreground" : "bg-primary text-primary-foreground"}`}>
            <dd className="text-3xl font-extrabold tracking-tight sm:text-4xl"><Count value={value} format={format} /></dd><dt className="flex items-center justify-between gap-2 text-sm font-semibold">{name}<Icon size={20} aria-hidden="true" className="shrink-0" /></dt>
          </Rise>
        ))}
      </dl>
      <Rise order={2} className={panel}><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className={heading}>Sales</h2><Choice value={range} onChange={setRange} options={[["week", "Days"], ["month", "Weeks"]]} /></div><LineChart label="Sales over time" format={euro} {...RANGES[range]} /></Rise>
      <Rise order={3} className={panel}>
        <h2 className={heading}>Running low</h2>
        <ul className="mt-4 space-y-2">
          {low.map(({ id, name, photo, stock }) => (
            <motion.li key={id} layout className="flex items-center gap-3 rounded-2xl bg-muted p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="" width={96} height={96} loading="lazy" className="size-12 rounded-xl object-cover" />
              <p className="min-w-0 flex-1 text-sm font-semibold text-foreground">{name}<span className="block font-normal text-secondary">{stock} left</span></p>
              <Button size="sm" className="shrink-0 rounded-full" aria-label={`Order 20 more: ${name}`} onClick={() => onStock(id, stock + 20)}>Order 20</Button>
            </motion.li>
          ))}
        </ul>
        {!low.length && <p role="status" className="mt-4 rounded-2xl bg-muted p-5 text-secondary">Every shelf is full.</p>}
      </Rise>
    </div>
  );
}

function Orders({ orders, onMove }) {
  const [stage, setStage] = useState("all");
  const [picked, setPicked] = useState(null);
  const order = orders.find(({ id }) => id === picked);
  const shown = orders.filter((item) => stage === "all" || item.stage === Number(stage));
  return (
    <div className="flex items-start gap-4">
      <div className={`${panel} min-w-0 flex-1`}>
        <Choice size="md" value={stage} onChange={setStage} options={[["all", "All"], ...STAGES.map(([name], index) => [String(index), name])]} />
        <ul className="mt-4 space-y-1">
          {shown.map(({ id, who, photo, time, stage: step, total }) => (
            <motion.li key={id} layout="position">
              <button type="button" aria-expanded={picked === id} onClick={() => setPicked(id)} className={`flex w-full cursor-pointer items-center gap-4 rounded-2xl p-3 text-left ${press} ${focusRing} ${picked === id ? "bg-muted" : "hover:bg-muted"}`}>
                <Face src={photo} size="md" />
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-foreground">{who}</span><span className="block text-sm text-secondary">Order {id}, {time}</span></span>
                <span aria-hidden="true" className="hidden w-24 gap-1 md:flex">{STAGES.map(([name], index) => <span key={name} className={`h-2 flex-1 rounded-full transition-colors duration-500 ${index <= step ? "bg-primary" : "bg-border"}`} />)}</span>
                <span className="hidden w-20 text-sm text-secondary sm:block">{STAGES[step][0]}</span>
                <span className="w-14 text-right font-bold tabular-nums text-foreground">{euro(total)}</span>
                <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-secondary max-sm:hidden" />
              </button>
            </motion.li>
          ))}
        </ul>
        {!shown.length && <p className="p-6 text-center text-secondary">No orders here right now.</p>}
      </div>
      <SidePanel id={picked} label="Order details" onClose={() => setPicked(null)}>
        {order && (
          <>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground">Order {order.id}</h2><p className="mt-1 text-secondary">{order.who}, today at {order.time}</p>
            <ol className="mt-6">
              {STAGES.map(([name, Icon], index) => (
                <li key={name} aria-current={index === order.stage ? "step" : undefined} className="relative flex items-center gap-4 pb-4 last:pb-0">
                  {index < 3 && <span aria-hidden="true" className="absolute left-[1.15rem] top-9 h-[calc(100%-2rem)] w-1 overflow-hidden rounded-full bg-border"><motion.span animate={{ scaleY: index < order.stage ? 1 : 0 }} initial={false} className="block size-full origin-top bg-primary" /></span>}
                  <span className={`grid size-10 place-items-center rounded-2xl transition-colors duration-500 ${index <= order.stage ? "bg-primary text-primary-foreground" : "bg-muted text-secondary"}`}><Icon size={18} aria-hidden="true" /></span><span className="font-semibold text-foreground">{name}</span>
                </li>
              ))}
            </ol>
            <ul className="mt-6 space-y-2 rounded-2xl bg-muted p-4 text-sm">{order.items.map(([id, count]) => <li key={id} className="flex justify-between gap-3 text-foreground"><span>{count} × {PRODUCTS.find((product) => product.id === id).name}</span><span className="font-semibold">{euro(priceOf(id) * count)}</span></li>)}<li className="flex justify-between pt-1 text-base font-bold text-foreground"><span>Total</span><span>{euro(order.total)}</span></li></ul>
            <div className="mt-5 grid gap-2">
              {order.stage < 3 && <Button fullWidth className="rounded-full" onClick={() => onMove(order.id, 1)}>{STAGES[order.stage][2]}</Button>}
              {order.stage > 0 && <Button fullWidth variant="secondary" className="rounded-full" iconBefore={<ArrowLeft size={16} aria-hidden="true" />} onClick={() => onMove(order.id, -1)}>One step back</Button>}
            </div>
          </>
        )}
      </SidePanel>
    </div>
  );
}

function Products({ products, onChange }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 2xl:grid-cols-4">
      {products.map(({ id, name, price, photo, stock, live }, order) => (
        <li key={id}>
          <Rise order={order} className="group flex h-full flex-col rounded-[1.75rem] bg-card p-3">
            <div className="relative overflow-hidden rounded-3xl bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="" width={400} height={400} loading="lazy" className={`aspect-square w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transform-none ${live ? "" : "opacity-30 grayscale"}`} />
              {stock < 10 && <span className="absolute left-3 top-3 rounded-full bg-foreground px-3 py-1.5 text-xs font-bold text-background">{stock ? `${stock} left` : "Sold out"}</span>}
            </div>
            <div className="flex flex-1 flex-col p-2 pt-4">
              <h2 className="font-bold leading-snug text-foreground">{name}</h2><p className="mt-1 text-xl font-extrabold tracking-tight text-foreground">{euro(price)}</p>
              <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-2 pt-3"><NumberInput label={`${name} in stock`} labelClassName="sr-only" size="sm" wrapperClassName="w-28" min={0} max={999} value={stock} onChange={(value) => onChange(id, { stock: value ?? 0 })} /><Flip label={`${name} in the shop`} on={live} onChange={() => onChange(id, { live: !live })} /></div>
            </div>
          </Rise>
        </li>
      ))}
    </ul>
  );
}

function Offer({ off, setOff, on, setOn }) {
  const [picked, setPicked] = useState("hush");
  const { name, price, cost, photo } = PRODUCTS.find(({ id }) => id === picked);
  const now = price * (1 - off / 100);
  const kept = now - cost;
  const share = Math.max(0, kept) / price;
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Rise className={panel}>
        <h2 className={heading}>Choose a product</h2>
        <div role="group" aria-label="Product" className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {PRODUCTS.map((item) => <button key={item.id} type="button" aria-label={item.name} aria-pressed={picked === item.id} onClick={() => setPicked(item.id)} className={`cursor-pointer overflow-hidden rounded-3xl border-4 transition-colors duration-300 ${press} ${focusRing} ${picked === item.id ? "border-primary" : "border-transparent"}`}><img src={item.photo} alt="" width={200} height={200} className="aspect-square w-full object-cover" /></button>)}
        </div>
        <Slider wrapperClassName="mt-8" size="lg" label="Discount" showValue min={0} max={60} step={5} value={off} formatValue={(value) => `${value}%`} onChange={setOff} />
        <div className="mt-8" aria-hidden="true">
          <div className="flex h-16 overflow-hidden rounded-3xl bg-muted text-sm font-bold">
            <motion.span initial={false} animate={{ width: `${(Math.min(cost, now) / price) * 100}%` }} className="grid shrink-0 place-items-center overflow-hidden whitespace-nowrap bg-foreground text-background">What it cost</motion.span>
            <motion.span initial={false} animate={{ width: `${share * 100}%` }} className="grid shrink-0 place-items-center overflow-hidden whitespace-nowrap bg-primary text-primary-foreground">{share > 0.14 ? "Yours" : ""}</motion.span>
          </div>
        </div>
        <p aria-live="polite" className="mt-4 text-secondary">{kept > 0 ? `You keep ${euro(kept)} on each one.` : `You would lose ${euro(-kept)} on each one. Try a smaller discount.`}</p>
      </Rise>
      <Rise order={1} className="flex flex-col rounded-[1.75rem] bg-primary p-4 text-primary-foreground">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" width={600} height={600} className="aspect-[4/3] w-full rounded-3xl object-cover" />
        <div className="flex flex-1 flex-col p-3 pt-5"><h2 className="text-lg font-semibold">{name}</h2><p className="mb-6 mt-1 flex items-baseline gap-3"><span className="text-5xl font-extrabold tracking-tighter"><Count value={now} format={euro} /></span>{off > 0 && <s className="text-lg"><span className="sr-only">Before: </span>{euro(price)}</s>}</p>
          <Button variant="secondary" fullWidth disabled={kept <= 0 && on !== picked} className="mt-auto rounded-full bg-white text-[#08221a] hover:bg-white/90" onClick={() => setOn(on === picked ? null : picked)}>{on === picked ? "Take it down" : "Publish the offer"}</Button><p role="status" className="mt-3 min-h-5 text-center text-sm">{on === picked ? "Live in the shop now." : ""}</p></div>
      </Rise>
    </div>
  );
}

export default function StoreDashboard() {
  const nav = useScreens(SCREENS);
  const [screen, go] = nav;
  const [loading, reload] = useLoading();
  const chat = useChat(THREADS);
  const [orders, setOrders] = useState(ORDERS);
  const [products, setProducts] = useState(PRODUCTS);
  const [off, setOff] = useState(20);
  const [on, setOn] = useState(null);
  const move = (id, step) => setOrders((list) => list.map((order) => (order.id === id ? { ...order, stage: Math.min(3, Math.max(0, order.stage + step)) } : order)));
  const change = (id, next) => setProducts((list) => list.map((product) => (product.id === id ? { ...product, ...next } : product)));
  const moving = orders.filter(({ stage }) => stage < 3).length;
  const titles = { ...TITLES, today: [TITLES.today[0], moving ? `${moving} ${moving === 1 ? "parcel is" : "parcels are"} on the move.` : "Every parcel has arrived."] };
  return (
    <>
      <style>{THEME}</style>
      <Frame className="min-h-dvh bg-background p-3 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-3">
        <aside aria-label="Shelfie" className="sticky top-3 hidden h-[calc(100dvh-1.5rem)] max-h-[58rem] flex-col rounded-[1.75rem] bg-card p-3 lg:flex">
          <p className="flex items-center gap-2.5 px-3 py-3 text-lg font-extrabold tracking-tight text-foreground"><ShoppingBag size={24} aria-hidden="true" className="text-(--lift)" />Shelfie</p>
          <div className="mt-1 flex items-center gap-3 rounded-3xl bg-primary p-3 text-primary-foreground"><Face src={ME} size="md" /><p className="min-w-0 text-sm"><span className="block truncate font-bold">Ines Duarte</span>Shop owner</p></div>
          <NavButtons label="Main" name="side" items={SCREENS} counts={{ orders: moving, chat: THREADS.length }} value={screen} onChange={go} className="mt-4 space-y-1" itemClass="w-full gap-3 rounded-2xl px-4 py-2.5 font-semibold" onClass="text-foreground" offClass="text-secondary hover:text-foreground" markClass="rounded-2xl bg-muted" />
          <div className="mt-auto rounded-3xl bg-primary p-5 text-primary-foreground"><FootBar title="Parcels delivered" text={`${orders.length - moving} of ${orders.length} today`} share={(orders.length - moving) / orders.length} /></div>
        </aside>
        <div className="min-w-0 space-y-3">
          <header className="flex items-center gap-4 rounded-[1.75rem] bg-card px-5 py-4 sm:px-7">
            <div className="min-w-0 flex-1"><h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{titles[screen][0]}</h1><p className="mt-0.5 text-sm text-secondary sm:text-base">{titles[screen][1]}</p></div>
            <Reload loading={loading} onClick={reload} />
            <Button className="shrink-0 rounded-full max-sm:hidden" iconBefore={<Tag size={16} aria-hidden="true" />} onClick={() => go("offer")}>New offer</Button>
          </header>
          <main className="overflow-x-clip pb-28 lg:pb-0">
            <Stage loading={loading} nav={nav} blocks={[[300, 6], [130, 3], [130, 3], [360, 4], [360, 2]]}>{{ today: <Today orders={orders} onMove={move} products={products} onStock={(id, stock) => change(id, { stock })} />, orders: <Orders orders={orders} onMove={move} />, products: <Products products={products} onChange={change} />, offer: <Offer off={off} setOff={setOff} on={on} setOn={setOn} />, chat: <DashboardMessages helper="Shop helper" chat={chat} /> }[screen]}</Stage>
          </main>
        </div>
        <NavButtons label="Phone" name="dock" items={SCREENS} value={screen} onChange={go} className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md justify-between rounded-full bg-foreground p-1.5 lg:hidden" itemClass="min-w-12 justify-center gap-2 rounded-full px-3.5 py-3 text-sm font-bold [&:not([aria-current])>span:last-child]:hidden" onClass="text-primary-foreground" offClass="text-background" markClass="rounded-full bg-primary" />
      </Frame>
    </>
  );
}
