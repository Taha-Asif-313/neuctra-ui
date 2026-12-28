"use client";

import { useEffect, useState } from "react";
import { DM_Sans } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Input, NumberInput, Progress } from "@neuctra/ui";
import { Armchair, Check, Heart, Package, Search, ShoppingBag } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Rise } from "./dashboardKit";
import { Back, Chips, money, Phones, photo, soft, Tabs, tap, View } from "./phoneKit";

const font = DM_Sans({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.045em]";

const SCREENS = [["shop", "Shop"], ["product", "Product"], ["saved", "Saved"], ["bag", "Bag"], ["checkout", "Checkout"], ["order", "Order"]];
const TABS = [["shop", "Shop", Armchair], ["saved", "Saved", Heart], ["bag", "Bag", ShoppingBag], ["order", "Order", Package]];
// Prices are in cents. Each size adds its own amount.
const GOODS = {
  sofa: { name: "Moss sofa", kind: "Seating", price: 124000, photo: "sofa", text: "Deep green velvet on slim walnut legs. The covers come off for washing.", sizes: [["Two seats", 0], ["Three seats", 32000]] },
  stool: { name: "Perch stool", kind: "Seating", price: 8900, photo: "stool", text: "Four legs, no screws in sight. Stands at a counter or beside a bed.", sizes: [["45 cm", 0], ["65 cm", 2000]] },
  lamp: { name: "Reading lamp", kind: "Light", price: 11900, photo: "lamp", text: "A steel shade that turns wherever your book goes.", sizes: [["Table", 0], ["Floor", 4000]] },
  chair: { name: "Button chair", kind: "Seating", price: 34900, photo: "chair", text: "A small armchair with a buttoned back, made for corners.", sizes: [["One", 0], ["Pair", 31000]] },
  pots: { name: "Nesting pots", kind: "Table", price: 4600, photo: "ceramics", text: "Raw clay outside, glazed inside. They stack into each other.", sizes: [["Set of 3", 0], ["Set of 5", 2400]] },
  mug: { name: "Morning mug", kind: "Table", price: 1800, photo: "mug", text: "Holds a proper amount of tea and fits in the dishwasher.", sizes: [["300 ml", 0], ["450 ml", 400]] },
  plates: { name: "Blue plates", kind: "Table", price: 5400, photo: "vases", text: "Speckled stoneware. No two come out of the kiln the same.", sizes: [["Set of 4", 0], ["Set of 6", 2500]] },
  aloe: { name: "Little aloe", kind: "Plants", price: 2200, photo: "plant", text: "Water it every other week, then leave it alone.", sizes: [["Small", 0], ["Large", 1600]] },
};
const FREE = 15000;
const DELIVERY = 890;
const DAYS = [["thu", "Thu 12 June"], ["fri", "Fri 13 June"], ["mon", "Mon 16 June"], ["tue", "Tue 17 June"]];
const STEPS = [["Paid", "We sent you a receipt"], ["Packed", "Wrapped in paper, no foam"], ["In the van", "Ruben is driving it over"], ["At your door", "Enjoy the new corner"]];

const each = ({ id, size }) => GOODS[id].price + GOODS[id].sizes[size][1];

export default function ShopApp() {
  const [open, setOpen] = useState("stool");
  const [saved, setSaved] = useState(["lamp", "pots", "chair"]);
  const [bag, setBag] = useState([{ id: "mug", size: 0, count: 2 }, { id: "plates", size: 0, count: 1 }]);
  const [day, setDay] = useState("fri");
  const [order, setOrder] = useState({ number: 2071, step: 1, day: "thu", lines: [{ id: "lamp", size: 1, count: 1 }, { id: "aloe", size: 0, count: 1 }], running: false });
  const count = bag.reduce((sum, line) => sum + line.count, 0);
  const goods = bag.reduce((sum, line) => sum + each(line) * line.count, 0);
  const total = goods + (goods >= FREE || !goods ? 0 : DELIVERY);

  // Sample progress. Set the step from your own order updates.
  useEffect(() => {
    if (!order.running || order.step === STEPS.length - 1) return undefined;
    const timer = setTimeout(() => setOrder({ ...order, step: order.step + 1 }), 3500);
    return () => clearTimeout(timer);
  }, [order]);

  const same = (a, b) => a.id === b.id && a.size === b.size;
  const app = {
    open, setOpen, saved, bag, day, setDay, order, count, goods, total,
    save: (id) => setSaved(saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id]),
    add: (line) => setBag(bag.some((item) => same(item, line)) ? bag.map((item) => (same(item, line) ? { ...item, count: item.count + line.count } : item)) : [...bag, line]),
    change: (line, next) => setBag(next ? bag.map((item) => (same(item, line) ? { ...item, count: next } : item)) : bag.filter((item) => !same(item, line))),
    pay: () => { setOrder({ number: order.number + 1, step: 0, day, lines: bag, running: true }); setBag([]); },
  };
  return (
    <div className={font.className}>
      <Theme light={["#97391a", "#97391a", "#ffffff", "#231a17", "#665650", "#f5f0ed", "#ffffff", "#e6dcd7"]} dark={["#b04826", "#f5a98c", "#14100e", "#f7efeb", "#c0afa8", "#272019", "#1c1613", "#3a2f2a"]} />
      <Phones
        name="Plinth"
        screens={SCREENS}
        className="bg-background text-[#231a17] md:bg-[#f0b79d]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => !["product", "checkout"].includes(phone.id) && <Tabs app={phone} items={TABS} counts={{ bag: count }} className="mx-5 mb-3 grid grid-cols-4 rounded-full bg-muted p-1.5 pb-1.5! md:mb-4" itemClass="min-h-13 justify-center gap-1.5 rounded-full [&>b]:absolute [&>b]:right-2 [&>b]:top-1 [&>b]:bg-primary [&>b]:text-primary-foreground [&>span:not([aria-hidden])]:sr-only" onClass="text-background" offClass="text-foreground" markClass="rounded-full bg-foreground" iconSize={21} />}
      />
    </div>
  );
}

