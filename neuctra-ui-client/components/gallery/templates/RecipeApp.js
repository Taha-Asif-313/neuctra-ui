"use client";

import { useEffect, useState } from "react";
import { Nunito } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Checkbox } from "@neuctra/ui";
import { ArrowRight, CalendarDays, ChefHat, Clock, ListChecks, Pause, Play, Refrigerator, Soup, Users } from "lucide-react";
import { Theme } from "./compactKit";
import { EASE, Rise } from "./dashboardKit";
import { Back, Chips, Phones, photo, Ring, soft, Tabs, tap, View } from "./phoneKit";

const font = Nunito({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[2rem] font-extrabold leading-[1.08] tracking-[-0.035em]";
const lime = "bg-[#cfe8a9] text-[#1b2512]";

const SCREENS = [["recipes", "Recipes"], ["recipe", "One recipe"], ["cook", "Cooking"], ["week", "The week"], ["list", "Shopping list"], ["cupboard", "Cupboard"]];
const TABS = [["recipes", "Recipes", Soup], ["cook", "Cook", ChefHat], ["week", "Week", CalendarDays], ["list", "List", ListChecks], ["cupboard", "Cupboard", Refrigerator]];
// needs: [thing, amount for one person, unit]. steps: [text, seconds on the timer or 0].
const RECIPES = {
  noodles: { name: "Egg noodle bowl", photo: "noodles", minutes: 20, kind: "Quick", needs: [["Noodles", 90, "g"], ["Eggs", 1, ""], ["Carrots", 1, ""], ["Spinach", 40, "g"], ["Soy sauce", 1, "tbsp"]], steps: [["Boil the eggs, then drop them in cold water.", 420], ["Cook the noodles in the same pan.", 240], ["Slice the carrots as thin as you can.", 0], ["Stir soy sauce into hot water, add everything and serve.", 0]] },
  penne: { name: "Penne arrabbiata", photo: "penne", minutes: 25, kind: "Quick", needs: [["Penne", 100, "g"], ["Tomatoes", 2, ""], ["Garlic", 1, "clove"], ["Chilli", 1, "pinch"], ["Olive oil", 1, "tbsp"]], steps: [["Warm the oil with sliced garlic. Keep it pale.", 120], ["Add chopped tomatoes and chilli, then let it thicken.", 720], ["Boil the penne until it still has a bite.", 600], ["Toss the pasta in the sauce for one minute.", 60]] },
  salmon: { name: "Salmon and corn bowl", photo: "salad", minutes: 30, kind: "Fresh", needs: [["Salmon", 120, "g"], ["Corn", 60, "g"], ["Eggs", 1, ""], ["Red cabbage", 50, "g"], ["Lemon", 0.5, ""]], steps: [["Heat the oven to 200 degrees and salt the salmon.", 0], ["Bake the salmon until it flakes.", 720], ["Boil the eggs.", 420], ["Shred the cabbage, squeeze the lemon and build the bowl.", 0]] },
  rice: { name: "Prawn fried rice", photo: "stew", minutes: 20, kind: "Quick", needs: [["Rice", 80, "g"], ["Prawns", 100, "g"], ["Lemon", 0.5, ""], ["Spring onions", 2, ""], ["Garlic", 1, "clove"]], steps: [["Cook the rice and spread it on a plate to cool.", 660], ["Fry the prawns with garlic until they turn pink.", 180], ["Add the rice and leave it alone so it crisps.", 240], ["Finish with lemon and spring onions.", 0]] },
  garden: { name: "Garden bowl", photo: "green-bowl", minutes: 15, kind: "Fresh", needs: [["Avocado", 0.5, ""], ["Chickpeas", 100, "g"], ["Tomatoes", 1, ""], ["Spinach", 50, "g"], ["Olive oil", 1, "tbsp"]], steps: [["Rinse the chickpeas and dry them well.", 0], ["Fry them until they jump around.", 360], ["Cut the vegetables, build the bowl and pour over the oil.", 0]] },
  pizza: { name: "Margherita", photo: "margherita", minutes: 40, kind: "Weekend", needs: [["Pizza dough", 220, "g"], ["Tomatoes", 1, ""], ["Mozzarella", 80, "g"], ["Basil", 4, "leaves"], ["Olive oil", 1, "tbsp"]], steps: [["Heat the oven as hot as it goes, with the tray inside.", 1200], ["Stretch the dough by hand. No rolling pin.", 0], ["Add crushed tomatoes and torn mozzarella, then bake.", 480], ["Basil and oil go on last.", 0]] },
};
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const IDS = Object.keys(RECIPES);
const THINGS = [...new Set(IDS.flatMap((id) => RECIPES[id].needs.map(([name]) => name)))].sort();

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const amount = (number, unit) => `${Number.isInteger(number) ? number : number.toFixed(1)}${unit === "g" ? " g" : unit ? ` ${unit}` : ""}`;

export default function RecipeApp() {
  const [open, setOpen] = useState("noodles");
  const [people, setPeople] = useState(2);
  const [week, setWeek] = useState(["penne", null, "garden", null, "noodles", "pizza", null]);
  const [have, setHave] = useState(["Olive oil", "Garlic", "Eggs", "Soy sauce", "Rice", "Chilli"]);
  const [ticked, setTicked] = useState([]);
  const [cook, setCook] = useState({ id: "noodles", step: 0, left: 420, running: false });

  useEffect(() => {
    if (!cook.running) return undefined;
    const timer = setTimeout(() => setCook({ ...cook, left: cook.left - 1, running: cook.left > 1 }), 1000);
    return () => clearTimeout(timer);
  }, [cook]);

  const toStep = (id, step) => setCook({ id, step, left: RECIPES[id].steps[step][1], running: false });
  const toggle = (list, set) => (name) => set(list.includes(name) ? list.filter((item) => item !== name) : [...list, name]);
  // The list is the week's dinners for everybody, minus what the cupboard already holds.
  const shopping = {};
  for (const id of week) if (id) for (const [name, one, unit] of RECIPES[id].needs) if (!have.includes(name)) shopping[name] = [(shopping[name]?.[0] ?? 0) + one * people, unit];
  const app = { open, setOpen, people, setPeople, week, setWeek, have, own: toggle(have, setHave), ticked, tick: toggle(ticked, setTicked), cook, setCook, toStep, shopping };
  return (
    <div className={font.className}>
      <Theme light={["#35641c", "#35641c", "#ffffff", "#1b2512", "#566149", "#f1f5ea", "#ffffff", "#dde6d1"]} dark={["#467f28", "#b5dd86", "#0e130a", "#f0f5ea", "#b1bda4", "#1e2717", "#151b10", "#303c26"]} />
      <Phones
        name="Skillet"
        screens={SCREENS}
        className="bg-background text-[#1b2512] md:bg-[#cfe8a9]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => phone.id !== "recipe" && <Tabs app={phone} items={TABS} className="grid grid-cols-5 border-t border-border bg-background px-2 pt-2" itemClass="min-h-14 flex-col justify-center gap-1 text-[0.6875rem] font-bold" onClass="text-(--lift)" offClass="text-secondary" markClass="top-[-9px]! mx-auto h-1 w-8 rounded-b-full bg-(--lift)" iconSize={22} />}
      />
    </div>
  );
}

function Recipes({ setOpen, have, go }) {
  const [kind, setKind] = useState("All");
  const found = IDS.filter((id) => kind === "All" || RECIPES[id].kind === kind);
  return (
    <View>
      <h2 className={title}>What is for dinner?</h2>
      <Chips label="Kind of dinner" items={["All", "Quick", "Fresh", "Weekend"].map((name) => [name, name])} value={kind} onChange={setKind} className="mt-4" markClass="rounded-full bg-primary" onClass="text-primary-foreground" />
      <ul className="mt-4 grid gap-4"><AnimatePresence initial={false} mode="popLayout">{found.map((id, order) => {
        const item = RECIPES[id];
        const missing = item.needs.filter(([name]) => !have.includes(name)).length;
        return <motion.li key={id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.4, delay: order * 0.05, ease: EASE }}><button type="button" onClick={() => { setOpen(id); go("recipe"); }} className={`block w-full bg-muted p-2 text-left ${soft} ${tap}`}><img src={photo(item.photo)} alt="" className="aspect-[5/3] w-full rounded-[1.625rem] object-cover [corner-shape:squircle]" /><span className="flex items-end justify-between gap-3 px-3 pb-2 pt-3"><span><b className="block text-lg font-extrabold leading-tight tracking-tight">{item.name}</b><span className="text-sm text-secondary">{missing ? `${missing} ${missing === 1 ? "thing" : "things"} to buy` : "You have everything"}</span></span><span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-bold"><Clock size={16} aria-hidden="true" />{item.minutes} min</span></span></button></motion.li>;
      })}</AnimatePresence></ul>
    </View>
  );
}

function Recipe({ open, people, setPeople, have, week, setWeek, toStep, go }) {
  const item = RECIPES[open];
  const free = week.indexOf(null);
  const planned = week.includes(open);
  return (
    <View flush foot={<Button size="lg" fullWidth className="rounded-full!" onClick={() => { toStep(open, 0); go("cook"); }}>Start cooking</Button>}>
      <div className={`relative px-5 pb-14 pt-5 md:pt-12 ${lime}`}>
        <Back label="Back to recipes" onClick={() => go("recipes")} className="bg-white text-[#1b2512]" />
        <motion.img initial={{ rotate: -14, scale: 0.92 }} animate={{ rotate: 0, scale: 1 }} transition={{ duration: 0.9, ease: EASE }} src={photo(item.photo)} alt={item.name} className="mx-auto -mt-6 aspect-square w-60 rounded-full object-cover" />
      </div>
      <div className="relative -mt-8 rounded-t-[2.25rem] bg-background px-5 pt-6 [corner-shape:squircle]">
        <h2 className={title}>{item.name}</h2>
        <div className="mt-4 flex items-center justify-between gap-3"><span className="flex items-center gap-2 font-bold"><Users size={18} aria-hidden="true" /><span aria-live="polite">{people} {people === 1 ? "person" : "people"}</span></span><span className="flex rounded-full bg-muted"><button type="button" aria-label="One person less" disabled={people === 1} onClick={() => setPeople(people - 1)} className={`size-11 rounded-full text-xl disabled:opacity-40 ${tap}`}>−</button><button type="button" aria-label="One person more" disabled={people === 8} onClick={() => setPeople(people + 1)} className={`size-11 rounded-full text-xl disabled:opacity-40 ${tap}`}>+</button></span></div>
        <ul className="mt-3 divide-y divide-border">{item.needs.map(([name, one, unit]) => <li key={name} className="flex items-center justify-between py-3"><span className="font-bold">{name}{have.includes(name) && <span className="ml-2 rounded-full bg-muted px-2.5 py-1 text-xs">at home</span>}</span><span className="tabular-nums text-secondary">{amount(one * people, unit)}</span></li>)}</ul>
        <Button size="lg" variant="outline" fullWidth className="mt-4 rounded-full!" disabled={planned || free < 0} onClick={() => setWeek(week.map((dinner, day) => (day === free ? open : dinner)))}>{planned ? "Planned this week" : free < 0 ? "The week is full" : `Plan it for ${DAYS[free]}`}</Button>
      </div>
    </View>
  );
}

function Cook({ cook, setCook, toStep, go }) {
  const { name, steps } = RECIPES[cook.id];
  const [text, seconds] = steps[cook.step];
  const last = cook.step === steps.length - 1;
  return (
    <View className={`flex flex-col ${lime}`}>
      <p className="font-bold">{name}</p>
      <ol aria-label="Steps" className="mt-3 flex gap-1.5">{steps.map(([step], index) => <li key={step} aria-current={index === cook.step ? "step" : undefined} className="h-2 flex-1 overflow-hidden rounded-full bg-white/70"><span className="sr-only">Step {index + 1}</span><motion.span aria-hidden="true" initial={false} animate={{ scaleX: index <= cook.step ? 1 : 0 }} transition={{ duration: 0.4, ease: EASE }} className="block size-full origin-left rounded-full bg-[#35641c]" /></li>)}</ol>
      <motion.h2 key={text} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: EASE }} className="mt-7 min-h-[8.5rem] text-balance text-[2rem] font-extrabold leading-[1.1] tracking-[-0.035em]">{text}</motion.h2>
      <div className="grid flex-1 place-items-center py-4">{seconds ? (
        <Ring value={cook.left} max={seconds} className="size-52" stroke={9} track="stroke-white/70" line="stroke-[#35641c]"><p role="timer" aria-label="Time left" className="text-5xl font-extrabold tracking-tight tabular-nums">{clock(cook.left)}</p><button type="button" onClick={() => (cook.left ? setCook({ ...cook, running: !cook.running }) : toStep(cook.id, cook.step))} className={`mt-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 font-bold ${tap}`}>{cook.running ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}{!cook.left ? "Again" : cook.running ? "Pause" : "Start timer"}</button></Ring>
      ) : <img src={photo(RECIPES[cook.id].photo)} alt="" className="aspect-square h-52 rounded-full object-cover" />}</div>
      <div className="flex gap-2">{cook.step > 0 && <Back label="Step before" onClick={() => toStep(cook.id, cook.step - 1)} className="size-13! bg-white text-[#1b2512]" />}<button type="button" onClick={() => { if (last) { toStep(cook.id, 0); go("recipes"); } else toStep(cook.id, cook.step + 1); }} className={`flex min-h-13 flex-1 items-center justify-center gap-2 rounded-full bg-[#1b2512] font-bold text-white ${tap}`}>{last ? "Done, let us eat" : "Next step"}<ArrowRight size={18} aria-hidden="true" /></button></div>
    </View>
  );
}

