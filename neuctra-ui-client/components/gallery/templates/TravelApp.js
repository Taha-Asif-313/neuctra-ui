"use client";

import { useState } from "react";
import { Lexend_Deca } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@neuctra/ui";
import { BedDouble, Check, Compass, Heart, KeyRound, Luggage, Map as MapIcon, Star } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, euro, Rise } from "./dashboardKit";
import { Back, Chips, Phones, photo, Ring, soft, Tabs, tap, View } from "./phoneKit";

const font = Lexend_Deca({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[1.875rem] font-medium leading-[1.1] tracking-[-0.045em]";
const sky = "bg-[#a9d8f5] text-[#0a2536]";

const SCREENS = [["explore", "Explore"], ["stay", "The stay"], ["dates", "Dates"], ["trip", "Day by day"], ["packing", "Packing"], ["key", "Check in"]];
const TABS = [["explore", "Explore", Compass], ["trip", "Trip", MapIcon], ["packing", "Packing", Luggage], ["key", "Key", KeyRound]];
const STAYS = {
  lake: { name: "Boathouse on the lake", place: "Braies, Italy", photo: "lakecabin", more: ["lake", "hotel-boat"], kind: "Mountains", price: 148, stars: 4.9, text: "Four rooms over the water. The rowing boat is yours until dinner." },
  woods: { name: "Cabin in the firs", place: "Black Forest, Germany", photo: "cabin", more: ["calm-field", "peaks"], kind: "Mountains", price: 96, stars: 4.7, text: "One cabin, one stove and no signal past the gate." },
  bay: { name: "Room with the bay", place: "Biarritz, France", photo: "hotel-bay", more: ["beach", "hotel-cliff"], kind: "Coast", price: 172, stars: 4.8, text: "Open the doors and the sea does the rest." },
  cliff: { name: "House on the cliff", place: "Ericeira, Portugal", photo: "hotel-cliff", more: ["hotel-suite", "beach"], kind: "Coast", price: 134, stars: 4.6, text: "White walls, loud waves and breakfast until noon." },
  harbour: { name: "Harbour rooms", place: "Bergen, Norway", photo: "map-bergen", more: ["map-wharf", "hotel-boat"], kind: "City", price: 118, stars: 4.8, text: "Above the old wharf, a short walk from the fish market." },
};
const DAYS = [
  ["Arrive and unpack", "lakecabin", [["15:00", "Pick up the key"], ["17:00", "First row on the lake"], ["19:30", "Dumplings by the stove"]]],
  ["Around the water", "lake", [["9:00", "Walk the lake path, 4 km"], ["13:00", "Lunch at the far shore"], ["16:00", "Swim, if you dare"]]],
  ["Up to the ridge", "peaks", [["6:30", "Leave before the sun"], ["10:00", "Soup at the hut"], ["18:00", "Boots off"]]],
];
const BAG = { Clothes: ["Rain jacket", "Walking boots", "Warm jumper", "Swimwear"], Papers: ["Passport", "Travel insurance", "Bank card"], Small: ["Charger", "Toothbrush", "Sunscreen", "A long book"] };
const ALL = Object.values(BAG).flat();

export default function TravelApp() {
  const [open, setOpen] = useState("lake");
  const [saved, setSaved] = useState(["bay"]);
  // June nights. The trip runs from the evening of `from` to the morning of `to`.
  const [dates, setDates] = useState({ from: 12, to: 15 });
  const [guests, setGuests] = useState(2);
  const [booked, setBooked] = useState({ stay: "lake", from: 12, to: 15 });
  const [packed, setPacked] = useState(["Passport", "Charger", "Rain jacket", "Warm jumper"]);
  const app = { open, setOpen, saved, setSaved, dates, setDates, guests, setGuests, booked, book: () => setBooked({ stay: open, ...dates }), packed, setPacked };
  return (
    <div className={font.className}>
      <Theme light={["#06598a", "#06598a", "#ffffff", "#0a2536", "#4b6373", "#eef5f9", "#ffffff", "#d5e4ed"]} dark={["#1a76ad", "#a9d8f5", "#07131b", "#eaf4fa", "#a3bac8", "#142632", "#0d1b25", "#263d4c"]} />
      <Phones
        name="Packlight"
        screens={SCREENS}
        className="bg-background text-[#0a2536] md:bg-[#a9d8f5]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => !["stay", "dates"].includes(phone.id) && <Tabs app={phone} items={TABS} className="flex justify-center gap-2 bg-background px-4 pt-2" itemClass="min-h-13 min-w-13 justify-center gap-2 rounded-full px-4 text-sm" onClass="text-[#0a2536]" offClass="bg-muted text-foreground [&>span]:sr-only" markClass="rounded-full bg-[#a9d8f5]" />}
      />
    </div>
  );
}

function Explore({ setOpen, saved, setSaved, go }) {
  const [kind, setKind] = useState("All");
  return (
    <View>
      <h2 className={title}>Where would you like to wake up?</h2>
      <Chips label="Kind of place" items={["All", "Mountains", "Coast", "City"].map((name) => [name, name])} value={kind} onChange={setKind} className="mt-4" />
      <ul className="mt-4 grid gap-4"><AnimatePresence initial={false} mode="popLayout">{Object.entries(STAYS).filter(([, stay]) => kind === "All" || stay.kind === kind).map(([id, stay], order) => { const on = saved.includes(id); return (
        <motion.li key={id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.45, delay: order * 0.05, ease: EASE }} className="relative">
          <button type="button" onClick={() => { setOpen(id); go("stay"); }} className={`block w-full overflow-hidden bg-muted text-left ${soft} ${tap}`}><img src={photo(stay.photo)} alt="" className="aspect-[4/3] w-full object-cover" /><span className="flex items-center justify-between gap-3 px-5 py-4"><span><b className="block font-medium leading-tight">{stay.name}</b><span className="text-sm text-secondary">{stay.place}</span></span><span className="text-right"><b className="font-medium">{euro(stay.price)}</b><span className="block text-xs text-secondary">a night</span></span></span></button>
          <button type="button" aria-label={`Save ${stay.name}`} aria-pressed={on} onClick={() => setSaved(on ? saved.filter((item) => item !== id) : [...saved, id])} className={`absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-white text-[#0a2536] ${tap}`}><Heart size={19} aria-hidden="true" className={on ? "fill-[#06598a] text-[#06598a]" : ""} /></button>
        </motion.li>); })}</AnimatePresence></ul>
    </View>
  );
}

function Stay({ open, go }) {
  const stay = STAYS[open];
  const photos = [stay.photo, ...stay.more];
  const [at, setAt] = useState(0);
  return (
    <View flush foot={<div className="flex items-center gap-4"><p><b className="block text-xl font-medium">{euro(stay.price)}</b><span className="text-sm text-secondary">a night</span></p><Button size="lg" className="flex-1 rounded-full!" onClick={() => go("dates")}>Pick dates</Button></div>}>
      <div className="relative m-2.5 h-[24rem] overflow-hidden rounded-[2.5rem] [corner-shape:squircle] md:h-[23rem]">
        <AnimatePresence initial={false}><motion.img key={photos[at]} src={photo(photos[at])} alt={at ? `Near ${stay.name}` : stay.name} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="absolute inset-0 size-full object-cover" /></AnimatePresence>
        <div className="absolute left-3 top-3 md:top-10"><Back label="Back to explore" onClick={() => go("explore")} className="bg-white text-[#0a2536]" /></div>
        <div role="group" aria-label="Photos" className="absolute inset-x-3 bottom-3 flex gap-2">{photos.map((name, index) => <button key={name} type="button" aria-label={`Photo ${index + 1}`} aria-pressed={at === index} onClick={() => setAt(index)} className={`h-16 flex-1 overflow-hidden rounded-[1.25rem] border-[3px] transition-colors duration-300 ${tap} ${at === index ? "border-white" : "border-transparent"}`}><img src={photo(name)} alt="" className="size-full object-cover" /></button>)}</div>
      </div>
      <div className="px-5 pt-3"><p className="flex items-center justify-between text-sm"><span className="text-secondary">{stay.place}</span><span className="flex items-center gap-1 font-medium"><Star size={15} aria-hidden="true" className="fill-current" /><span className="sr-only">Rated </span>{stay.stars}</span></p><h2 className={`mt-1 ${title}`}>{stay.name}</h2><p className="mt-3 text-secondary">{stay.text}</p></div>
    </View>
  );
}

function Dates({ open, dates, setDates, guests, setGuests, book, go }) {
  const { from, to } = dates;
  const nights = to ? to - from : 0;
  const pick = (day) => setDates(to || day <= from ? { from: day, to: null } : { from, to: day });
  return (
    <View foot={<Button size="lg" fullWidth className="rounded-full!" disabled={!nights} onClick={() => { book(); go("trip"); }}>{nights ? `Book sample trip, ${euro(nights * STAYS[open].price)}` : "Pick the day you leave"}</Button>}>
      <Back label="Back to the stay" onClick={() => go("stay")} />
      <h2 aria-live="polite" className={`mt-4 ${title}`}>{nights ? `${nights} ${nights === 1 ? "night" : "nights"} in June` : `From ${from} June until…`}</h2>
      <div aria-hidden="true" className="mt-4 grid grid-cols-7 text-center text-xs text-secondary">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span key={day}>{day}</span>)}</div>
      <div role="group" aria-label="June" className="mt-2 grid grid-cols-7 gap-y-1">{Array.from({ length: 30 }, (_, index) => index + 1).map((day) => {
        const edge = day === from || day === to;
        const inside = to && day > from && day < to;
        const half = to && edge ? (day === from ? "bg-linear-to-r from-transparent from-50% to-[#a9d8f5] to-50%" : "bg-linear-to-l from-transparent from-50% to-[#a9d8f5] to-50%") : "";
        return <button key={day} type="button" aria-label={`${day} June`} aria-pressed={edge || Boolean(inside)} onClick={() => pick(day)} className={`relative isolate grid h-11 place-items-center text-sm tabular-nums ${tap} ${half} ${inside ? sky : edge ? "text-primary-foreground" : ""}`}>{edge && <motion.span aria-hidden="true" initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 22 }} className="absolute left-1/2 top-0 -z-10 -ml-5.5 size-11 rounded-full bg-primary" />}{day}</button>;
      })}</div>
      <div className={`mt-5 flex items-center justify-between bg-muted py-3 pl-5 pr-3 ${soft}`}><span aria-live="polite" className="flex items-center gap-3 font-medium"><BedDouble size={20} aria-hidden="true" />{guests} {guests === 1 ? "guest" : "guests"}</span><span className="flex gap-2"><button type="button" aria-label="One guest less" disabled={guests === 1} onClick={() => setGuests(guests - 1)} className={`size-11 rounded-full bg-background text-xl disabled:opacity-40 ${tap}`}>−</button><button type="button" aria-label="One guest more" disabled={guests === 4} onClick={() => setGuests(guests + 1)} className={`size-11 rounded-full bg-background text-xl disabled:opacity-40 ${tap}`}>+</button></span></div>
      <p className="mt-4 text-sm text-secondary">Free to cancel until 1 June. This sample charges nothing.</p>
    </View>
  );
}

