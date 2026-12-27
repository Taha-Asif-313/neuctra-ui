"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button, CopyButton, EmptyState, IconButton, Input } from "@neuctra/ui";
import { ChevronRight, DoorOpen, Eye, EyeOff, Fingerprint, KeyRound, LogOut, Mail, Pause, Play, ScrollText, Search, ShieldBan, Smartphone, Users } from "lucide-react";
import { BigNumber, Choice, Count, Face, Flip, focusRing, FootBar, heading, LineChart, panel, press, Rise, Shell, SidePanel, useScreens } from "./dashboardKit";

const THEME = `
html:root { --primary: #2747d9; --primary-foreground: #ffffff; --lift: #2747d9; --background: #eef1fc; --foreground: #0e1330; --secondary: #474e70; --muted: #e3e8fa; --muted-foreground: #545b7d; --card: #ffffff; --card-foreground: #0e1330; --border: #cfd6f0; --destructive: #c02637; }
html.dark:root { --primary: #3c5be8; --lift: #9db0ff; --background: #0b0e1d; --foreground: #eef1ff; --secondary: #b9c0de; --muted: #1f2540; --muted-foreground: #a3abce; --card: #151a30; --card-foreground: #eef1ff; --border: #2c3454; --destructive: #d43a4b; }
.gate-lane { container-type: inline-size; }
.gate-dot { animation: gate-in 5s linear infinite; }
.gate-shut .gate-dot { animation-name: gate-back; }
.gate-paused .gate-dot { animation-play-state: paused; }
@keyframes gate-in { 0% { transform: translateX(0); opacity: 0; } 8%, 88% { opacity: 1; } 100% { transform: translateX(calc(100cqw - 1.75rem)); opacity: 0; } }
@keyframes gate-back { 0% { transform: translateX(0); opacity: 0; } 8% { opacity: 1; } 55% { transform: translateX(calc(74cqw - 1.75rem)); opacity: 1; } 75%, 100% { transform: translateX(calc(60cqw - 1.75rem)); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .gate-dot { animation: none; transform: translateX(calc(var(--rest) * 1cqw)); } }`;

const SCREENS = [["door", "Front door", DoorOpen], ["people", "People", Users], ["keys", "Keys", KeyRound], ["log", "Log", ScrollText]];
const METHODS = [["passkey", "Passkey", Fingerprint, 1840], ["email", "Email link", Mail, 1212], ["phone", "Phone code", Smartphone, 655], ["password", "Password", KeyRound, 402]];
const RANGES = {
  week: { data: [412, 388, 460, 431, 520, 505, 583, 548, 601, 587, 640, 702, 668, 731], names: ["Mon am", "Mon pm", "Tue am", "Tue pm", "Wed am", "Wed pm", "Thu am", "Thu pm", "Fri am", "Fri pm", "Sat am", "Sat pm", "Sun am", "Sun pm"] },
  month: { data: [640, 910, 870, 1120, 1060, 1290, 1180, 1430, 1390, 1310, 1580, 1660, 1540, 1810], names: Array.from({ length: 14 }, (_, day) => `${day * 2 + 3} May`) },
};
const PEOPLE = [
  ["Noor Haddad", "noor@fernway.co", 1, "Passkey", "2 min ago", [["Chrome on Mac", "Lisbon"], ["Phone app", "Lisbon"]]],
  ["Theo Lindqvist", "theo@fernway.co", 2, "Email link", "14 min ago", [["Safari on iPad", "Malmö"]]],
  ["Amara Osei", "amara@osei.studio", 3, "Passkey", "1 hour ago", [["Firefox on Linux", "Accra"], ["Phone app", "Accra"]]],
  ["Jun Takeda", "jun@takeda.jp", 4, "Phone code", "3 hours ago", [["Phone app", "Osaka"]]],
  ["Ines Duarte", "ines@duarte.pt", 5, "Password", "Yesterday", [["Edge on Windows", "Porto"]]],
  ["Sam Whitlock", "sam@whitlock.uk", 6, "Email link", "Yesterday", [["Chrome on Android", "Leeds"]]],
].map(([name, email, photo, method, seen, devices]) => ({ name, email, photo: `/gallery/photos/person-${photo}.webp`, method, seen, devices }));
const KEYS = [
  { id: "web", title: "For your website", note: "Safe in the browser. It can sign people in and nothing else.", value: "pk_sample_7Hq2mW9xRt4c", used: 82 },
  { id: "server", title: "For your server", note: "Can read and change every account. Never put it in a page or an app.", value: "sk_sample_Zk81vLr0PdYe", used: 37 },
];
const LOG = [["in", "Noor Haddad signed in", "Passkey, Lisbon", "09:42"], ["no", "Sign-in refused", "Wrong password five times, address blocked", "09:38"], ["in", "Theo Lindqvist signed in", "Email link, Malmö", "09:30"], ["set", "Server key used for the first time", "From 10.0.4.12", "09:11"], ["in", "Amara Osei signed in", "Passkey, Accra", "08:47"], ["no", "Sign-in refused", "Expired email link", "08:20"], ["set", "Phone codes turned on", "By Noor Haddad", "07:55"]];

