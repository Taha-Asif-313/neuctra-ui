"use client";

import { useEffect, useState } from "react";
import { Sen } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Input, Slider } from "@neuctra/ui";
import { ArrowDown, ArrowUp, Headphones, House, ListMusic, Moon, Pause, Play, Plus, RotateCcw, RotateCw, Search, X } from "lucide-react";
import { Theme } from "./compactKit";
import { EASE, Rise } from "./dashboardKit";
import { Back, Chips, Phones, photo, Ring, soft, Tabs, tap, View } from "./phoneKit";

const font = Sen({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[2rem] font-bold leading-[1.06] tracking-[-0.045em]";
const orange = "bg-[#ffa05c] text-[#2a1204]";

const SCREENS = [["listen", "Listen"], ["show", "Show"], ["player", "Player"], ["queue", "Up next"], ["find", "Find"], ["sleep", "Sleep timer"]];
const TABS = [["listen", "Listen", House], ["find", "Find", Search], ["queue", "Queue", ListMusic], ["sleep", "Sleep", Moon]];
const SHOWS = {
  mic: { name: "Say That Again", by: "Tom Berger", photo: "speaker", kind: "Talks", text: "People tell the story they always tell, then the part they leave out." },
  walk: { name: "Slow Walks", by: "Hanna Roos", photo: "peaks", kind: "Outdoors", text: "One path each week, recorded from the first step to the last." },
  pan: { name: "Second Helping", by: "Mina and Joost", photo: "kitchen", kind: "Food", text: "Two cooks, one dish, and an argument about salt." },
  desk: { name: "Small Offices", by: "Dev Malik", photo: "desk", kind: "Work", text: "How companies of five people or fewer get things done." },
  field: { name: "What Grows Here", by: "Ilse Vos", photo: "calm-lavender", kind: "Outdoors", text: "A gardener walks through other people's gardens." },
};
// length is in seconds.
const EPISODES = [
  { id: 1, show: "mic", name: "The wedding speech", length: 2280 }, { id: 2, show: "walk", name: "Over the ridge before breakfast", length: 3120 },
  { id: 3, show: "pan", name: "Onions, again", length: 1740 }, { id: 4, show: "desk", name: "Three people and a van", length: 2520 },
  { id: 5, show: "field", name: "Lavender on a bad slope", length: 1980 }, { id: 6, show: "mic", name: "A letter to the wrong house", length: 2040 },
  { id: 7, show: "walk", name: "Fog all the way down", length: 2760 }, { id: 8, show: "pan", name: "Rice without fear", length: 1620 },
];
const find = (id) => EPISODES.find((episode) => episode.id === id);
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const minutes = (seconds) => `${Math.round(seconds / 60)} min`;
const WAVE = Array.from({ length: 44 }, (_, index) => 25 + Math.round(Math.abs(Math.sin(index * 1.7) + Math.sin(index * 0.6)) * 36));

export default function PodcastApp() {
  const [now, setNow] = useState({ id: 2, at: 864, playing: false, speed: 1 });
  const [queue, setQueue] = useState([3, 5, 4]);
  const [open, setOpen] = useState("walk");
  const [follow, setFollow] = useState(["walk", "mic"]);
  const [sleep, setSleep] = useState(0);

  // Sample playback without sound. Put your own <audio> element here and read its time.
  useEffect(() => {
    if (!now.playing) return undefined;
    const timer = setTimeout(() => {
      const at = Math.min(find(now.id).length, now.at + now.speed);
      if (sleep) setSleep(sleep - 1);
      if (sleep === 1) setNow({ ...now, at, playing: false });
      else if (at < find(now.id).length) setNow({ ...now, at });
      else if (queue.length) { setNow({ ...now, id: queue[0], at: 0 }); setQueue(queue.slice(1)); } else setNow({ ...now, at, playing: false });
    }, 1000);
    return () => clearTimeout(timer);
  }, [now, queue, sleep]);

  const app = {
    now, setNow, queue, setQueue, open, setOpen, follow, setFollow, sleep, setSleep,
    play: (id) => { setNow(now.id === id ? { ...now, playing: !now.playing } : { ...now, id, at: 0, playing: true }); setQueue(queue.filter((item) => item !== id)); },
    toggle: () => setNow({ ...now, playing: !now.playing }),
    line: (id) => setQueue(queue.includes(id) ? queue.filter((item) => item !== id) : [...queue, id]),
  };
  return (
    <div className={font.className}>
      <Theme light={["#a33d00", "#a33d00", "#ffffff", "#2a1204", "#6b564b", "#f8f2ee", "#ffffff", "#eaddd5"]} dark={["#b84a08", "#ffa05c", "#140d09", "#faf1ec", "#c7b2a7", "#291e18", "#1d1511", "#3f3027"]} />
      <Phones
        name="Earshot"
        screens={SCREENS}
        className="bg-background text-[#2a1204] md:bg-[#ffa05c]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => phone.id !== "player" && <div className="shrink-0 bg-background px-3 pt-1"><Mini {...app} go={phone.go} /><Tabs app={phone} items={TABS} className="mt-1 grid grid-cols-4" itemClass="min-h-13 justify-center gap-2 text-sm font-semibold" onClass="text-(--lift)" offClass="text-secondary" markClass="top-auto! mx-auto bottom-1 h-1 w-6 rounded-full bg-(--lift)" iconSize={18} /></div>}
      />
    </div>
  );
}

const PlayIcon = ({ on, size = 20 }) => (on ? <Pause size={size} aria-hidden="true" className="fill-current" /> : <Play size={size} aria-hidden="true" className="fill-current" />);

/** What is playing now, always in reach above the tabs. */
function Mini({ now, toggle, go }) {
  const episode = find(now.id);
  return (
    <div className="relative flex items-center gap-3 overflow-hidden rounded-[1.375rem] bg-[#2a1204] p-2 text-white [corner-shape:squircle] dark:bg-[#3f3027]">
      <button type="button" aria-label={`Open player, ${episode.name}`} onClick={() => go("player")} className={`flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left focus-visible:outline-white! ${tap}`}><img src={photo(SHOWS[episode.show].photo)} alt="" className="size-11 rounded-[0.875rem] object-cover" /><span className="min-w-0"><b className="block truncate text-sm font-semibold">{episode.name}</b><span className="block text-xs tabular-nums">{minutes(episode.length - now.at)} left</span></span></button>
      <button type="button" aria-label={now.playing ? "Pause" : "Play"} onClick={toggle} className={`grid size-11 place-items-center rounded-full bg-[#ffa05c] text-[#2a1204] focus-visible:outline-white! ${tap}`}><PlayIcon on={now.playing} size={18} /></button>
      <span aria-hidden="true" style={{ scale: `${now.at / episode.length} 1` }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[#ffa05c]" />
    </div>
  );
}

function Row({ id, now, queue, play, line, order = 0 }) {
  const episode = find(id);
  const on = now.id === id && now.playing;
  return (
    <motion.li layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.35, delay: order * 0.04, ease: EASE }} className="flex items-center gap-3 py-2">
      <button type="button" aria-label={`${on ? "Pause" : "Play"} ${episode.name}`} onClick={() => play(id)} className={`relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-[1.25rem] [corner-shape:squircle] ${tap}`}><img src={photo(SHOWS[episode.show].photo)} alt="" className="absolute inset-0 size-full object-cover" /><span className={`relative grid size-9 place-items-center rounded-full ${on ? orange : "bg-white text-[#2a1204]"}`}><PlayIcon on={on} size={15} /></span></button>
      <span className="min-w-0 flex-1"><b className="block font-semibold leading-tight">{episode.name}</b><span className="text-sm text-secondary">{SHOWS[episode.show].name}, {minutes(episode.length)}</span></span>
      {now.id !== id && <button type="button" aria-label={`Play ${episode.name} later`} aria-pressed={queue.includes(id)} onClick={() => line(id)} className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-300 ${tap} ${queue.includes(id) ? orange : "bg-muted"}`}><Plus size={19} aria-hidden="true" className={`transition-transform duration-300 motion-reduce:transition-none ${queue.includes(id) ? "rotate-45" : ""}`} /></button>}
    </motion.li>
  );
}

function Listen(app) {
  const { now, toggle, setOpen, go } = app;
  const episode = find(now.id);
  const show = SHOWS[episode.show];
  return (
    <View>
      <h2 className={title}>Pick up where you stopped</h2>
      <div className={`mt-4 p-2 ${orange} ${soft}`}><button type="button" aria-label={`Open player, ${episode.name}`} onClick={() => go("player")} className={`block w-full rounded-[1.625rem] ${tap}`}><img src={photo(show.photo)} alt="" className="aspect-[16/10] w-full rounded-[1.625rem] object-cover [corner-shape:squircle]" /></button><div className="flex items-center gap-3 p-3"><div className="min-w-0 flex-1"><h3 className="font-bold leading-tight">{episode.name}</h3><p className="text-sm">{show.name}</p></div><button type="button" aria-label={now.playing ? `Pause ${episode.name}` : `Play ${episode.name}`} onClick={toggle} className={`grid size-14 place-items-center rounded-full bg-[#2a1204] text-white ${tap}`}><PlayIcon on={now.playing} /></button></div></div>
      <h3 className="mt-6 text-lg font-bold">Shows</h3>
      <div className="-mx-5 mt-3 flex gap-3 overflow-x-auto px-5 py-1 [scrollbar-width:none]">{Object.entries(SHOWS).map(([id, item]) => <button key={id} type="button" onClick={() => { setOpen(id); go("show"); }} className={`w-30 shrink-0 rounded-[1.75rem] text-left text-sm font-semibold ${tap}`}><img src={photo(item.photo)} alt="" className="mb-2 size-30 rounded-[1.75rem] object-cover [corner-shape:squircle]" />{item.name}</button>)}</div>
      <h3 className="mt-6 text-lg font-bold">New today</h3>
      <ul className="mt-1">{[1, 4, 8].map((id, order) => <Row key={id} id={id} order={order} {...app} />)}</ul>
    </View>
  );
}

function Show({ open, follow, setFollow, go, ...app }) {
  const show = SHOWS[open];
  const on = follow.includes(open);
  return (
    <View flush>
      <div className={`rounded-b-[2.5rem] px-5 pb-6 pt-5 [corner-shape:squircle] md:pt-12 ${orange}`}><Back label="Back to listen" onClick={() => go("listen")} className="bg-white text-[#2a1204]" />
        <motion.img initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} src={photo(show.photo)} alt="" className={`mx-auto -mt-6 size-44 object-cover ${soft}`} />
        <h2 className={`mt-5 text-center ${title}`}>{show.name}</h2><p className="text-center">{show.by}</p>
        <button type="button" aria-pressed={on} onClick={() => setFollow(on ? follow.filter((id) => id !== open) : [...follow, open])} className={`mx-auto mt-4 block min-h-11 rounded-full px-6 font-semibold transition-colors duration-300 ${tap} ${on ? "bg-white" : "bg-[#2a1204] text-white"}`}>{on ? "Following" : "Follow"}</button>
      </div>
      <div className="px-5 pt-5"><p className="text-secondary">{show.text}</p><h3 className="mt-5 text-lg font-bold">Episodes</h3><ul className="mt-1">{EPISODES.filter((episode) => episode.show === open).map((episode, order) => <Row key={episode.id} id={episode.id} order={order} {...app} />)}</ul></div>
    </View>
  );
}

function Player({ now, setNow, toggle, sleep, go }) {
  const episode = find(now.id);
  const show = SHOWS[episode.show];
  const seek = (at) => setNow({ ...now, at: Math.min(episode.length, Math.max(0, at)) });
  return (
    <View className={`flex flex-col ${orange}`}>
      <div className="flex items-center justify-between"><Back label="Close player" onClick={() => go("listen")} className="bg-white text-[#2a1204]" /><button type="button" onClick={() => go("sleep")} className={`flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold tabular-nums ${tap}`}><Moon size={16} aria-hidden="true" />{sleep ? clock(sleep) : "Sleep timer"}</button></div>
      <motion.img initial={false} animate={{ scale: now.playing ? 1 : 0.9 }} transition={{ type: "spring", stiffness: 200, damping: 20 }} src={photo(show.photo)} alt="" className="mx-auto mt-4 aspect-square w-full max-w-60 rounded-[2.75rem] object-cover [corner-shape:squircle]" />
      <h2 className="mt-5 text-balance text-2xl font-bold leading-tight tracking-tight">{episode.name}</h2><p className="mt-0.5">{show.name}</p>
      <div className="mt-auto pt-5">
        <div className="relative rounded-xl focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-[#2a1204]"><span aria-hidden="true" className="flex h-14 items-center gap-[3px]">{WAVE.map((height, index) => <span key={index} style={{ height: `${height}%` }} className={`flex-1 rounded-full transition-colors duration-300 ${index / WAVE.length < now.at / episode.length ? "bg-[#2a1204]" : "bg-white/75"}`} />)}</span><input type="range" aria-label="Place in the episode" aria-valuetext={`${clock(now.at)} of ${clock(episode.length)}`} min={0} max={episode.length} step={15} value={now.at} onChange={(event) => seek(Number(event.target.value))} className="absolute inset-0 size-full cursor-pointer opacity-0" /></div>
        <p className="mt-2 flex justify-between text-sm tabular-nums"><span>{clock(now.at)}</span><span>−{clock(episode.length - now.at)}</span></p>
        <div className="mt-3 flex items-center justify-between"><button type="button" aria-label={`Speed, ${now.speed} times`} onClick={() => setNow({ ...now, speed: { 1: 1.5, 1.5: 2, 2: 1 }[now.speed] })} className={`min-h-12 min-w-12 rounded-full font-bold tabular-nums ${tap}`}>{now.speed}×</button><button type="button" aria-label="Back 15 seconds" onClick={() => seek(now.at - 15)} className={`grid size-13 place-items-center rounded-full bg-white ${tap}`}><RotateCcw size={22} aria-hidden="true" /></button><button type="button" aria-label={now.playing ? "Pause" : "Play"} onClick={toggle} className={`grid size-20 place-items-center rounded-full bg-[#2a1204] text-white ${tap}`}><PlayIcon on={now.playing} size={30} /></button><button type="button" aria-label="Forward 30 seconds" onClick={() => seek(now.at + 30)} className={`grid size-13 place-items-center rounded-full bg-white ${tap}`}><RotateCw size={22} aria-hidden="true" /></button><button type="button" aria-label="Up next" onClick={() => go("queue")} className={`grid size-12 place-items-center rounded-full ${tap}`}><ListMusic size={22} aria-hidden="true" /></button></div>
      </div>
    </View>
  );
}

function Queue({ queue, setQueue, play, go }) {
  const total = queue.reduce((sum, id) => sum + find(id).length, 0);
  const move = (from, to) => { const next = [...queue]; next.splice(to, 0, next.splice(from, 1)[0]); setQueue(next); };
  const small = `grid size-11 place-items-center rounded-full bg-background disabled:opacity-40 ${tap}`;
  return (
    <View>
      <h2 aria-live="polite" className={title}>{queue.length ? `${queue.length} up next, ${minutes(total)}` : "Nothing lined up"}</h2>
      <ol className="mt-5 grid gap-3"><AnimatePresence initial={false}>{queue.map((id, index) => { const episode = find(id); return <motion.li key={id} layout exit={{ opacity: 0, x: -80 }} transition={{ type: "spring", stiffness: 380, damping: 34 }} className={`p-3 ${index ? "bg-muted" : orange} ${soft}`}><button type="button" onClick={() => play(id)} className={`flex w-full items-center gap-3 rounded-[1.375rem] text-left ${tap}`}><img src={photo(SHOWS[episode.show].photo)} alt="" className="size-16 rounded-[1.375rem] object-cover [corner-shape:squircle]" /><span><b className="block font-semibold leading-tight">{episode.name}</b><span className="text-sm">{SHOWS[episode.show].name}, {minutes(episode.length)}</span></span></button><div className="mt-2 flex justify-end gap-2 text-foreground"><button type="button" aria-label={`Move ${episode.name} up`} disabled={!index} onClick={() => move(index, index - 1)} className={small}><ArrowUp size={18} aria-hidden="true" /></button><button type="button" aria-label={`Move ${episode.name} down`} disabled={index === queue.length - 1} onClick={() => move(index, index + 1)} className={small}><ArrowDown size={18} aria-hidden="true" /></button><button type="button" aria-label={`Remove ${episode.name}`} onClick={() => setQueue(queue.filter((item) => item !== id))} className={small}><X size={18} aria-hidden="true" /></button></div></motion.li>; })}</AnimatePresence></ol>
      {!queue.length && <><p className="mt-2 text-secondary">Tap the plus beside an episode and it waits here.</p><Button size="lg" className="mt-5 rounded-full!" onClick={() => go("find")}>Find something</Button></>}
    </View>
  );
}

function Find({ setOpen, go, ...app }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("All");
  const words = query.trim().toLowerCase();
  const found = EPISODES.filter(({ show, name }) => (kind === "All" || SHOWS[show].kind === kind) && `${name} ${SHOWS[show].name} ${SHOWS[show].by}`.toLowerCase().includes(words));
  return (
    <View>
      <h2 className={title}>Find an episode</h2>
      <Input type="search" label="Search episodes" labelClassName="sr-only" placeholder="Try “rice”" value={query} onChange={(event) => setQuery(event.target.value)} size="lg" prefixIcon={Search} wrapperClassName="mt-4" />
      <Chips label="Kind of show" items={["All", ...new Set(Object.values(SHOWS).map((show) => show.kind))].map((name) => [name, name])} value={kind} onChange={setKind} className="mt-3" />
      <ul className="mt-3"><AnimatePresence initial={false} mode="popLayout">{found.map((episode) => <Row key={episode.id} id={episode.id} {...app} />)}</AnimatePresence></ul>
      {!found.length && <p role="status" className="mt-3 text-secondary">No episode matches. Try one word.</p>}
      <button type="button" onClick={() => { setOpen("field"); go("show"); }} className={`mt-4 flex w-full items-center gap-3 rounded-[1.75rem] p-4 text-left font-semibold ${tap} ${orange}`}><Headphones size={22} aria-hidden="true" />New to you: What Grows Here</button>
    </View>
  );
}

function Sleep({ sleep, setSleep, now, toggle }) {
  const [length, setLength] = useState(30);
  return (
    <View className="flex flex-col">
      <h2 className={title}>{sleep ? "Sleep well" : "Stop playing after…"}</h2>
      <div className="grid flex-1 place-items-center py-6"><Ring value={sleep || length * 60} max={sleep ? length * 60 : 5400} className="size-60" stroke={9}><p role={sleep ? "timer" : undefined} className="text-6xl font-bold tracking-[-0.05em] tabular-nums">{sleep ? clock(sleep) : length}</p><p className="text-secondary">{sleep ? (now.playing ? "then it goes quiet" : "waiting for you to press play") : "minutes"}</p></Ring></div>
      <Rise><Slider label="Minutes" min={5} max={90} step={5} value={length} disabled={sleep > 0} onChange={setLength} /></Rise>
      <Button size="lg" fullWidth className="mt-6 rounded-full!" variant={sleep ? "outline" : "primary"} onClick={() => { setSleep(sleep ? 0 : length * 60); if (!sleep && !now.playing) toggle(); }}>{sleep ? "Turn off" : "Start timer"}</Button>
    </View>
  );
}

const PAGES = { listen: Listen, show: Show, player: Player, queue: Queue, find: Find, sleep: Sleep };