const Save = ({ id, saved, save, className = "bg-white text-[#231a17]" }) => {
  const on = saved.includes(id);
  return <button type="button" aria-label={`Save ${GOODS[id].name}`} aria-pressed={on} onClick={() => save(id)} className={`grid size-11 place-items-center rounded-full ${tap} ${className}`}><motion.span key={String(on)} initial={{ scale: on ? 0.5 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}><Heart size={19} aria-hidden="true" className={on ? "fill-[#97391a] text-[#97391a]" : ""} /></motion.span></button>;
};

function Item({ id, order, saved, save, setOpen, go }) {
  const item = GOODS[id];
  return (
    <motion.li layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.4, delay: order * 0.04, ease: EASE }} className="relative">
      <button type="button" onClick={() => { setOpen(id); go("product"); }} className={`block w-full text-left ${soft} ${tap}`}>
        <img src={photo(item.photo)} alt="" className={`aspect-[4/5] w-full object-cover ${soft}`} />
        <span className="mt-2.5 block px-1 font-semibold leading-tight">{item.name}</span><span className="block px-1 text-sm text-secondary">{money(item.price)}</span>
      </button>
      <div className="absolute right-2 top-2"><Save id={id} saved={saved} save={save} /></div>
    </motion.li>
  );
}

function Shop(app) {
  const [kind, setKind] = useState("All");
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const found = Object.keys(GOODS).filter((id) => (kind === "All" || GOODS[id].kind === kind) && GOODS[id].name.toLowerCase().includes(words));
  const front = kind === "All" && !words;
  return (
    <View>
      <div className="flex items-baseline justify-between"><h2 className={title}>Plinth</h2><p className="text-sm text-secondary">{found.length} things</p></div>
      <Input type="search" label="Search the shop" labelClassName="sr-only" placeholder="Try “stool”" value={query} onChange={(event) => setQuery(event.target.value)} size="lg" prefixIcon={Search} wrapperClassName="mt-4" />
      <Chips label="Kind" items={["All", "Seating", "Light", "Table", "Plants"].map((name) => [name, name])} value={kind} onChange={setKind} className="mt-3" />
      {front && <Rise className="mt-4"><button type="button" onClick={() => { app.setOpen("sofa"); app.go("product"); }} className={`relative block w-full overflow-hidden bg-[#f3dcd3] text-left text-[#231a17] ${soft} ${tap}`}><img src={photo("sofa")} alt="" className="aspect-[3/2] w-full object-cover" /><span className="flex items-center justify-between px-5 py-4"><span><b className="block font-semibold">Moss sofa</b><span className="text-sm">Back in stock</span></span><span className="font-semibold">{money(GOODS.sofa.price)}</span></span></button></Rise>}
      <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6"><AnimatePresence initial={false} mode="popLayout">{found.filter((id) => !front || id !== "sofa").map((id, order) => <Item key={id} id={id} order={order} {...app} />)}</AnimatePresence></ul>
      {!found.length && <p role="status" className="mt-6 text-secondary">Nothing here is called “{query}”. Try a shorter word.</p>}
    </View>
  );
}

