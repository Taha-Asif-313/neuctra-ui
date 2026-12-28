"use client";

import { useState } from "react";
import { Quicksand } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { BedDouble, BookOpen, CalendarDays, Check, Droplet, Dumbbell, Footprints, Leaf, Minus, PencilLine, Plus, Smile, Sparkles } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Rise } from "./dashboardKit";
import { Bars, Chips, Phones, photo, Ring, soft, Tabs, tap, View } from "./phoneKit";

const font = Quicksand({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[2.125rem] font-bold leading-[1.08] tracking-[-0.035em]";
const mint = "bg-[#a8ecd0] text-[#0c2b21]";

const SCREENS = [["today", "Today"], ["water", "Water"], ["mood", "Mood"], ["month", "Month"], ["add", "New habit"], ["look", "Looking back"]];
const TABS = [["today", "Today", Check], ["water", "Water", Droplet], ["add", "New habit", Plus], ["mood", "Mood", Smile], ["month", "Month", CalendarDays]];
const ICONS = { walk: Footprints, read: BookOpen, bed: BedDouble, lift: Dumbbell, plant: Leaf, write: PencilLine };
const START = [{ id: 1, name: "Walk outside", icon: "walk", goal: "20 minutes", done: true, streak: 12 }, { id: 2, name: "Read a chapter", icon: "read", goal: "Before bed", done: false, streak: 5 }, { id: 3, name: "Stretch", icon: "lift", goal: "10 minutes", done: true, streak: 8 }, { id: 4, name: "Lights out", icon: "bed", goal: "By 23:00", done: false, streak: 3 }];
const MOODS = [["Rough", "M34 66 Q50 50 66 66"], ["Low", "M34 63 Q50 55 66 63"], ["Fine", "M34 60 Q50 60 66 60"], ["Good", "M34 58 Q50 70 66 58"], ["Great", "M32 55 Q50 80 68 55"]];
const WATER = 8;

export default function HabitApp() {
  const [habits, setHabits] = useState(START);
  const [glasses, setGlasses] = useState(5);
  const [mood, setMood] = useState(3);
  const app = {
    habits, glasses, setGlasses, mood, setMood,
    toggle: (id) => setHabits(habits.map((habit) => (habit.id === id ? { ...habit, done: !habit.done, streak: habit.streak + (habit.done ? -1 : 1) } : habit))),
    add: (habit) => setHabits([...habits, { ...habit, id: Math.max(0, ...habits.map(({ id }) => id)) + 1, done: false, streak: 0 }]),
  };
  return (
    <div className={font.className}>
      <Theme light={["#0b6b50", "#0b6b50", "#ffffff", "#0c2b21", "#4b655c", "#eef7f3", "#ffffff", "#d5e8e0"]} dark={["#13805f", "#a8ecd0", "#08130f", "#eaf6f1", "#a4bdb4", "#15261f", "#0e1b16", "#263d34"]} />
      <Phones
        name="Tally"
        screens={SCREENS}
        className="bg-background text-[#0c2b21] md:bg-[#a8ecd0]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => <Tabs app={phone} items={TABS} className="mx-5 mb-3 flex items-center justify-between rounded-full border border-border bg-card p-1.5 pb-1.5! md:mb-4 [&>button:nth-child(3)]:bg-primary [&>button:nth-child(3)]:text-white" itemClass="size-13 justify-center rounded-full [&>span:not([aria-hidden])]:sr-only" onClass="text-[#0c2b21]" offClass="text-secondary" markClass="rounded-full bg-[#a8ecd0] [button:nth-child(3)>&]:bg-primary" iconSize={22} />}
      />
    </div>
  );
}

function Today({ habits, toggle, glasses, mood, go }) {
  const done = habits.filter((habit) => habit.done).length;
  return (
    <View>
      <div className={`relative isolate overflow-hidden p-5 ${mint} ${soft}`}><div className="flex items-center gap-5"><Ring value={done} max={habits.length} className="size-28" stroke={12} track="stroke-white" line="stroke-[#0b6b50]"><b className="text-3xl font-bold tabular-nums">{done}/{habits.length}</b></Ring><h2 aria-live="polite" className="text-2xl font-bold leading-tight tracking-tight">{done === habits.length ? "That is all of them" : `${habits.length - done} left for today`}</h2></div></div>
      <ul className="mt-4 grid gap-2.5"><AnimatePresence initial={false}>{habits.map((habit) => { const Icon = ICONS[habit.icon]; return <motion.li key={habit.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }}><button type="button" aria-pressed={habit.done} onClick={() => toggle(habit.id)} className={`relative isolate flex min-h-19 w-full items-center gap-4 overflow-hidden rounded-[1.75rem] px-4 text-left [corner-shape:squircle] ${tap} ${habit.done ? "text-[#0c2b21]" : ""} bg-muted`}><motion.span aria-hidden="true" initial={false} animate={{ scaleX: habit.done ? 1 : 0 }} transition={{ duration: 0.5, ease: EASE }} className="absolute inset-0 -z-10 origin-left bg-[#a8ecd0]" /><Icon size={24} aria-hidden="true" /><span className="flex-1"><b className="block font-bold">{habit.name}</b><span className="text-sm">{habit.goal}, {habit.streak} {habit.streak === 1 ? "day" : "days"}</span></span><span aria-hidden="true" className={`grid size-9 place-items-center rounded-full border-2 border-current ${habit.done ? "bg-[#0b6b50] text-white" : ""}`}>{habit.done && <Check size={18} />}</span></button></motion.li>; })}</AnimatePresence></ul>
      <div className="mt-3 grid grid-cols-2 gap-2.5">{[["water", "Water", `${glasses} of ${WATER}`, Droplet], ["mood", "Mood", MOODS[mood][0], Smile]].map(([id, name, value, Icon]) => <button key={id} type="button" onClick={() => go(id)} className={`rounded-[1.75rem] border border-border p-4 text-left ${tap}`}><Icon size={22} aria-hidden="true" /><b className="mt-3 block text-xl font-bold">{value}</b><span className="text-sm text-secondary">{name}</span></button>)}</div>
      <Button size="lg" variant="ghost" fullWidth className="mt-3 rounded-full!" onClick={() => go("look")}>Look back at the week</Button>
    </View>
  );
}

function Water({ glasses, setGlasses }) {
  const full = glasses / WATER;
  return (
    <View flush className="relative isolate flex flex-col overflow-hidden pb-0!">
      <div className="px-5 pt-6 md:pt-14"><h2 aria-live="polite" className={title}>{glasses >= WATER ? "Enough for today" : `${WATER - glasses} more ${WATER - glasses === 1 ? "glass" : "glasses"}`}</h2><p className="mt-1 text-secondary">Last one at 13:20</p></div>
      <div className="relative mx-5 mb-5 mt-5 min-h-80 flex-1 overflow-hidden rounded-[2.5rem] bg-muted [corner-shape:squircle]">
        <motion.div aria-hidden="true" initial={{ y: "100%" }} animate={{ y: `${(1 - full) * 100}%` }} transition={{ type: "spring", stiffness: 60, damping: 14 }} className="absolute inset-0 bg-[#a8ecd0]"><motion.svg viewBox="0 0 800 40" preserveAspectRatio="none" animate={{ x: ["0%", "-50%"] }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }} className="absolute bottom-[calc(100%-1px)] left-0 h-6 w-[200%] fill-[#a8ecd0]"><path d="M0 40V20Q50 0 100 20T200 20T300 20T400 20T500 20T600 20T700 20T800 20V40Z" /></motion.svg></motion.div>
        <div className="relative flex h-full flex-col items-center justify-between p-5"><p className={`rounded-full px-5 py-2 text-center text-5xl font-bold tracking-tight tabular-nums ${full > 0.75 ? "text-[#0c2b21]" : ""}`}><Count value={glasses * 0.25} format={(value) => `${value.toFixed(2)} l`} /></p><div className="flex gap-3">{[[-1, "One glass less", Minus], [1, "One glass more", Plus]].map(([step, name, Icon]) => <button key={step} type="button" aria-label={name} disabled={step < 0 ? !glasses : glasses === 12} onClick={() => setGlasses(glasses + step)} className={`grid size-18 place-items-center rounded-full disabled:opacity-40 ${tap} ${step > 0 ? "bg-[#0b6b50] text-white" : "bg-white text-[#0c2b21]"}`}><Icon size={28} aria-hidden="true" /></button>)}</div></div>
      </div>
    </View>
  );
}

const WHY = ["Slept well", "Fresh air", "Good company", "Busy day", "Too much screen", "Time alone"];
function Mood({ mood, setMood }) {
  const [why, setWhy] = useState(["Fresh air"]);
  const [name, mouth] = MOODS[mood];
  return (
    <View flush>
      <div className={`px-5 pb-7 pt-6 text-center md:pt-14 ${mint}`}><h2 className="text-2xl font-bold tracking-tight">How is today?</h2>
        <svg aria-hidden="true" viewBox="0 0 100 100" className="mx-auto mt-4 size-44"><circle cx="50" cy="50" r="48" className="fill-[#0b6b50]" /><motion.g animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4, times: [0, 0.94, 0.97, 1], repeat: Infinity }} className="fill-white"><circle cx="35" cy="42" r="5" /><circle cx="65" cy="42" r="5" /></motion.g><motion.path initial={false} animate={{ d: mouth }} transition={{ duration: 0.45, ease: EASE }} fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-white" /></svg>
        <p role="status" className="mt-3 text-4xl font-bold tracking-tight">{name}</p>
      </div>
      <div className="px-5"><div role="group" aria-label="Mood" className="mt-5 grid grid-cols-5 gap-1.5">{MOODS.map(([text], index) => <button key={text} type="button" aria-pressed={mood === index} onClick={() => setMood(index)} className={`min-h-12 rounded-full text-sm font-bold transition-colors duration-300 ${tap} ${mood === index ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{text}</button>)}</div>
        <h3 className="mt-6 font-bold">What had a part in it?</h3><div role="group" aria-label="Reasons" className="mt-3 flex flex-wrap gap-2">{WHY.map((text) => { const on = why.includes(text); return <button key={text} type="button" aria-pressed={on} onClick={() => setWhy(on ? why.filter((item) => item !== text) : [...why, text])} className={`min-h-11 rounded-full px-4 text-sm font-bold transition-colors duration-300 ${tap} ${on ? mint : "bg-muted"}`}>{text}</button>; })}</div></div>
    </View>
  );
}

function Month({ habits }) {
  const [id, setId] = useState(habits[0].id);
  const habit = habits.find((item) => item.id === id);
  // 18 June is today. The streak ends today, or yesterday if today is still open.
  const last = habit.done ? 18 : 17;
  const on = (day) => (day <= last && day > last - habit.streak) || (day <= last - habit.streak - 1 && (day * habit.id) % 3 !== 0);
  const days = Array.from({ length: 30 }, (_, index) => index + 1);
  return (
    <View>
      <h2 className={title}>June</h2>
      <Chips label="Habit" items={habits.map((item) => [item.id, item.name])} value={id} onChange={setId} className="mt-4" onClass="text-primary-foreground" markClass="rounded-full bg-primary" />
      <div aria-hidden="true" className="mt-5 grid grid-cols-7 text-center text-xs font-bold text-secondary">{["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <span key={index}>{day}</span>)}</div>
      <ol className="mt-2 grid grid-cols-7 gap-1.5">{days.map((day) => <li key={day} aria-current={day === 18 ? "date" : undefined} className={`relative isolate grid aspect-square place-items-center rounded-full bg-muted text-sm font-bold ${on(day) ? "text-[#0c2b21]" : "text-secondary"} ${day === 18 ? "outline-2 outline-foreground" : ""}`}><motion.span aria-hidden="true" initial={false} animate={{ scale: on(day) ? 1 : 0 }} transition={{ type: "spring", stiffness: 380, damping: 26, delay: day * 0.01 }} className="absolute inset-0 -z-10 rounded-full bg-[#a8ecd0]" />{day}{on(day) && <span className="sr-only">, done</span>}</li>)}</ol>
      <dl className="mt-5 grid grid-cols-2 gap-3">{[["Days running", habit.streak], ["Days in June", days.filter(on).length]].map(([name, value]) => <div key={name} className={`p-5 ${mint} ${soft}`}><dt className="text-sm">{name}</dt><dd className="text-4xl font-bold tracking-tight"><Count value={value} /></dd></div>)}</dl>
    </View>
  );
}

function Add({ add, go }) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("plant");
  const [goal, setGoal] = useState("Every day");
  const Icon = ICONS[icon];
  const save = (event) => { event.preventDefault(); if (!name.trim()) return; add({ name: name.trim(), icon, goal }); go("today"); };
  return (
    <View>
      <h2 className={title}>Start something small</h2>
      <div className={`mt-5 flex items-center gap-4 p-5 ${mint} ${soft}`}><motion.span key={icon} aria-hidden="true" initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 400, damping: 16 }} className="grid size-16 place-items-center rounded-[1.375rem] bg-[#0b6b50] text-white"><Icon size={28} /></motion.span><p className="min-w-0"><b className="block truncate text-xl font-bold">{name.trim() || "Your habit"}</b><span>{goal}</span></p></div>
      <form onSubmit={save} className="mt-5">
        <Input label="What will you do?" name="habit" placeholder="Water the plants" maxLength={40} value={name} onChange={(event) => setName(event.target.value)} size="lg" />
        <div role="group" aria-label="Picture" className="mt-5 grid grid-cols-6 gap-2">{Object.entries(ICONS).map(([id, Shape]) => <button key={id} type="button" aria-label={{ walk: "Shoes", read: "Book", bed: "Bed", lift: "Weights", plant: "Leaf", write: "Pencil" }[id]} aria-pressed={icon === id} onClick={() => setIcon(id)} className={`grid aspect-square place-items-center rounded-[1.125rem] transition-colors duration-300 ${tap} ${icon === id ? "bg-primary text-primary-foreground" : "bg-muted"}`}><Shape size={21} aria-hidden="true" /></button>)}</div>
        <Chips label="How often" items={["Every day", "Weekdays", "Once a week"].map((text) => [text, text])} value={goal} onChange={setGoal} className="mt-5" />
        <Button type="submit" size="lg" fullWidth disabled={!name.trim()} className="mt-6 rounded-full!">Add it</Button>
      </form>
    </View>
  );
}

function Look({ habits }) {
  const done = habits.filter((habit) => habit.done).length;
  const week = [["Fri", 3], ["Sat", 2], ["Sun", 4], ["Mon", 3], ["Tue", 4], ["Wed", 1], ["Thu", done]];
  const [at, setAt] = useState(6);
  return (
    <View>
      <div className={`relative flex h-52 items-end overflow-hidden ${soft}`}><img src={photo("calm-field")} alt="Purple flowers in low evening sun" className="absolute inset-0 size-full object-cover" /><p className="relative m-3 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#0c2b21]"><Sparkles size={16} aria-hidden="true" />Longest run: {Math.max(...habits.map((habit) => habit.streak))} days</p></div>
      <h2 className={`mt-5 ${title}`}><Count value={week.reduce((sum, [, count]) => sum + count, 0)} /> habits kept this week</h2>
      <div className="mt-5"><Bars label="Habits kept per day" data={week} value={at} onChange={setAt} format={(value) => `${value} kept`} className="h-44" /></div>
      <p aria-live="polite" className="mt-4 rounded-[1.5rem] bg-muted p-4 font-bold">{week[at][0]}: {week[at][1]} kept</p>
    </View>
  );
}

const PAGES = { today: Today, water: Water, mood: Mood, month: Month, add: Add, look: Look };