function Lanes({ shut, onToggle }) {
  const [paused, setPaused] = useState(false);
  return (
    <section aria-labelledby="lanes" className={panel}>
      <div className="flex items-start justify-between gap-4">
        <div><h2 id="lanes" className={heading}>Ways in</h2><p className="mt-1 text-sm text-secondary">Close a gate and nobody gets in that way.</p></div>
        <IconButton variant="ghost" className="shrink-0 rounded-full motion-reduce:hidden" aria-label={paused ? "Play the moving dots" : "Pause the moving dots"} onClick={() => setPaused(!paused)} icon={paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />} />
      </div>
      <ul className={`mt-6 space-y-3 ${paused ? "gate-paused" : ""}`}>
        {METHODS.map(([id, name, Icon, count], lane) => {
          const closed = shut.includes(id);
          return (
            <li key={id} className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 sm:grid-cols-[8.5rem_minmax(0,1fr)_3.5rem_auto] ${closed ? "gate-shut" : ""}`}>
              <span className="flex items-center gap-2.5 text-sm font-semibold text-foreground"><Icon size={18} aria-hidden="true" className="text-(--lift)" />{name}</span>
              <span aria-hidden="true" className="gate-lane relative col-span-2 h-11 overflow-hidden rounded-full bg-muted max-sm:order-last sm:col-span-1">
                {[0, 1, 2].map((dot) => <span key={dot} style={{ animationDelay: `${dot * -1.67 - lane * 0.6}s`, "--rest": 12 + dot * 22 }} className={`gate-dot absolute left-1 top-2.5 size-6 rounded-full transition-colors duration-300 ${closed ? "bg-destructive" : "bg-primary"}`} />)}
                <span className={`absolute left-[76%] top-0 w-2 rounded-full transition-[height,background-color] duration-500 ease-out motion-reduce:transition-none ${closed ? "h-full bg-destructive" : "h-1.5 bg-foreground"}`} />
              </span>
              <span className="hidden text-right text-sm font-semibold text-foreground sm:block"><Count value={closed ? 0 : count} /></span>
              <Flip label={`${name} sign-in`} on={!closed} onChange={() => onToggle(id)} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Door({ go, shut, setShut }) {
  const [range, setRange] = useState("week");
  const open = METHODS.filter(([id]) => !shut.includes(id));
  const today = open.reduce((sum, method) => sum + method[3], 0);
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Rise><Lanes shut={shut} onToggle={(id) => setShut(shut.includes(id) ? shut.filter((item) => item !== id) : [...shut, id])} /></Rise>
      <BigNumber title="Let in today" value={today} note={open.length === METHODS.length ? "All four gates are open." : `${open.length} of ${METHODS.length} gates open.`} facts={[["Refused", "38"], ["New people", "126"]]} />
      <Rise order={2} className={panel}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className={heading}>Sign-ins</h2><Choice value={range} onChange={setRange} options={[["week", "Week"], ["month", "Month"]]} /></div>
        <LineChart label="Sign-ins over time" {...RANGES[range]} />
      </Rise>
      <Rise order={3} className={panel}>
        <h2 className={heading}>Just arrived</h2>
        <ul className="mt-4 space-y-1">{PEOPLE.slice(0, 4).map((person) => <li key={person.email} className="flex items-center gap-3 py-2"><Face src={person.photo} size="sm" /><p className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{person.name}</p><p className="shrink-0 text-xs text-secondary">{person.seen}</p></li>)}</ul>
        <Button variant="secondary" fullWidth className="mt-4 rounded-full" onClick={() => go("people")}>See everyone</Button>
      </Rise>
    </div>
  );
}

function Person({ person, blocked, onBlock, out, onOut }) {
  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={person.photo} alt="" width={400} height={400} className={`mx-auto size-28 rounded-[2rem] object-cover transition duration-500 ${blocked ? "grayscale" : ""}`} />
      <h2 className="mt-4 text-center text-xl font-bold text-foreground">{person.name}</h2>
      <p className="mt-1 text-center text-sm text-secondary">{person.email}</p>
      <h3 className="mt-7 text-sm font-bold text-foreground">Signed in on</h3>
      <ul className="mt-3 space-y-2">
        <AnimatePresence initial={false}>
          {!out && person.devices.map(([device, city]) => <motion.li key={device} exit={{ opacity: 0, x: 40, height: 0 }} className="overflow-hidden"><div className="flex justify-between gap-3 rounded-2xl bg-muted px-4 py-3 text-sm"><span className="font-semibold text-foreground">{device}</span><span className="text-secondary">{city}</span></div></motion.li>)}
        </AnimatePresence>
        {out && <li className="rounded-2xl bg-muted px-4 py-3 text-sm text-secondary">No devices. A new sign-in is needed.</li>}
      </ul>
      <div className="mt-6 grid gap-2">
        <Button variant="secondary" fullWidth className="rounded-full" disabled={out} iconBefore={<LogOut size={16} aria-hidden="true" />} onClick={onOut}>Sign out everywhere</Button>
        <Button variant={blocked ? "default" : "destructive"} fullWidth className="rounded-full" iconBefore={<ShieldBan size={16} aria-hidden="true" />} onClick={onBlock}>{blocked ? "Let back in" : "Block"}</Button>
      </div>
    </div>
  );
}

function People({ blocked, setBlocked, out, setOut }) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(null);
  const found = PEOPLE.filter(({ name, email }) => `${name} ${email}`.toLowerCase().includes(query.trim().toLowerCase()));
  const person = PEOPLE.find(({ email }) => email === picked);
  const flip = (list, set) => set(list.includes(picked) ? list.filter((item) => item !== picked) : [...list, picked]);
  const card = person && <Person person={person} blocked={blocked.includes(picked)} onBlock={() => flip(blocked, setBlocked)} out={out.includes(picked)} onOut={() => setOut([...out, picked])} />;
  return (
    <div className="flex items-start gap-4">
      <motion.div layout="size" className={`${panel} min-w-0 flex-1`}>
        <Input type="search" label="Search people" labelClassName="sr-only" placeholder="Name or email" prefixIcon={Search} value={query} onChange={(event) => setQuery(event.target.value)} />
        <ul className="mt-4 space-y-1">
          {found.map((item, order) => (
            <motion.li key={item.email} layout="position" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: order * 0.04 }}>
              <button type="button" aria-expanded={picked === item.email} onClick={() => setPicked(item.email)} className={`flex w-full cursor-pointer items-center gap-4 rounded-2xl p-3 text-left transition-colors ${press} ${focusRing} ${picked === item.email ? "bg-muted" : "hover:bg-muted"}`}>
                <Face src={item.photo} size="md" />
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-foreground">{item.name}</span><span className="block truncate text-sm text-secondary">{blocked.includes(item.email) ? "Blocked" : item.email}</span></span>
                <span className="hidden w-28 text-sm text-secondary md:block">{item.method}</span>
                <span className="hidden w-24 text-right text-sm text-secondary sm:block">{item.seen}</span>
                <ChevronRight size={18} aria-hidden="true" className={`shrink-0 text-secondary transition-transform duration-300 ${picked === item.email ? "translate-x-1" : ""}`} />
              </button>
            </motion.li>
          ))}
        </ul>
        {!found.length && <EmptyState title="Nobody by that name" description="Try part of the email address." />}
      </motion.div>
      <SidePanel id={picked} label="About this person" onClose={() => setPicked(null)}>{card}</SidePanel>
    </div>
  );
}

function Keys() {
  const [seen, setSeen] = useState([]);
  const [rolling, setRolling] = useState(null);
  const [fresh, setFresh] = useState({});
  const roll = (id) => {
    setRolling(id);
    // Ask your server for a new key here.
    setTimeout(() => {
      setFresh((keys) => ({ ...keys, [id]: `${id === "web" ? "pk" : "sk"}_sample_${Math.random().toString(36).slice(2, 14)}` }));
      setRolling(null);
    }, 1100);
  };
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {KEYS.map(({ id, title, note, value, used }, order) => {
        const key = fresh[id] ?? value;
        const shown = seen.includes(id);
        return (
          <Rise key={id} order={order} className={`${panel} flex flex-col`}>
            <span className={`grid size-14 place-items-center rounded-2xl ${order ? "bg-foreground text-background" : "bg-primary text-primary-foreground"}`}><motion.span animate={{ rotate: rolling === id ? 360 : 0 }} transition={rolling === id ? { duration: 1.1 } : { duration: 0 }}><KeyRound size={26} aria-hidden="true" /></motion.span></span>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-foreground">{title}</h2>
            <p className="mb-6 mt-2 max-w-sm text-secondary">{note}</p>
            <div className="mt-auto flex items-center gap-1 rounded-2xl bg-muted p-2 pl-4">
              <code className="min-w-0 flex-1 truncate text-sm text-foreground">{shown ? key : `${key.slice(0, 10)}${"•".repeat(12)}`}</code>
              <IconButton variant="ghost" className="rounded-full" aria-label={shown ? `Hide key ${title.toLowerCase()}` : `Show key ${title.toLowerCase()}`} onClick={() => setSeen(shown ? seen.filter((item) => item !== id) : [...seen, id])} icon={shown ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />} />
              <CopyButton value={key} size="sm" variant="ghost" />
            </div>
            <p className="mt-5 flex justify-between text-sm text-secondary"><span>Used this month</span><span className="font-semibold text-foreground"><Count value={used} />%</span></p>
            <div aria-hidden="true" className="mt-2 h-3 overflow-hidden rounded-full bg-muted"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: used / 100 }} transition={{ duration: 0.9, delay: 0.2 }} className="h-full origin-left rounded-full bg-primary" /></div>
            <Button className="mt-6 self-start rounded-full" variant="secondary" loading={rolling === id} loadingText="Making a new key" onClick={() => roll(id)}>Replace this key</Button>
            <p role="status" className="mt-2 min-h-5 text-sm text-secondary">{fresh[id] && rolling !== id ? "New key ready. The old one has stopped working." : ""}</p>
          </Rise>
        );
      })}
    </div>
  );
}

function Log() {
  const [kind, setKind] = useState("all");
  return (
    <div className={panel}>
      <Choice size="md" value={kind} onChange={setKind} options={[["all", "All"], ["in", "Let in"], ["no", "Refused"], ["set", "Settings"]]} />
      <ol className="mt-6">
        <AnimatePresence initial={false} mode="popLayout">
          {LOG.filter(([type]) => kind === "all" || kind === type).map(([type, title, text, time]) => (
            <motion.li key={title + time} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className="flex gap-4 py-3.5">
              <span aria-hidden="true" className={`mt-1.5 size-3 shrink-0 rounded-full ${{ in: "bg-primary", no: "bg-destructive", set: "bg-foreground" }[type]}`} />
              <div className="min-w-0 flex-1"><p className="font-semibold text-foreground">{title}</p><p className="mt-0.5 text-sm text-secondary">{text}</p></div>
              <time className="text-sm tabular-nums text-secondary">{time}</time>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </div>
  );
}

const TITLES = { door: ["Good morning, Noor", "The door is open and quiet."], people: ["People", "Everyone with an account."], keys: ["Keys", "What your code uses to talk to Latchkey."], log: ["Log", "What happened at the door today."] };

export default function AuthDashboard() {
  const nav = useScreens(SCREENS);
  const [screen, go] = nav;
  // Kept here, so a change is still there when you come back to the screen.
  const [shut, setShut] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [out, setOut] = useState([]);
  return (
    <>
      <style>{THEME}</style>
      <Shell brand="Latchkey" icon={DoorOpen} me={PEOPLE[0]} items={SCREENS} titles={TITLES} nav={nav} foot={<FootBar title="Fernway app" text="4,380 of 5,000 people on this plan" share={0.876} />}>
        {{ door: <Door go={go} shut={shut} setShut={setShut} />, people: <People blocked={blocked} setBlocked={setBlocked} out={out} setOut={setOut} />, keys: <Keys />, log: <Log /> }[screen]}
      </Shell>
    </>
  );
}