function Week({ week, setWeek, setOpen, go }) {
  const [day, setDay] = useState(1);
  const planned = week.filter(Boolean).length;
  const put = (id) => setWeek(week.map((dinner, index) => (index === day ? id : dinner)));
  return (
    <View>
      <h2 className={title}>{planned} dinners planned</h2>
      <div role="group" aria-label="Day" className="mt-5 grid grid-cols-7 gap-1.5">{DAYS.map((name, index) => <button key={name} type="button" aria-pressed={day === index} aria-label={`${name}, ${week[index] ? RECIPES[week[index]].name : "nothing yet"}`} onClick={() => setDay(index)} className={`flex flex-col items-center gap-2 rounded-full pb-1 pt-3 text-xs font-bold transition-colors duration-300 ${tap} ${day === index ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{name}{week[index] ? <img src={photo(RECIPES[week[index]].photo)} alt="" className="size-9 rounded-full object-cover" /> : <span className="size-9 rounded-full border-2 border-dashed border-current/40" />}</button>)}</div>
      <motion.div key={`${day}${week[day]}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className={`mt-5 ${week[day] ? lime : "bg-muted"} p-2 ${soft}`}>{week[day] ? <><img src={photo(RECIPES[week[day]].photo)} alt="" className="aspect-[2/1] w-full rounded-[1.625rem] object-cover [corner-shape:squircle]" /><div className="px-3 pb-2 pt-3"><h3 className="text-xl font-extrabold tracking-tight">{RECIPES[week[day]].name}</h3><div className="mt-3 flex gap-2"><button type="button" onClick={() => { setOpen(week[day]); go("recipe"); }} className={`min-h-11 flex-1 rounded-full bg-[#1b2512] font-bold text-white ${tap}`}>Open</button><button type="button" onClick={() => put(null)} className={`min-h-11 flex-1 rounded-full bg-white font-bold ${tap}`}>Clear</button></div></div></> : <p className="px-3 py-8 text-center font-bold">Nothing on {DAYS[day]} yet. Pick one below.</p>}</motion.div>
      <h3 className="mt-6 font-extrabold">Put this on {DAYS[day]}</h3>
      <div className="-mx-5 mt-3 flex items-start gap-3 overflow-x-auto px-5 py-1 [scrollbar-width:none]">{IDS.map((id) => <button key={id} type="button" onClick={() => put(id)} className={`w-24 shrink-0 rounded-3xl text-center text-xs font-bold ${tap}`}><img src={photo(RECIPES[id].photo)} alt="" className="mb-2 size-24 rounded-3xl object-cover" />{RECIPES[id].name}</button>)}</div>
    </View>
  );
}

function List({ shopping, ticked, tick, people }) {
  const names = Object.keys(shopping).sort();
  const left = names.filter((name) => !ticked.includes(name)).length;
  return (
    <View>
      <div className="flex items-center justify-between gap-4"><div><h2 aria-live="polite" className={title}>{left ? `${left} things to get` : "All in the basket"}</h2><p className="mt-1 text-secondary">This week, for {people}</p></div><Ring value={names.length - left} max={names.length || 1} className="size-18"><span className="font-extrabold tabular-nums">{names.length - left}/{names.length}</span></Ring></div>
      <ul className="mt-5 grid gap-2">{names.map((name, order) => <li key={name}><Rise order={order}><Checkbox checked={ticked.includes(name)} onCheckedChange={() => tick(name)} label={<span className="flex w-full items-center justify-between"><span className={`font-bold transition-opacity ${ticked.includes(name) ? "line-through opacity-70" : ""}`}>{name}</span><span className="text-sm tabular-nums">{amount(...shopping[name])}</span></span>} labelClassName="flex min-h-14 w-full items-center gap-3 rounded-[1.25rem] bg-muted px-4" textClassName="flex-1 text-foreground" /></Rise></li>)}</ul>
      {!names.length && <p className="text-secondary">Plan a dinner and what you need shows up here.</p>}
    </View>
  );
}

function Cupboard({ have, own, setOpen, go }) {
  const near = [...IDS].map((id) => [id, RECIPES[id].needs.filter(([name]) => !have.includes(name)).length]).sort((a, b) => a[1] - b[1]).slice(0, 3);
  return (
    <View>
      <h2 className={title}>What is in the cupboard?</h2>
      <div role="group" aria-label="Things at home" className="mt-5 flex flex-wrap gap-2">{THINGS.map((name) => <button key={name} type="button" aria-pressed={have.includes(name)} onClick={() => own(name)} className={`min-h-11 rounded-full px-4 text-sm font-bold transition-colors duration-300 ${tap} ${have.includes(name) ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{name}</button>)}</div>
      <h3 className="mt-7 text-lg font-extrabold">Closest to ready</h3>
      <ul className="mt-3 grid gap-2">{near.map(([id, missing]) => <motion.li key={id} layout transition={{ duration: 0.4, ease: EASE }}><button type="button" onClick={() => { setOpen(id); go("recipe"); }} className={`flex w-full items-center gap-4 rounded-[1.75rem] p-2 pr-5 text-left ${tap} ${lime}`}><img src={photo(RECIPES[id].photo)} alt="" className="size-16 rounded-[1.25rem] object-cover" /><span className="flex-1"><b className="block font-extrabold">{RECIPES[id].name}</b><span className="text-sm">{missing ? `${missing} to buy` : "Ready to cook"}</span></span><ArrowRight size={18} aria-hidden="true" /></button></motion.li>)}</ul>
    </View>
  );
}

const PAGES = { recipes: Recipes, recipe: Recipe, cook: Cook, week: Week, list: List, cupboard: Cupboard };