function Trip({ booked }) {
  const nights = booked.to - booked.from;
  const [day, setDay] = useState(0);
  const at = Math.min(day, nights);
  const last = at === nights;
  const [name, image, plan] = last ? ["Home again", STAYS[booked.stay].photo, [["9:00", "Slow breakfast"], ["11:00", "Leave the key in the box"]]] : DAYS[at % DAYS.length];
  return (
    <View>
      <h2 className={title}>{STAYS[booked.stay].name}</h2><p className="mt-1 text-secondary">{booked.from} to {booked.to} June</p>
      <Chips label="Day" items={Array.from({ length: nights + 1 }, (_, index) => [index, `${booked.from + index} June`])} value={at} onChange={setDay} className="mt-4" onClass="text-primary-foreground" markClass="rounded-full bg-primary" />
      <motion.div key={at} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: EASE }}>
        <div className={`mt-4 overflow-hidden ${sky} ${soft}`}><img src={photo(image)} alt="" className="aspect-[16/10] w-full object-cover" /><h3 className="px-5 py-4 text-xl font-medium tracking-tight">{name}</h3></div>
        <ol className="mt-5">{plan.map(([time, text], index) => <li key={time} className="relative flex gap-4 pb-5"><span className="w-12 pt-0.5 text-sm tabular-nums text-secondary">{time}</span><span aria-hidden="true" className="relative w-3"><span className="absolute left-0 top-1.5 size-3 rounded-full bg-primary" />{index < plan.length - 1 && <span className="absolute -bottom-7 left-[5px] top-6 w-0.5 rounded-full bg-border" />}</span><span className="font-medium">{text}</span></li>)}</ol>
      </motion.div>
    </View>
  );
}

