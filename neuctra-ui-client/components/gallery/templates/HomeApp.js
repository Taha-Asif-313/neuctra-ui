"use client";

import { useState } from "react";
import { SUSE } from "next/font/google";
import { motion } from "framer-motion";
import { Slider } from "@neuctra/ui";
import { Blinds, DoorClosed, DoorOpen, House, Lamp, LampCeiling, LockKeyhole, Minus, Moon, Plus, Sun, Sunrise, Thermometer, Tv, WandSparkles, Zap } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Face, Flip, Rise } from "./dashboardKit";
import { Back, Bars, Chips, Phones, photo, Ring, soft, Tabs, tap, View } from "./phoneKit";

const font = SUSE({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[2.125rem] font-semibold leading-[1.05] tracking-[-0.03em]";
const amber = "bg-[#ffc55c] text-[#241a08]";

const SCREENS = [["home", "Home"], ["room", "One room"], ["heat", "Heating"], ["scenes", "Scenes"], ["energy", "Energy"], ["door", "Front door"]];
const TABS = [["home", "Home", House], ["heat", "Heating", Thermometer], ["scenes", "Scenes", WandSparkles], ["energy", "Energy", Zap], ["door", "Door", DoorClosed]];
const ROOMS = { living: ["Living room", "home-sofa"], loft: ["Loft", "home-loft"], bed: ["Bedroom", "thing-bed"], screen: ["TV room", "thing-tv"] };
const START = { living: { main: 70, side: 40, blinds: true }, loft: { main: 0, side: 60, blinds: true }, bed: { main: 0, side: 0, blinds: false }, screen: { main: 20, side: 0, blinds: false } };
// Each scene sets every room at once.
const SCENES = [
  ["Morning", "Blinds up, lights warm", Sunrise, { main: 60, side: 20, blinds: true }, 20],
  ["Bright", "Everything on", Sun, { main: 100, side: 100, blinds: true }, 20.5],
  ["Film", "Low light, blinds down", Tv, { main: 5, side: 15, blinds: false }, 21],
  ["Night", "All off, heating down", Moon, { main: 0, side: 0, blinds: false }, 17],
];
const WEEK = [["Mon", 9.4], ["Tue", 8.1], ["Wed", 7.6], ["Thu", 10.2], ["Fri", 8.8], ["Sat", 12.7], ["Sun", 6.3]];
const USE = [["Heating", 0.46], ["Kitchen", 0.27], ["Washing", 0.16], ["Lights", 0.11]];
const units = (value) => `${value.toFixed(1)} kWh`;

export default function HomeApp() {
  const [rooms, setRooms] = useState(START);
  const [room, setRoom] = useState("living");
  const [heat, setHeat] = useState(20.5);
  const [scene, setScene] = useState(null);
  const [locked, setLocked] = useState(true);
  const app = {
    rooms, room, setRoom, heat, setHeat, scene, locked, setLocked,
    set: (id, change) => { setRooms({ ...rooms, [id]: { ...rooms[id], ...change } }); setScene(null); },
    play: ([name, , , values, degrees]) => { setScene(name); setHeat(degrees); setRooms(Object.fromEntries(Object.keys(rooms).map((id) => [id, values]))); },
  };
  return (
    <div className={font.className}>
      <Theme light={["#8a5200", "#8a5200", "#ffffff", "#241a08", "#665a45", "#f6f2ea", "#ffffff", "#e6dece"]} dark={["#9c6208", "#ffc55c", "#121110", "#f7f3eb", "#bfb5a3", "#26231f", "#1b1917", "#3b3630"]} />
      <Phones
        name="Dimmer"
        screens={SCREENS}
        className="bg-background text-[#241a08] md:bg-[#26231f] md:text-[#f7f3eb]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => phone.id !== "room" && <Tabs app={phone} items={TABS} className="mx-4 mb-3 flex justify-between rounded-[1.75rem] bg-[#241a08] p-1.5 pb-1.5! [corner-shape:squircle] md:mb-4 dark:bg-[#2f2b26]" itemClass="size-13 justify-center rounded-full focus-visible:outline-[#ffc55c]! [&>span:not([aria-hidden])]:sr-only" onClass="text-[#241a08]" offClass="text-white" markClass="rounded-full bg-[#ffc55c]" iconSize={22} />}
      />
    </div>
  );
}

/** The photo gets as bright as the lights in the room. */
const Photo = ({ name, state, className, alt = "" }) => <img src={photo(name)} alt={alt} style={{ filter: `brightness(${0.3 + (state.blinds ? 0.3 : 0) + Math.max(state.main, state.side * 0.7) * 0.0045})` }} className={`object-cover transition-[filter] duration-700 motion-reduce:transition-none ${className}`} />;
const lit = (state) => state.main > 0 || state.side > 0;

function Home({ rooms, setRoom, set, heat, locked, go }) {
  const on = Object.values(rooms).filter(lit).length;
  return (
    <View>
      <h2 aria-live="polite" className={title}>{on ? `Lights on in ${on} ${on === 1 ? "room" : "rooms"}` : "All lights are off"}</h2>
      <div className="mt-4 grid grid-cols-2 gap-2.5">{[["heat", `${heat.toFixed(1)}°`, "Inside", Thermometer], ["door", locked ? "Locked" : "Open", "Front door", locked ? LockKeyhole : DoorOpen]].map(([id, value, name, Icon]) => <button key={id} type="button" onClick={() => go(id)} className={`flex items-center gap-3 rounded-[1.5rem] bg-muted p-4 text-left [corner-shape:squircle] ${tap}`}><Icon size={22} aria-hidden="true" /><span><b className="block text-lg font-semibold leading-tight">{value}</b><span className="text-sm text-secondary">{name}</span></span></button>)}</div>
      <ul className="mt-3 grid grid-cols-2 gap-2.5">{Object.entries(ROOMS).map(([id, [name, image]], order) => { const state = rooms[id]; return <li key={id}><Rise order={order} className={`relative p-2 transition-colors duration-500 ${soft} ${lit(state) ? amber : "bg-muted"}`}><button type="button" onClick={() => { setRoom(id); go("room"); }} className={`block w-full rounded-[1.625rem] text-left ${tap}`}><Photo name={image} state={state} className="aspect-[5/4] w-full rounded-[1.625rem] [corner-shape:squircle]" /><span className="block px-2 pt-3 font-semibold">{name}</span></button><div className="flex items-center justify-between pl-2"><span className="text-sm">{lit(state) ? `${Math.max(state.main, state.side)}%` : "Off"}</span><Flip label={`${name} lights`} on={lit(state)} onChange={(yes) => set(id, yes ? { main: 70, side: 40 } : { main: 0, side: 0 })} track="bg-[#241a08]" /></div></Rise></li>; })}</ul>
    </View>
  );
}

function Room({ rooms, room, set, go }) {
  const [name, image] = ROOMS[room];
  const state = rooms[room];
  return (
    <View flush>
      <div className="relative m-2.5"><Photo name={image} state={state} alt={name} className="h-[21rem] w-full rounded-[2.5rem] [corner-shape:squircle]" /><div className="absolute left-3 top-3 md:top-10"><Back label="Back to home" onClick={() => go("home")} className="bg-white text-[#241a08]" /></div></div>
      <div className="px-5 pt-3">
        <h2 className={title}>{name}</h2>
        <div className="mt-4 grid gap-4">{[["main", "Ceiling light", LampCeiling], ["side", "Side lamp", Lamp]].map(([key, label, Icon]) => <div key={key} className="flex items-center gap-4"><span aria-hidden="true" className={`grid size-13 shrink-0 place-items-center rounded-[1.125rem] transition-colors duration-500 ${state[key] ? amber : "bg-muted"}`}><Icon size={23} /></span><Slider showValue label={label} min={0} max={100} step={5} value={state[key]} onChange={(value) => set(room, { [key]: value })} formatValue={(value) => (value ? `${value}%` : "Off")} wrapperClassName="flex-1" /></div>)}</div>
        <div className="mt-5 flex items-center justify-between rounded-[1.5rem] bg-muted px-4 py-3"><span className="flex items-center gap-3 font-semibold"><Blinds size={22} aria-hidden="true" />Blinds {state.blinds ? "up" : "down"}</span><Flip label="Blinds up" on={state.blinds} onChange={(blinds) => set(room, { blinds })} /></div>
      </div>
    </View>
  );
}

const TIMES = { morning: ["Morning", 20.5, "6:30 to 9:00"], day: ["Day", 18, "9:00 to 17:00"], evening: ["Evening", 21, "17:00 to 22:30"], night: ["Night", 16.5, "22:30 to 6:30"] };
function Heat({ heat, setHeat }) {
  const [time, setTime] = useState("morning");
  const step = (change) => setHeat(Math.min(28, Math.max(12, heat + change)));
  return (
    <View flush>
      <div className={`flex flex-col items-center rounded-b-[2.5rem] px-5 pb-7 pt-7 [corner-shape:squircle] md:pt-14 ${amber}`}>
        <h2 className="text-lg font-semibold">Heating</h2>
        <Ring value={heat - 10} max={18} className="mt-3 size-60" stroke={11} track="stroke-white/70" line="stroke-[#241a08]"><p aria-live="polite" className="text-6xl font-semibold tracking-[-0.06em]"><Count value={heat} format={(value) => `${value.toFixed(1)}°`} /></p><p className="text-sm">18.9° right now</p></Ring>
        <div className="mt-5 flex gap-3">{[[-0.5, "Cooler", Minus], [0.5, "Warmer", Plus]].map(([change, name, Icon]) => <button key={name} type="button" onClick={() => step(change)} disabled={change < 0 ? heat <= 12 : heat >= 28} className={`flex min-h-13 items-center gap-2 rounded-full bg-[#241a08] px-6 font-semibold text-white disabled:opacity-50 ${tap}`}><Icon size={18} aria-hidden="true" />{name}</button>)}</div>
      </div>
      <div className="px-5 pt-5"><h3 className="font-semibold">Time of day</h3><Chips label="Time of day" items={Object.entries(TIMES).map(([id, [name]]) => [id, name])} value={time} onChange={(id) => { setTime(id); setHeat(TIMES[id][1]); }} className="mt-2" itemClass="rounded-full px-3.5" /><p className="mt-3 text-secondary">{TIMES[time][2]}, set to {TIMES[time][1]}°</p></div>
    </View>
  );
}

function Scenes({ scene, play }) {
  return (
    <View>
      <h2 aria-live="polite" className={title}>{scene ? `${scene} is on` : "Pick a scene"}</h2>
      <div role="group" aria-label="Scenes" className="mt-5 grid grid-cols-2 gap-3">{SCENES.map((item, order) => { const [name, text, Icon] = item; const on = scene === name; return <Rise key={name} order={order}><button type="button" aria-pressed={on} onClick={() => play(item)} className={`relative isolate flex h-48 w-full flex-col justify-between overflow-hidden p-5 text-left transition-colors duration-500 ${soft} ${tap} ${on ? "text-[#241a08]" : "bg-muted"}`}><motion.span aria-hidden="true" initial={false} animate={{ scale: on ? 1 : 0 }} transition={{ duration: 0.6, ease: EASE }} className="absolute -left-40 -top-40 -z-10 size-[34rem] rounded-full bg-[#ffc55c]" /><Icon size={32} aria-hidden="true" /><span><b className="block text-xl font-semibold">{name}</b><span className="text-sm leading-tight">{text}</span></span></button></Rise>; })}</div>
      <p className="mt-5 text-secondary">A scene sets all four rooms and the heating together.</p>
    </View>
  );
}

function Energy() {
  const [day, setDay] = useState(5);
  const total = WEEK[day][1];
  return (
    <View>
      <p className="text-secondary">{WEEK[day][0]}</p><h2 className="text-5xl font-semibold tracking-[-0.05em]"><Count value={total} format={units} /></h2>
      <div className="mt-6"><Bars label="Energy per day" data={WEEK} value={day} onChange={setDay} format={units} className="h-52" onClass="bg-[#ffc55c]" /></div>
      <h3 className="mt-6 font-semibold">Where it went</h3>
      <ul className="mt-3 grid gap-3">{USE.map(([name, share]) => <li key={name}><p className="flex justify-between"><span className="font-semibold">{name}</span><Count value={total * share} format={units} /></p><span aria-hidden="true" className="mt-1.5 block h-3 overflow-hidden rounded-full bg-muted"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: share / USE[0][1] }} transition={{ duration: 0.7, ease: EASE }} className="block size-full origin-left rounded-full bg-[#ffc55c]" /></span></li>)}</ul>
    </View>
  );
}

function Door({ locked, setLocked }) {
  const Icon = locked ? LockKeyhole : DoorOpen;
  return (
    <View className="flex flex-col">
      <h2 aria-live="polite" className={title}>The front door is {locked ? "locked" : "open"}</h2>
      <button type="button" aria-label={locked ? "Unlock the door" : "Lock the door"} onClick={() => setLocked(!locked)} className={`mt-5 flex h-28 w-full items-center rounded-full p-3 transition-colors duration-500 ${tap} ${locked ? "justify-start bg-muted" : `justify-end ${amber}`}`}><motion.span layout transition={{ type: "spring", stiffness: 300, damping: 28 }} className="grid size-22 shrink-0 place-items-center rounded-full bg-[#241a08] text-white"><Icon size={32} aria-hidden="true" /></motion.span><span className={`flex-1 text-center text-lg font-semibold ${locked ? "" : "order-first"}`}>{locked ? "Tap to open" : "Tap to lock"}</span></button>
      <h3 className="mt-7 font-semibold">At home</h3>
      <ul className="mt-3 grid grid-cols-3 gap-2.5">{[["Omar", "calm-omar", "Home"], ["Lena", "person-6", "Home"], ["Tom", "calm-tom", "Back at 18:00"]].map(([name, image, where]) => <li key={name} className={`p-3 text-center ${soft} ${where === "Home" ? amber : "bg-muted"}`}><img src={photo(image)} alt="" className="mx-auto size-16 rounded-full object-cover" /><b className="mt-2 block font-semibold">{name}</b><span className="block text-xs">{where}</span></li>)}</ul>
      <h3 className="mt-7 font-semibold">Today</h3>
      <ul className="mt-2 divide-y divide-border">{[["Parcel left at the door", "13:40"], ["Tom went out", "8:25"], ["Unlocked by Lena", "7:10"]].map(([text, time]) => <li key={text} className="flex items-center gap-3 py-3"><span className="flex-1">{text}</span><span className="tabular-nums text-secondary">{time}</span></li>)}</ul>
      <div className="mt-5 flex items-center gap-3 rounded-[1.5rem] bg-muted p-4"><Face src={photo("calm-omar")} size="md" />Omar gets a message when the door opens.</div>
    </View>
  );
}

const PAGES = { home: Home, room: Room, heat: Heat, scenes: Scenes, energy: Energy, door: Door };
