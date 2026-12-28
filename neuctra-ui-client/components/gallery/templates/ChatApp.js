"use client";

import { useEffect, useRef, useState } from "react";
import { Golos_Text } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Input } from "@neuctra/ui";
import { ArrowUp, Bell, Camera, CameraOff, Heart, Images, MessageCircle, Mic, MicOff, Pause, Phone, PhoneOff, Play, Search, UserRound, UsersRound } from "lucide-react";
import { Theme } from "./compactKit";
import { EASE, Face, Flip, Rise } from "./dashboardKit";
import { Back, Chips, Phones, photo, soft, Tabs, tap, View } from "./phoneKit";

const font = Golos_Text({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[2rem] font-semibold leading-[1.06] tracking-[-0.045em]";
const lilac = "bg-[#dccdfb] text-[#1d1138]";

const SCREENS = [["chats", "Chats"], ["thread", "One chat"], ["call", "Video call"], ["people", "People"], ["photos", "Photos"], ["you", "You"]];
const TABS = [["chats", "Chats", MessageCircle], ["people", "People", UsersRound], ["photos", "Photos", Images], ["you", "You", UserRound]];
const PEOPLE = { lena: ["Lena", "person-6", "Baking"], omar: ["Omar", "calm-omar", "At the lake"], yusuf: ["Yusuf", "person-2", "Free tonight"], hanna: ["Hanna", "person-3", "On the train"], peter: ["Peter", "calm-peter", "Reading"], sara: ["Sara", "person-1", "Say hi"] };
// A message is { me, text | photo | voice, liked }. voice is a length in seconds.
const START = {
  omar: [{ text: "We got here before the fog lifted" }, { photo: "lakecabin", alt: "A wooden boathouse on a mountain lake" }, { me: true, text: "That is unfair. Save me a bed?" }, { voice: 14 }, { text: "Bring the good coffee and it is yours", liked: true }],
  lena: [{ me: true, text: "Did the cake survive the tram?" }, { photo: "cake", alt: "A tall chocolate cake" }, { text: "Barely. Come at seven" }],
  yusuf: [{ me: true, text: "What are you up to?" }, { text: "Noodles tonight?" }, { text: "I am cooking" }],
  hanna: [{ text: "Running ten minutes late" }],
  peter: [{ me: true, text: "Thanks for the book" }, { text: "Page 90 is the good part" }],
  sara: [{ text: "You were right about the sofa" }],
};
const TIMES = { omar: "9:41", lena: "9:12", yusuf: "8:30", hanna: "Yesterday", peter: "Monday", sara: "Sunday" };
const REPLIES = ["Deal.", "Ha, fine by me", "Tell me more later?", "On it."];
const preview = ({ me, text, photo: image, voice }) => `${me ? "You: " : ""}${text ?? (image ? "Photo" : voice ? "Voice message" : "")}`;

export default function ChatApp() {
  const [chats, setChats] = useState(START);
  const [open, setOpen] = useState("omar");
  const [unread, setUnread] = useState({ lena: 1, yusuf: 2 });
  const [typing, setTyping] = useState(null);
  const [you, setYou] = useState({ quiet: false, seen: true, status: "Around" });

  // Sample answer. Replace with messages from your own server.
  useEffect(() => {
    if (!typing) return undefined;
    const timer = setTimeout(() => {
      setChats((now) => ({ ...now, [typing]: [...now[typing], { text: REPLIES[now[typing].length % REPLIES.length] }] }));
      setTyping(null);
    }, 1800);
    return () => clearTimeout(timer);
  }, [typing, chats]);

  const app = {
    chats, open, unread, typing, you, setYou,
    enter: (id) => { setOpen(id); setUnread({ ...unread, [id]: 0 }); },
    say: (text) => { setChats({ ...chats, [open]: [...chats[open], { me: true, text }] }); setTyping(open); },
    like: (index) => setChats({ ...chats, [open]: chats[open].map((message, place) => (place === index ? { ...message, liked: !message.liked } : message)) }),
  };
  const waiting = Object.values(unread).reduce((sum, count) => sum + count, 0);
  return (
    <div className={font.className}>
      <Theme light={["#5a34b0", "#5a34b0", "#ffffff", "#1d1138", "#5d5375", "#f4f0fc", "#ffffff", "#e2d9f3"]} dark={["#7450cf", "#dccdfb", "#0f0a1a", "#f4f0fc", "#b9aed0", "#231b36", "#181226", "#372c50"]} />
      <Phones
        name="Porchlight"
        screens={SCREENS}
        className="bg-background text-[#1d1138] md:bg-[#dccdfb]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => !["thread", "call"].includes(phone.id) && <Tabs app={phone} items={TABS} counts={{ chats: waiting }} className="flex gap-1 rounded-t-[2rem] bg-muted px-3 pt-2.5" itemClass="min-h-14 flex-1 flex-col justify-center gap-0.5 text-xs font-medium [&>b]:absolute [&>b]:right-3 [&>b]:top-1" onClass="text-primary-foreground" offClass="text-foreground" markClass="rounded-[1.5rem] bg-primary [corner-shape:squircle]" iconSize={21} />}
      />
    </div>
  );
}

function Chats({ chats, unread, typing, enter, go }) {
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const found = Object.keys(chats).filter((id) => [PEOPLE[id][0], ...chats[id].map((message) => message.text ?? "")].join(" ").toLowerCase().includes(words));
  const show = (id) => { enter(id); go("thread"); };
  return (
    <View>
      <h2 className={title}>Chats</h2>
      <Input type="search" label="Search chats" labelClassName="sr-only" placeholder="Name or word" value={query} onChange={(event) => setQuery(event.target.value)} size="lg" prefixIcon={Search} wrapperClassName="mt-4" />
      {!words && <div className="mt-4 grid grid-cols-2 gap-2.5">{["omar", "lena"].map((id, order) => <Rise key={id} order={order}><button type="button" onClick={() => show(id)} className={`relative w-full p-3 text-left ${soft} ${tap} ${lilac}`}><img src={photo(PEOPLE[id][1])} alt="" className="aspect-square w-full rounded-[1.5rem] object-cover [corner-shape:squircle]" /><b className="mt-2.5 block font-semibold">{PEOPLE[id][0]}</b><span className="block truncate text-sm">{typing === id ? "Typing" : preview(chats[id].at(-1))}</span></button></Rise>)}</div>}
      <ul className="mt-3">{found.filter((id) => words || !["omar", "lena"].includes(id)).map((id) => <li key={id}><button type="button" onClick={() => show(id)} className={`flex min-h-19 w-full items-center gap-3 rounded-[1.5rem] text-left ${tap}`}><Face src={photo(PEOPLE[id][1])} size="lg" /><span className="min-w-0 flex-1"><b className="block font-semibold">{PEOPLE[id][0]}</b><span className={`block truncate text-sm ${unread[id] ? "font-semibold" : "text-secondary"}`}>{typing === id ? "Typing" : preview(chats[id].at(-1))}</span></span><span className="flex flex-col items-end gap-1 text-xs text-secondary">{TIMES[id]}{unread[id] > 0 && <span className="grid size-6 place-items-center rounded-full bg-primary font-semibold text-primary-foreground">{unread[id]}<span className="sr-only"> new</span></span>}</span></button></li>)}</ul>
      {!found.length && <p role="status" className="mt-4 text-secondary">Nobody said “{query}”.</p>}
    </View>
  );
}

const WAVE = [40, 70, 50, 90, 60, 100, 45, 80, 65, 95, 50, 75, 40, 60, 85, 55, 70, 35];
function Voice({ length, me }) {
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(false);
  // Sample playback without sound.
  useEffect(() => {
    if (!on) return undefined;
    const timer = setTimeout(() => { const next = at + 0.25; setAt(next >= length ? 0 : next); setOn(next < length); }, 250);
    return () => clearTimeout(timer);
  }, [on, at, length]);
  return <span className="flex items-center gap-3"><button type="button" aria-label={on ? "Pause voice message" : "Play voice message"} onClick={() => setOn(!on)} className={`grid size-11 place-items-center rounded-full ${tap} ${me ? "bg-white text-[#1d1138]" : "bg-primary text-primary-foreground"}`}>{on ? <Pause size={17} aria-hidden="true" className="fill-current" /> : <Play size={17} aria-hidden="true" className="fill-current" />}</button><span aria-hidden="true" className="flex h-9 items-center gap-[3px]">{WAVE.map((height, index) => <span key={index} style={{ height: `${height}%` }} className={`w-1 rounded-full bg-current transition-opacity duration-300 ${index / WAVE.length < at / length ? "" : "opacity-35"}`} />)}</span><span className="text-sm tabular-nums">0:{String(Math.ceil(length - at)).padStart(2, "0")}</span></span>;
}

function Thread({ chats, open, typing, say, like, go }) {
  const [text, setText] = useState("");
  const end = useRef(null);
  const [name, face, status] = PEOPLE[open];
  const messages = chats[open];
  useEffect(() => {
    // Only this chat scrolls, never the page around it.
    const box = end.current.parentElement;
    box.scrollTo({ top: box.scrollHeight });
  }, [messages.length, typing]);
  return (
    <>
      <div className={`flex items-center gap-3 rounded-b-[2rem] px-4 pb-4 pt-5 md:pt-12 ${lilac}`}><Back label="Back to chats" onClick={() => go("chats")} className="bg-white text-[#1d1138]" /><Face src={photo(face)} size="md" /><div className="min-w-0 flex-1"><h2 className="text-lg font-semibold leading-tight">{name}</h2><p role="status" className="text-sm">{typing === open ? "Typing" : status}</p></div><button type="button" aria-label={`Video call ${name}`} onClick={() => go("call")} className={`grid size-11 place-items-center rounded-full bg-[#5a34b0] text-white ${tap}`}><Camera size={19} aria-hidden="true" /></button></div>
      <div tabIndex={0} role="log" aria-label={`Chat with ${name}`} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden px-4 py-4 outline-offset-[-2px]">
        {messages.map(({ me, text: words, photo: image, alt, voice, liked }, index) => <motion.div key={index} initial={index < START[open].length ? false : { opacity: 0, y: 20, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 28 }} className={`flex max-w-[85%] items-end gap-1 ${me ? "origin-bottom-right self-end" : "origin-bottom-left self-start"}`}>
          <div className={`rounded-[1.5rem] ${image ? "p-1.5" : "px-4 py-3"} ${me ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted"}`}>{words ?? (image ? <img src={photo(image)} alt={alt} className="aspect-[4/3] w-56 rounded-[1.25rem] object-cover" /> : <Voice length={voice} me={me} />)}</div>
          {!me && <button type="button" aria-label={`Like message ${index + 1}`} aria-pressed={Boolean(liked)} onClick={() => like(index)} className={`grid size-9 shrink-0 place-items-center rounded-full ${tap}`}><motion.span key={String(liked)} initial={{ scale: liked ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}><Heart size={17} aria-hidden="true" className={liked ? "fill-(--lift) text-(--lift)" : "text-secondary"} /></motion.span></button>}
        </motion.div>)}
        {typing === open && <span aria-hidden="true" className="flex gap-1 self-start rounded-[1.5rem] rounded-bl-md bg-muted px-4 py-4">{[0, 1, 2].map((dot) => <motion.span key={dot} animate={{ y: [0, -5, 0] }} transition={{ duration: 0.8, delay: dot * 0.14, repeat: Infinity }} className="size-2 rounded-full bg-secondary" />)}</span>}
        <span ref={end} />
      </div>
      <form onSubmit={(event) => { event.preventDefault(); if (!text.trim()) return; say(text.trim()); setText(""); }} className="flex items-center gap-2 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2"><Input label="Message" labelClassName="sr-only" placeholder={`Message ${name}`} value={text} onChange={(event) => setText(event.target.value)} size="lg" wrapperClassName="flex-1" /><button type="submit" aria-label="Send" disabled={!text.trim()} className={`grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-50 ${tap}`}><ArrowUp size={21} aria-hidden="true" /></button></form>
    </>
  );
}

function Call({ open, go }) {
  const [muted, setMuted] = useState(false);
  const [seen, setSeen] = useState(true);
  const [seconds, setSeconds] = useState(312);
  const [name, face] = PEOPLE[open];
  useEffect(() => {
    const timer = setInterval(() => setSeconds((now) => now + 1), 1000);
    return () => clearInterval(timer);
  }, []);
  const round = `grid size-15 place-items-center rounded-full focus-visible:outline-white! ${tap}`;
  return (
    <View flush className="relative isolate flex flex-col justify-between bg-[#1d1138] pb-0! text-white">
      <motion.img initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.2, ease: EASE }} src={photo(face)} alt={`${name} on video`} className="absolute inset-0 -z-10 size-full object-cover" />
      <div className="flex items-start justify-between px-5 pt-6 md:pt-12"><div className="rounded-[1.25rem] bg-[#1d1138] px-4 py-2.5"><h2 className="text-lg font-semibold leading-tight">{name}</h2><p role="timer" aria-label="Call length" className="text-sm tabular-nums">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</p></div><div className={`grid h-40 w-28 place-items-center overflow-hidden border-4 border-[#1d1138] bg-[#1d1138] ${soft}`}>{seen ? <img src={photo("man-smile")} alt="You on video" className="size-full object-cover" /> : <CameraOff size={24} aria-label="Your camera is off" />}</div></div>
      <div className="m-4 flex items-center justify-between rounded-[2.25rem] bg-[#1d1138] p-3 [corner-shape:squircle]"><button type="button" aria-label="Mute" aria-pressed={muted} onClick={() => setMuted(!muted)} className={`${round} ${muted ? "bg-white text-[#1d1138]" : "bg-white/15"}`}>{muted ? <MicOff size={22} aria-hidden="true" /> : <Mic size={22} aria-hidden="true" />}</button><button type="button" aria-label="Turn camera off" aria-pressed={!seen} onClick={() => setSeen(!seen)} className={`${round} ${seen ? "bg-white/15" : "bg-white text-[#1d1138]"}`}>{seen ? <Camera size={22} aria-hidden="true" /> : <CameraOff size={22} aria-hidden="true" />}</button><button type="button" aria-label="End call" onClick={() => go("thread")} className={`flex h-15 items-center gap-2 rounded-full bg-[#c4283a] px-7 font-semibold focus-visible:outline-white! ${tap}`}><PhoneOff size={22} aria-hidden="true" />End</button></div>
    </View>
  );
}

function People({ enter, go }) {
  return (
    <View>
      <h2 className={title}>Six people on the porch</h2>
      <ul className="mt-5 grid grid-cols-2 gap-3">{Object.entries(PEOPLE).map(([id, [name, face, status]], order) => <li key={id}><Rise order={order} className={`p-2 ${order % 3 ? "bg-muted" : lilac} ${soft}`}><button type="button" aria-label={`Write to ${name}`} onClick={() => { enter(id); go("thread"); }} className={`block w-full rounded-[1.625rem] ${tap}`}><img src={photo(face)} alt="" className="aspect-[5/4] w-full rounded-[1.625rem] object-cover [corner-shape:squircle]" /></button><div className="flex items-center justify-between p-2 pb-1"><span className="min-w-0"><b className="block font-semibold leading-tight">{name}</b><span className="block truncate text-xs">{status}</span></span><button type="button" aria-label={`Call ${name}`} onClick={() => { enter(id); go("call"); }} className={`grid size-11 shrink-0 place-items-center rounded-full bg-background text-foreground ${tap}`}><Phone size={17} aria-hidden="true" /></button></div></Rise></li>)}</ul>
    </View>
  );
}

const PHOTOS = [["lakecabin", "Boathouse on a lake", "omar"], ["cake", "Chocolate cake", "lena"], ["peaks", "Peaks above the clouds", "omar"], ["noodles", "Bowl of noodles", "yusuf"], ["sleeping-cat", "Cat asleep in a blanket", "sara"], ["lake", "Boats on a green lake", "omar"], ["bread", "Three loaves of bread", "lena"], ["calm-field", "Flowers at sunset", "hanna"]];
function Photos() {
  const [who, setWho] = useState("all");
  const [big, setBig] = useState(null);
  const shown = PHOTOS.filter(([, , from]) => who === "all" || from === who);
  return (
    <View>
      <h2 className={title}>{shown.length} {shown.length === 1 ? "photo" : "photos"}</h2>
      <Chips label="From" items={[["all", "Everyone"], ["omar", "Omar"], ["lena", "Lena"], ["yusuf", "Yusuf"], ["sara", "Sara"], ["hanna", "Hanna"]]} value={who} onChange={(id) => { setWho(id); setBig(null); }} className="mt-4" onClass="text-primary-foreground" markClass="rounded-full bg-primary" />
      <div className="mt-4 grid grid-flow-dense grid-cols-2 gap-2.5"><AnimatePresence initial={false} mode="popLayout">{shown.map(([name, alt], index) => { const wide = big === null ? index % 5 === 0 : big === name; return <motion.button key={name} layout type="button" aria-label={`${alt}, ${wide ? "make smaller" : "make bigger"}`} aria-pressed={wide} onClick={() => setBig(big === name ? "" : name)} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: "spring", stiffness: 300, damping: 32 }} style={{ borderRadius: 32 }} className={`overflow-hidden ${tap} ${wide ? "col-span-2 h-60" : "h-40"}`}><motion.img layout transition={{ type: "spring", stiffness: 300, damping: 32 }} src={photo(name)} alt="" className="size-full object-cover" /></motion.button>; })}</AnimatePresence></div>
    </View>
  );
}