function Packing({ packed, setPacked }) {
  const left = ALL.length - packed.length;
  const toggle = (name) => setPacked(packed.includes(name) ? packed.filter((item) => item !== name) : [...packed, name]);
  return (
    <View>
      <div className={`flex items-center gap-5 p-5 ${sky} ${soft}`}><Ring value={packed.length} max={ALL.length} className="size-24" track="stroke-white" line="stroke-[#06598a]"><b className="text-xl font-medium"><Count value={Math.round((packed.length / ALL.length) * 100)} format={(value) => `${Math.round(value)}%`} /></b></Ring><h2 aria-live="polite" className="text-2xl font-medium leading-tight tracking-tight">{left ? `${left} things to pack` : "Close the bag"}</h2></div>
      {Object.entries(BAG).map(([group, things], order) => <Rise key={group} order={order} className="mt-6"><h3 className="font-medium">{group}</h3><div role="group" aria-label={group} className="mt-3 flex flex-wrap gap-2">{things.map((name) => { const on = packed.includes(name); return <motion.button key={name} layout type="button" aria-pressed={on} onClick={() => toggle(name)} transition={{ duration: 0.25, ease: EASE }} className={`flex min-h-12 items-center gap-2 rounded-full px-4 text-sm transition-colors duration-300 ${tap} ${on ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{on && <Check size={16} aria-hidden="true" />}{name}</motion.button>; })}</div></Rise>)}
    </View>
  );
}

function Key({ booked, guests }) {
  const [open, setOpen] = useState(false);
  const stay = STAYS[booked.stay];
  return (
    <View className="flex flex-col">
      <h2 className={title}>Your key for {stay.place.split(",")[0]}</h2>
      <div className={`mt-5 shrink-0 overflow-hidden ${sky} ${soft}`}>
        <img src={photo(stay.photo)} alt={stay.name} className="h-44 w-full object-cover" />
        <dl className="grid grid-cols-3 gap-2 px-5 py-4 text-sm">{[["In", `${booked.from} June`], ["Out", `${booked.to} June`], ["Guests", guests]].map(([name, value]) => <div key={name}><dt>{name}</dt><dd className="text-base font-medium">{value}</dd></div>)}</dl>
        <div className="flex items-center" aria-hidden="true"><span className="-ml-3 size-6 rounded-full bg-background" /><span className="flex-1 border-t-2 border-dashed border-[#0a2536]/40" /><span className="-mr-3 size-6 rounded-full bg-background" /></div>
        <div className="px-5 pb-6 pt-3 text-center"><p className="text-sm">Door code</p><p aria-live="polite" className="mt-1 text-5xl font-medium tracking-[0.12em] tabular-nums">{open ? "4 7 1 9" : "• • • •"}</p><button type="button" onClick={() => setOpen(!open)} className={`mt-4 min-h-12 w-full rounded-full bg-[#0a2536] font-medium text-white ${tap}`}>{open ? "Hide code" : "Show code"}</button></div>
      </div>
      <ul className="mt-5 divide-y divide-border">{["The key safe is left of the door", "Someone answers until 22:00", "Breakfast starts at 8:00"].map((text) => <li key={text} className="py-3">{text}</li>)}</ul>
    </View>
  );
}

const PAGES = { explore: Explore, stay: Stay, dates: Dates, trip: Trip, packing: Packing, key: Key };