function Product({ open, saved, save, add, go }) {
  const item = GOODS[open];
  const [size, setSize] = useState(0);
  const [amount, setAmount] = useState(1);
  const [added, setAdded] = useState(false);
  const line = { id: open, size, count: amount };
  const change = (set) => (value) => { set(value); setAdded(false); };
  return (
    <View flush foot={added ? <Button size="lg" fullWidth className="rounded-full!" iconBefore={<Check size={18} aria-hidden="true" />} onClick={() => go("bag")}>Added. Go to bag</Button> : <Button size="lg" fullWidth className="rounded-full!" onClick={() => { add(line); setAdded(true); }}>Add for {money(each(line) * amount)}</Button>}>
      <div className="relative">
        <motion.img initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 0.9, ease: EASE }} src={photo(item.photo)} alt={item.name} className="h-[22rem] w-full origin-top object-cover md:h-[21rem]" />
        <div className="absolute inset-x-5 top-5 flex justify-between md:top-12"><Back label="Back to shop" onClick={() => go("shop")} className="bg-white text-[#231a17]" /><Save id={open} saved={saved} save={save} /></div>
      </div>
      <div className="relative -mt-8 rounded-t-[2.25rem] bg-background px-5 pt-6 [corner-shape:squircle]">
        <div className="flex items-start justify-between gap-3"><h2 className={title}>{item.name}</h2><p className="pt-1.5 text-lg font-semibold tabular-nums"><Count value={each(line)} format={(value) => money(Math.round(value))} /></p></div>
        <p className="mt-2 text-secondary">{item.text}</p>
        <Chips label="Size" items={item.sizes.map(([name], index) => [index, name])} value={size} onChange={change(setSize)} className="mt-4" />
        <NumberInput label="How many" min={1} max={9} value={amount} onChange={(value) => change(setAmount)(Number(value) || 1)} wrapperClassName="mt-4" />
      </div>
    </View>
  );
}

function Saved(app) {
  return (
    <View>
      <h2 className={title}>{app.saved.length ? `${app.saved.length} saved for later` : "Nothing saved yet"}</h2>
      <p className="mt-2 text-secondary">{app.saved.length ? "Tap a heart to let one go." : "Tap the heart on anything you like and it waits here."}</p>
      <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6"><AnimatePresence initial={false} mode="popLayout">{app.saved.map((id, order) => <Item key={id} id={id} order={order} {...app} />)}</AnimatePresence></ul>
      {!app.saved.length && <Button size="lg" className="mt-2 rounded-full!" onClick={() => app.go("shop")}>Look around</Button>}
    </View>
  );
}

function Bag({ bag, change, goods, total, go }) {
  const left = Math.max(0, FREE - goods);
  if (!bag.length) return <View className="flex flex-col"><img src={photo("living")} alt="A bright room with white chairs and a black lamp" className={`aspect-square w-full object-cover ${soft}`} /><h2 className={`mt-6 ${title}`}>Your bag is empty</h2><p className="mt-2 text-secondary">Eight things are waiting in the shop.</p><Button size="lg" className="mt-5 self-start rounded-full!" onClick={() => go("shop")}>Go to the shop</Button></View>;
  return (
    <View foot={<Button size="lg" fullWidth className="rounded-full!" onClick={() => go("checkout")}>Check out {money(total)}</Button>}>
      <h2 className={title}>Your bag</h2>
      <div className="mt-4 rounded-[1.5rem] bg-muted p-4"><p role="status" className="text-sm font-semibold">{left ? `${money(left)} to go for free delivery` : "Delivery is on us"}</p><Progress label="Free delivery" value={Math.min(goods, FREE)} max={FREE} className="mt-3" trackClassName="bg-border" /></div>
      <ul className="mt-4"><AnimatePresence initial={false}>{bag.map((line) => {
        const item = GOODS[line.id];
        return <motion.li key={`${line.id}${line.size}`} layout exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.3, ease: EASE }} className="flex items-center gap-4 py-3"><img src={photo(item.photo)} alt="" className="size-24 shrink-0 rounded-[1.5rem] object-cover [corner-shape:squircle]" /><div className="min-w-0 flex-1"><p className="font-semibold leading-tight">{item.name}</p><p className="text-sm text-secondary">{item.sizes[line.size][0]}</p><div className="mt-2 flex items-center justify-between"><div className="flex items-center rounded-full bg-muted"><button type="button" aria-label={`One less ${item.name}`} onClick={() => change(line, line.count - 1)} className={`size-11 rounded-full text-lg ${tap}`}>−</button><span className="w-5 text-center font-semibold tabular-nums">{line.count}</span><button type="button" aria-label={`One more ${item.name}`} disabled={line.count === 9} onClick={() => change(line, line.count + 1)} className={`size-11 rounded-full text-lg disabled:opacity-40 ${tap}`}>+</button></div><span className="font-semibold tabular-nums">{money(each(line) * line.count)}</span></div></div></motion.li>;
      })}</AnimatePresence></ul>
      <dl className="mt-3 grid gap-2 border-t border-border pt-4">{[["Things", money(goods)], ["Delivery", left ? money(DELIVERY) : "Free"]].map(([name, value]) => <div key={name} className="flex justify-between text-secondary"><dt>{name}</dt><dd className="tabular-nums">{value}</dd></div>)}<div className="flex justify-between text-xl font-semibold"><dt>Total</dt><dd><Count value={total} format={(value) => money(Math.round(value))} /></dd></div></dl>
    </View>
  );
}