function You({ you, setYou }) {
  const set = (change) => setYou({ ...you, ...change });
  return (
    <View flush>
      <div className={`rounded-b-[2.5rem] px-5 pb-6 pt-7 text-center [corner-shape:squircle] md:pt-14 ${lilac}`}><img src={photo("man-smile")} alt="" className={`mx-auto size-32 object-cover ${soft}`} /><h2 className="mt-3 text-3xl font-semibold tracking-tight">Daan</h2><p role="status">{you.quiet ? "Quiet until morning" : you.status}</p></div>
      <div className="px-5 pt-5"><h3 className="font-semibold">What friends see</h3><Chips label="Status" items={["Around", "Busy", "Call me", "Out walking"].map((name) => [name, name])} value={you.status} onChange={(status) => set({ status })} className="mt-2" onClass="text-primary-foreground" markClass="rounded-full bg-primary" />
        <ul className="mt-4 divide-y divide-border">{[["quiet", "Quiet hours", "No sound from 22:00 to 7:00"], ["seen", "Read ticks", "Show when you read a message"]].map(([key, name, text]) => <li key={key} className="flex items-center justify-between gap-3 py-4"><span><b className="block font-semibold">{name}</b><span className="text-sm text-secondary">{text}</span></span><Flip label={name} on={you[key]} onChange={(on) => set({ [key]: on })} /></li>)}</ul>
        <p className="mt-3 flex items-center gap-3 rounded-[1.5rem] bg-muted p-4"><Bell size={20} aria-hidden="true" className="shrink-0" />{you.quiet ? "Only calls ring tonight." : "Messages and calls both ring."}</p>
      </div>
    </View>
  );
}

const PAGES = { chats: Chats, thread: Thread, call: Call, people: People, photos: Photos, you: You };
