"use client";

import { useEffect, useState } from "react";
import { Funnel_Display } from "next/font/google";
import { motion } from "framer-motion";
import { Button, Checkbox, Input, NumberInput, Rating } from "@neuctra/ui";
import { Bike, Check, MapPin, Phone, Plus, Search, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { Theme } from "./compactKit";
import { EASE } from "./dashboardKit";
import { Back, money, Phones, photo, Tabs, tap, View } from "./phoneKit";

const font = Funnel_Display({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[2rem] font-bold leading-[1.05] tracking-[-0.035em]";
const yellow = "bg-[#ffc928] text-[#1c1714]";

const SCREENS = [["start", "Address"], ["home", "Kitchens"], ["menu", "Menu"], ["dish", "Dish"], ["basket", "Basket"], ["track", "On its way"]];
const TABS = [["home", "Food", UtensilsCrossed], ["basket", "Basket", ShoppingBag], ["track", "Order", Bike]];
const KITCHENS = {
  patty: { name: "Patty Harbour", kind: "Burgers", photo: "burger-fries", minutes: 25, stars: 4.8, text: "Smashed on a hot plate, never frozen", dishes: ["smash", "bun", "wings", "fries"] },
  nonna: { name: "Nonna Pia", kind: "Pizza", photo: "margherita", minutes: 30, stars: 4.7, text: "Dough that rests for two days", dishes: ["margherita", "corner", "penne"] },
  wok: { name: "Tin Wok", kind: "Noodles", photo: "noodles", minutes: 20, stars: 4.6, text: "One pan, one cook, very hot", dishes: ["noodles", "rice", "skewers"] },
  green: { name: "Plot Nine", kind: "Salads", photo: "green-bowl", minutes: 15, stars: 4.9, text: "Bowls packed when you order", dishes: ["bowl", "salmon", "soda"] },
};
// Prices are in cents, so sums never drift.
const DISHES = {
  smash: ["Double smash", 1150, "burger", "Two thin patties, cheese, pickles and house sauce."],
  bun: ["Pulled chicken bun", 1090, "chicken-bun", "Slow chicken, slaw and mustard in a soft bun."],
  wings: ["Sticky wings", 850, "wings", "Six wings with sesame, red onion and a cool dip."],
  fries: ["Skin-on fries", 420, "fries", "Twice fried, with sea salt."],
  margherita: ["Margherita", 1050, "margherita", "Tomato, mozzarella and a lot of basil."],
  corner: ["Four cheese", 1290, "pizza", "Baked until the edges go dark."],
  penne: ["Penne arrabbiata", 980, "penne", "Tomato, garlic and dried chilli."],
  noodles: ["Egg noodles", 1180, "noodles", "Soft eggs, carrot, greens and broth."],
  rice: ["Prawn fried rice", 1240, "stew", "Prawns, lemon and spring onion."],
  skewers: ["Chicken skewers", 980, "skewers", "Four skewers with three sauces."],
  bowl: ["Garden bowl", 1140, "green-bowl", "Avocado, chickpeas, pumpkin and tomato."],
  salmon: ["Salmon and corn", 1290, "salad", "Warm salmon, corn, egg and red cabbage."],
  soda: ["Mint soda", 390, "mint-soda", "Lime, mint and fizzy water."],
};
const EXTRAS = { cheese: ["Extra cheese", 120], hot: ["Hot sauce", 60], pickles: ["Pickles", 80] };
const LARGE = 300;
const DELIVERY = 290;
const STEPS = [["Order received", "The kitchens said yes"], ["In the pan", "Your food is being made"], ["On the bike", "Joost is riding to you"], ["At your door", "Enjoy your dinner"]];
// Where the rider is on the map at each step.
const RIDE = [[48, 158], [48, 158], [176, 92], [284, 44]];

const price = ({ dish, large, extras }) => DISHES[dish][1] + (large ? LARGE : 0) + extras.reduce((sum, key) => sum + EXTRAS[key][1], 0);

export default function FoodApp() {
  const [address, setAddress] = useState("Lijnbaan 14");
  const [kitchen, setKitchen] = useState("patty");
  const [choice, setChoice] = useState({ dish: "smash", large: false, extras: ["cheese"], count: 1 });
  const [basket, setBasket] = useState([{ dish: "smash", large: false, extras: ["cheese"], count: 1 }, { dish: "noodles", large: false, extras: [], count: 2 }]);
  const [order, setOrder] = useState({ number: 318, step: 2, running: false });
  const count = basket.reduce((sum, line) => sum + line.count, 0);
  const food = basket.reduce((sum, line) => sum + price(line) * line.count, 0);

  // Sample progress. Set the step from your own order updates.
  useEffect(() => {
    if (!order.running || order.step === STEPS.length - 1) return undefined;
    const timer = setTimeout(() => setOrder({ ...order, step: order.step + 1 }), 3500);
    return () => clearTimeout(timer);
  }, [order]);

  const add = (line) => {
    const same = (item) => item.dish === line.dish && item.large === line.large && [...item.extras].sort().join() === [...line.extras].sort().join();
    setBasket(basket.some(same) ? basket.map((item) => (same(item) ? { ...item, count: item.count + line.count } : item)) : [...basket, line]);
  };
  const app = { address, setAddress, kitchen, setKitchen, choice, setChoice, basket, setBasket, order, setOrder, count, food, add };

  return (
    <div className={font.className}>
      <Theme light={["#c2260c", "#b0220a", "#ffffff", "#1c1714", "#5d534d", "#f6f1ec", "#ffffff", "#e8ddd5"]} dark={["#d13a1c", "#ff9a80", "#130f0d", "#f8f1ec", "#c2b4ab", "#261f1b", "#1b1512", "#3a302a"]} />
      <Phones
        name="Ladle"
        screens={SCREENS}
        className="bg-background text-[#1c1714] md:bg-[#ffc928]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => !["start", "menu", "dish"].includes(phone.id) && <Tabs app={phone} items={TABS} counts={{ basket: count }} className="flex gap-1 border-t border-border bg-background px-3 pt-2" itemClass={`flex-1 justify-center rounded-full font-semibold ${phone.items?.length > 3 ? "min-h-14! flex-col gap-1 px-0 text-[0.6875rem] [&_b]:absolute [&_b]:right-1 [&_b]:top-0" : "gap-2 px-2 text-sm"}`} onClass="text-primary-foreground" offClass="text-secondary" markClass="rounded-full bg-primary" />}
      />
    </div>
  );
}

function Start({ address, setAddress, go }) {
  const ready = address.trim().length > 3;
  return (
    <View flush className={`flex flex-col pb-0! ${yellow}`}>
      <div className="px-5 pt-8 md:pt-16"><p className="text-xl font-bold tracking-tight">Ladle</p><h2 className="mt-5 text-balance text-[3rem] font-bold leading-[0.95] tracking-[-0.05em]">Four kitchens, one doorbell</h2></div>
      <div className="relative min-h-52 flex-1"><img src={photo("salad")} alt="A paper bowl with salmon, corn, egg and red cabbage" className="absolute left-1/2 top-1/2 aspect-square h-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover" /></div>
      <form onSubmit={(event) => { event.preventDefault(); if (ready) go("home"); }} className="rounded-t-[2rem] bg-background px-5 pb-8 pt-6 text-foreground">
        <Input label="Where are you eating?" name="address" value={address} onChange={(event) => setAddress(event.target.value)} size="lg" prefixIcon={MapPin} />
        <Button type="submit" size="lg" fullWidth disabled={!ready} className="mt-4">Show me dinner</Button>
      </form>
    </View>
  );
}

function Home({ address, setKitchen, go }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("All");
  const words = query.trim().toLowerCase();
  const found = Object.entries(KITCHENS).filter(([, item]) => (kind === "All" || item.kind === kind) && [item.name, item.kind, ...item.dishes.map((dish) => DISHES[dish][0])].join(" ").toLowerCase().includes(words));
  const open = (id) => { setKitchen(id); go("menu"); };
  return (
    <View>
      <button type="button" onClick={() => go("start")} className={`-ml-1 flex min-h-11 max-w-full items-center gap-2 rounded-lg px-1 text-sm font-semibold ${tap}`}><MapPin size={18} aria-hidden="true" className="shrink-0" style={{ color: "var(--lift)" }} /><span className="truncate">{address}</span><span className="sr-only">Change address</span></button>
      <h2 className={`mt-1 ${title}`}>What sounds good?</h2>
      <Input type="search" label="Search kitchens and dishes" labelClassName="sr-only" placeholder="Try “noodles”" value={query} onChange={(event) => setQuery(event.target.value)} size="lg" prefixIcon={Search} wrapperClassName="mt-4" />
      <div role="group" aria-label="Kind of food" className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none]">{["All", ...Object.values(KITCHENS).map((item) => item.kind)].map((item) => <button key={item} type="button" aria-pressed={kind === item} onClick={() => setKind(item)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${tap} ${kind === item ? "bg-foreground text-background" : "bg-muted text-foreground"}`}>{item}</button>)}</div>
      <ul className="mt-5 grid gap-6">{found.map(([id, item], index) => (
        <li key={id}><button type="button" onClick={() => open(id)} className={`block w-full rounded-[1.5rem] text-left ${tap}`}>
          <span className="relative block"><img src={photo(item.photo)} alt="" loading={index ? "lazy" : undefined} className="aspect-[2/1] w-full rounded-[1.5rem] object-cover" /><span className={`absolute bottom-3 left-3 rounded-full px-3 py-1 text-sm font-bold ${yellow}`}>{item.minutes} min</span></span>
          <span className="mt-3 flex items-baseline justify-between gap-3"><b className="text-lg tracking-tight">{item.name}</b><span className="shrink-0 text-sm font-semibold tabular-nums">{item.stars} of 5</span></span>
          <span className="block text-sm text-secondary">{item.text}</span>
        </button></li>
      ))}</ul>
      {!found.length && <div className="mt-6 rounded-[1.5rem] bg-muted p-5"><p className="font-semibold">Nothing for “{query}” here</p><p className="mt-1 text-sm text-secondary">Try a dish, or look at all four kitchens.</p><Button variant="outline" className="mt-4" onClick={() => { setQuery(""); setKind("All"); }}>Show all kitchens</Button></div>}
    </View>
  );
}

function Menu({ kitchen, setChoice, add, count, food, go }) {
  const item = KITCHENS[kitchen];
  const plain = (dish) => ({ dish, large: false, extras: [], count: 1 });
  return (
    <View flush foot={<Button size="lg" fullWidth onClick={() => go("basket")}>{count ? `Basket, ${count} for ${money(food)}` : "Basket is empty"}</Button>}>
      <div className="relative"><img src={photo(item.photo)} alt="" className="h-60 w-full object-cover md:h-64" /><Back label="Back to kitchens" onClick={() => go("home")} className="absolute left-5 top-5 bg-white text-[#1c1714] md:top-12" /></div>
      <div className="relative -mt-7 rounded-t-[2rem] bg-background px-5 pt-6">
        <h2 className={title}>{item.name}</h2><p className="mt-2 text-secondary">{item.text}. {item.minutes} minutes to your door.</p>
        <ul className="mt-4 divide-y divide-border">{item.dishes.map((id) => {
          const [name, cents, image, text] = DISHES[id];
          return <li key={id} className="flex items-center gap-3 py-4"><button type="button" onClick={() => { setChoice(plain(id)); go("dish"); }} className={`flex min-w-0 flex-1 items-center gap-4 rounded-2xl text-left ${tap}`}><img src={photo(image)} alt="" className="size-20 shrink-0 rounded-2xl object-cover" /><span className="min-w-0"><b className="block leading-tight">{name}</b><span className="mt-1 line-clamp-2 text-sm leading-snug text-secondary">{text}</span><span className="mt-1 block text-sm font-semibold tabular-nums">{money(cents)}</span></span></button><button type="button" aria-label={`Add ${name}`} onClick={() => add(plain(id))} className={`grid size-11 shrink-0 place-items-center rounded-full ${yellow} ${tap}`}><Plus size={20} aria-hidden="true" /></button></li>;
        })}</ul>
      </div>
    </View>
  );
}

function Dish({ choice, setChoice, add, go }) {
  const [name, cents, image, text] = DISHES[choice.dish];
  const set = (change) => setChoice({ ...choice, ...change });
  return (
    <View flush foot={<div className="flex items-center gap-3"><NumberInput aria-label="How many" min={1} max={20} value={choice.count} onChange={(value) => set({ count: value ?? 1 })} wrapperClassName="w-32 shrink-0" /><Button size="lg" className="flex-1" onClick={() => { add(choice); go("basket"); }}>Add {money(price(choice) * choice.count)}</Button></div>}>
      <div className="relative"><img src={photo(image)} alt="" className="h-72 w-full object-cover" /><Back label="Back to menu" onClick={() => go("menu")} className="absolute left-5 top-5 bg-white text-[#1c1714] md:top-12" /></div>
      <div className="px-5 pt-5">
        <h2 className={title}>{name}</h2><p className="mt-2 text-secondary">{text}</p>
        <div role="group" aria-label="Size" className="mt-5 grid grid-cols-2 gap-2">{[[false, "Regular", cents], [true, "Large", cents + LARGE]].map(([large, label, sum]) => <button key={label} type="button" aria-pressed={choice.large === large} onClick={() => set({ large })} className={`min-h-16 rounded-2xl px-4 text-left ${tap} ${choice.large === large ? yellow : "bg-muted text-foreground"}`}><b className="block">{label}</b><span className="text-sm tabular-nums">{money(sum)}</span></button>)}</div>
        <h3 className="mt-6 font-bold">Extras</h3>
        <ul className="mt-1 divide-y divide-border">{Object.entries(EXTRAS).map(([key, [label, sum]]) => <li key={key} className="flex min-h-12 items-center justify-between gap-3"><Checkbox label={label} checked={choice.extras.includes(key)} onCheckedChange={(on) => set({ extras: on ? [...choice.extras, key] : choice.extras.filter((item) => item !== key) })} labelClassName="min-h-11 flex-row-reverse" /><span className="text-sm tabular-nums text-secondary">{money(sum)}</span></li>)}</ul>
      </div>
    </View>
  );
}

function Basket({ basket, setBasket, address, food, order, setOrder, go }) {
  const [tip, setTip] = useState(100);
  const change = (index, count) => setBasket(count ? basket.map((line, place) => (place === index ? { ...line, count } : line)) : basket.filter((_, place) => place !== index));
  if (!basket.length) return <View><h2 className={title}>Your basket is empty</h2><p className="mt-3 text-secondary">Pick from any kitchen. It all comes on one bike.</p><img src={photo("fries")} alt="" className="mt-6 aspect-[4/3] w-full rounded-[1.5rem] object-cover" /><Button size="lg" fullWidth className="mt-6" onClick={() => go("home")}>See the kitchens</Button></View>;
  const pay = () => { setOrder({ number: order.number + 1, step: 0, running: true }); setBasket([]); go("track"); };
  return (
    <View foot={<Button size="lg" fullWidth onClick={pay}>Pay {money(food + DELIVERY + tip)}</Button>}>
      <h2 className={title}>Your basket</h2><p className="mt-2 text-secondary">To {address}, in about 30 minutes.</p>
      <ul className="mt-4 divide-y divide-border">{basket.map((line, index) => {
        const [name, , image] = DISHES[line.dish];
        return <li key={`${line.dish}${line.large}${line.extras}`} className="flex gap-4 py-4"><img src={photo(image)} alt="" className="size-16 shrink-0 rounded-2xl object-cover" /><div className="min-w-0 flex-1"><p className="flex justify-between gap-3 font-semibold"><span>{name}</span><span className="tabular-nums">{money(price(line) * line.count)}</span></p><p className="text-sm text-secondary">{[line.large ? "Large" : "Regular", ...line.extras.map((key) => EXTRAS[key][0].toLowerCase())].join(", ")}</p><NumberInput aria-label={`How many ${name}`} min={0} max={20} value={line.count} onChange={(value) => value !== null && change(index, value)} wrapperClassName="mt-2 w-32" /></div></li>;
      })}</ul>
      <div role="group" aria-label="Tip for the rider" className={`mt-2 rounded-[1.5rem] p-4 ${yellow}`}><p className="font-bold">Tip for the rider</p><div className="mt-3 grid grid-cols-4 gap-2">{[0, 100, 200, 300].map((cents) => <button key={cents} type="button" aria-pressed={tip === cents} onClick={() => setTip(cents)} className={`min-h-11 rounded-full text-sm font-semibold ${tap} ${tip === cents ? "bg-[#1c1714] text-white" : "bg-white text-[#1c1714]"}`}>{cents ? `€${cents / 100}` : "None"}</button>)}</div></div>
      <dl className="mt-5 grid gap-2 text-sm">{[["Food", food], ["One delivery", DELIVERY], ["Tip", tip]].map(([label, cents]) => <div key={label} className="flex justify-between"><dt className="text-secondary">{label}</dt><dd className="tabular-nums">{money(cents)}</dd></div>)}</dl>
    </View>
  );
}

function Track({ address, order }) {
  const [stars, setStars] = useState(0);
  const [x, y] = RIDE[order.step];
  const done = order.step === STEPS.length - 1;
  return (
    <View flush>
      <div className="relative bg-[#ffe08a]">
        <svg viewBox="0 0 340 220" role="img" aria-label={`Map with the rider ${done ? "at your door" : "on the way to you"}`} className="block w-full"><path d="M-10 190 120 60 350 170M20-10 220 240M-10 80 350 10M130-10 90 240M290-10 250 240" fill="none" stroke="#fff" strokeWidth="13" /><path d="M48 158 120 60 176 92 284 44" fill="none" stroke="#1c1714" strokeWidth="4" strokeLinejoin="round" strokeDasharray="1 9" strokeLinecap="round" /><circle cx="284" cy="44" r="12" fill="#1c1714" /><circle cx="284" cy="44" r="4" fill="#fff" /><motion.g initial={false} animate={{ x, y }} transition={{ duration: 1.6, ease: EASE }}><circle r="17" fill="#c2260c" stroke="#fff" strokeWidth="4" /><circle r="5" fill="#fff" /></motion.g></svg>
      </div>
      <div className="relative -mt-6 rounded-t-[2rem] bg-background px-5 pt-6">
        <p className="text-sm text-secondary">Order {order.number}, to {address}</p>
        <h2 aria-live="polite" className={`mt-1 ${title}`}>{done ? "Dinner is here" : `${[30, 22, 9][order.step]} minutes to go`}</h2>
        <ol className="mt-5">{STEPS.map(([name, text], index) => {
          const past = index <= order.step;
          return <li key={name} aria-current={index === order.step ? "step" : undefined} className="relative flex gap-4 pb-5 last:pb-0">{index < STEPS.length - 1 && <span aria-hidden="true" className={`absolute bottom-0 left-[0.9375rem] top-8 w-0.5 ${index < order.step ? "bg-primary" : "bg-border"}`} />}<span className={`grid size-8 shrink-0 place-items-center rounded-full ${past ? "bg-primary text-primary-foreground" : "bg-muted text-secondary"}`}>{past ? <Check size={16} aria-hidden="true" /> : <span className="text-sm">{index + 1}</span>}</span><span><b className="block leading-tight">{name}</b><span className="text-sm text-secondary">{text}</span></span></li>;
        })}</ol>
        {done
          ? <div className="mt-6 rounded-[1.5rem] bg-muted p-5"><p className="font-bold">{stars ? "Thank you, we told the cooks" : "How was it?"}</p><Rating value={stars} onChange={setStars} label="Rate this order" className="mt-2" /></div>
          : <div className="mt-6 flex items-center gap-4 rounded-[1.5rem] bg-muted p-3"><img src={photo("rider")} alt="" className="size-16 rounded-2xl object-cover" /><p className="flex-1"><b className="block">Joost</b><span className="text-sm text-secondary">Your rider tonight</span></p><a href="tel:+31201234567" aria-label="Call Joost" className={`grid size-12 place-items-center rounded-full bg-foreground text-background ${tap}`}><Phone size={20} aria-hidden="true" /></a></div>}
      </div>
    </View>
  );
}

const PAGES = { start: Start, home: Home, menu: Menu, dish: Dish, basket: Basket, track: Track };