function Checkout({ bag, count, day, setDay, total, pay, go }) {
  const [address, setAddress] = useState("Lijnbaan 14, Delft");
  const ready = bag.length > 0 && address.trim().length > 5;
  return (
    <View foot={<Button size="lg" fullWidth className="rounded-full!" disabled={!ready} onClick={() => { pay(); go("order"); }}>Place sample order</Button>}>
      <Back label="Back to bag" onClick={() => go("bag")} />
      <h2 className={`mt-5 ${title}`}>When should we ring the bell?</h2>
      <div role="group" aria-label="Delivery day" className="mt-5 grid grid-cols-2 gap-2.5">{DAYS.map(([id, name]) => <button key={id} type="button" aria-pressed={day === id} onClick={() => setDay(id)} className={`flex min-h-24 flex-col justify-between p-4 text-left font-semibold transition-colors duration-300 ${soft} ${tap} ${day === id ? "bg-primary text-primary-foreground" : "bg-muted"}`}><span className="flex h-5 items-center justify-between text-sm">{name.slice(0, 3)}{day === id && <Check size={18} aria-hidden="true" />}</span><span className="text-lg">{name.slice(4)}</span></button>)}</div>
      <Input label="Address" name="address" value={address} onChange={(event) => setAddress(event.target.value)} size="lg" wrapperClassName="mt-5" />
      <div className={`mt-5 flex items-center justify-between bg-[#f3dcd3] p-5 text-[#231a17] ${soft}`}><span>{count} {count === 1 ? "thing" : "things"}</span><b className="text-2xl font-semibold tracking-tight">{money(total)}</b></div>
      {/* Connect your own payment provider here. */}
      <p className="mt-4 text-sm text-secondary">This is a sample, so nothing is charged.</p>
    </View>
  );
}

function Order({ order }) {
  return (
    <View tabIndex={0} aria-label="Order steps" role="region">
      <p className="text-sm font-semibold text-secondary">Order {order.number}</p>
      <h2 aria-live="polite" className={title}>{STEPS[order.step][0]}</h2>
      <ul className="mt-5 grid grid-cols-2 gap-3">{order.lines.map((line) => <li key={`${line.id}${line.size}`}><img src={photo(GOODS[line.id].photo)} alt="" className={`aspect-square w-full object-cover ${soft}`} /><p className="mt-2 text-sm font-semibold">{line.count} × {GOODS[line.id].name}</p></li>)}</ul>
      <ol className="mt-6">{STEPS.map(([name, text], index) => {
        const done = index <= order.step;
        return <li key={name} aria-current={index === order.step ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">{index < STEPS.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[1.0625rem] top-9 w-0.5 bg-muted"><motion.span initial={false} animate={{ scaleY: index < order.step ? 1 : 0 }} transition={{ duration: 0.6, ease: EASE }} className="block size-full origin-top bg-primary" /></span>}<span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-500 ${done ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{done && <Check size={17} />}</span><span><b className="block font-semibold">{name}</b><span className="text-sm text-secondary">{text}</span></span></li>;
      })}</ol>
      <p className={`mt-6 bg-muted p-5 ${soft}`}><span className="block text-sm text-secondary">Arrives</span><b className="text-lg font-semibold">{DAYS.find(([id]) => id === order.day)[1]}, 9:00 to 13:00</b></p>
    </View>
  );
}

const PAGES = { shop: Shop, product: Product, saved: Saved, bag: Bag, checkout: Checkout, order: Order };
