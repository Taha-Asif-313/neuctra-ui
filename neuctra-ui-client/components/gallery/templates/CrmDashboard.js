"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar, Button, IconButton, Input } from "@neuctra/ui";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Handshake, House, Kanban, Mail, Phone, Plus, Search, Users, MessageCircle } from "lucide-react";
import { ChatList, ChatRoom, useChat } from "./DashboardMessages";
import { Choice, Count, EASE, euro, Face, focusRing, Frame, heading, LineChart, NavButtons, press, Reload, Rise, Stage, useLoading, useScreens, useWide } from "./dashboardKit";

const THEME = `
html:root { --primary: #6431cc; --primary-foreground: #ffffff; --lift: #5a29c4; --background: #f2edfc; --foreground: #1a0d38; --secondary: #55496f; --muted: #e8dffa; --muted-foreground: #5c4f78; --card: #ffffff; --card-foreground: #1a0d38; --border: #d5c7f0; }
html.dark:root { --primary: #7443e0; --lift: #c6adff; --background: #0f0920; --foreground: #f4efff; --secondary: #c2b6dd; --muted: #2c2050; --muted-foreground: #b4a7d3; --card: #1c1236; --card-foreground: #f4efff; --border: #3e2e68; }`;

const SCREENS = [["today", "Today", House], ["deals", "Deals", Kanban], ["people", "People", Users], ["chat", "Messages", MessageCircle], ["week", "Week", CalendarDays]];
const TITLES = { chat: ["Messages", "Three people wrote to you."], today: ["Good morning, Theo", "Four people are waiting to hear from you."], deals: ["Deals", "Move a card when something changes."], people: ["People", "Who you know, and what you last talked about."], week: ["Your week", "Press a free hour to keep it for yourself."] };
const THREADS = [
  { who: "Jun Takeda", photo: "/gallery/photos/person-4.webp", wants: "Asked for a plan for ten shops", messages: [["them", "We may open more shops this autumn. What would ten look like?"], ["me", "Good news! I will put a plan together."], ["them", "Could I have it before Thursday?"]], reply: "Thursday morning is fine. Talk soon." },
  { who: "Ines Duarte", photo: "/gallery/photos/person-6.webp", wants: "Question about delivery", messages: [["me", "The offer is in your inbox."], ["them", "Thanks. Is delivery before the summer market possible?"]], reply: "Then we have a deal. Send me the papers." },
  { who: "Oskar Nilsen", photo: "/gallery/photos/person-5.webp", wants: "Offer runs out on Friday", messages: [["me", "A short reminder: the offer ends on Friday."], ["them", "I still have to ask my partner. Can I have one more week?"]], reply: "Thank you, that helps a lot." },
];
const STAGES = ["New", "Talking", "Offer sent", "Won"];
const DEALS = [
  [1, "Fernway", "Noor Haddad", 1, 8400, 0], [2, "Osei Studio", "Amara Osei", 3, 5200, 0], [3, "Brandt & Co", "Lena Brandt", 3, 3100, 1],
  [4, "Takeda Foods", "Jun Takeda", 4, 14500, 1], [5, "Whitlock Farms", "Sam Whitlock", 6, 6800, 0], [6, "Duarte Ceramics", "Ines Duarte", 6, 9200, 2],
  [7, "Hill St Bakery", "Oskar Nilsen", 5, 4600, 2], [8, "Adler Law", "Ruth Adler", 1, 12000, 3], [9, "Porto Rowing", "Ivo Costa", 4, 7300, 3],
].map(([id, company, who, photo, value, stage]) => ({ id, company, who, value, stage, photo: `/gallery/photos/person-${photo}.webp` }));
const CALLS = [["Jun Takeda", "Wants to see the plan for ten shops", "09:30"], ["Ines Duarte", "Has the offer, asked about delivery", "11:00"], ["Lena Brandt", "Wants to go through the price again", "14:15"], ["Oskar Nilsen", "Offer runs out on Friday", "16:00"]];
const NOTES = { "Noor Haddad": ["Prefers email. Never on Mondays."], "Jun Takeda": ["Opening two more shops in autumn.", "Met at the food fair in May."], "Ines Duarte": ["Delivery has to be before the summer market."], "Ruth Adler": ["Signed. Happy to be asked for a reference."] };
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16];
const MEETINGS = { "0-10": "Takeda Foods", "0-14": "Brandt & Co", "1-9": "Team breakfast", "1-13": "Duarte Ceramics", "2-11": "Fernway", "2-15": "Whitlock Farms", "3-10": "Hill St Bakery", "3-14": "Osei Studio", "4-12": "Lunch with Ruth" };
const GOAL = 30000;
const flat = "rounded-[1.75rem] bg-background p-5 sm:p-7";
const sum = (deals) => deals.reduce((total, deal) => total + deal.value, 0);

function Today({ deals, go }) {
  const open = deals.filter(({ stage }) => stage < 3);
  const won = sum(deals.filter(({ stage }) => stage === 3));
  const most = Math.max(...STAGES.map((_, stage) => sum(deals.filter((deal) => deal.stage === stage))), 1);
  return (
    <div className="space-y-4">
      <Rise className={flat}>
        <h2 className={heading}>Where the money is</h2><p className="mt-1 text-sm text-secondary">Every face is a deal. Press a column.</p>
        <ul className="mt-6 grid grid-cols-4 gap-2 sm:gap-4">
          {STAGES.map((name, stage) => {
            const here = deals.filter((deal) => deal.stage === stage);
            return (
              <li key={name}>
                <button type="button" onClick={() => go("deals")} className={`block w-full cursor-pointer rounded-3xl text-left ${press} ${focusRing}`}>
                  <span className="flex h-64 flex-col justify-end overflow-hidden rounded-3xl bg-muted">
                    <motion.span initial={{ height: 0 }} animate={{ height: `${Math.max(24, (sum(here) / most) * 100)}%` }} transition={{ duration: 0.9, delay: 0.1 + stage * 0.08, ease: EASE }} className={`flex flex-col items-center justify-end -space-y-2 overflow-hidden rounded-3xl pb-3 sm:flex-row sm:items-end sm:justify-start sm:-space-x-2 sm:space-y-0 sm:pl-4 ${stage === 3 ? "bg-foreground" : "bg-primary"}`}>{here.map(({ id, photo }) => <Face key={id} src={photo} size="md" />)}</motion.span>
                  </span>
                  <span className="mt-3 block text-xs font-semibold text-secondary sm:text-sm">{name}</span><span className="block text-sm font-extrabold text-foreground sm:text-xl"><Count value={sum(here)} format={euro} /></span>
                </button>
              </li>
            );
          })}
        </ul>
      </Rise>
      <Rise order={1} className="grid items-center gap-x-10 gap-y-5 rounded-[1.75rem] bg-primary p-6 text-primary-foreground sm:grid-cols-[auto_minmax(0,1fr)] sm:p-7">
        <div><h2 className="text-sm font-semibold">Won this month</h2><p className="mt-1 text-4xl font-extrabold tracking-tighter sm:text-5xl"><Count value={won} format={euro} /></p></div>
        <div><div aria-hidden="true" className="h-4 overflow-hidden rounded-full bg-black/20"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: Math.min(1, won / GOAL) }} transition={{ duration: 0.9, ease: EASE }} className="h-full origin-left rounded-full bg-white" /></div><p aria-live="polite" className="mt-3 flex flex-wrap justify-between gap-x-6 text-sm"><span>{won >= GOAL ? "You are past your goal." : `${euro(GOAL - won)} to go until your goal.`}</span><span>{open.length} open deals worth {euro(sum(open))}</span></p></div>
      </Rise>
      <Rise order={2} className={flat}><h2 className={`${heading} mb-5`}>Won, month by month</h2><LineChart label="Money won by month" format={euro} data={[11200, 14800, 13100, 18600, 17200, 22400, 20900, won]} names={["November", "December", "January", "February", "March", "April", "May", "June"]} /></Rise>
    </div>
  );
}

function Calls({ called, setCalled }) {
  const left = CALLS.filter(([who]) => !called.includes(who));
  return (
    <>
      <h2 className={heading}>Call today</h2>
      <ul className="mt-4">
        <AnimatePresence initial={false}>
          {left.map(([who, why, time]) => (
            <motion.li key={who} exit={{ opacity: 0, x: 60, height: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden pb-3">
              <div className="rounded-3xl bg-card p-4"><p className="flex items-center gap-3 text-sm font-bold text-foreground"><Face src={DEALS.find((deal) => deal.who === who).photo} size="md" /><span className="flex-1">{who}</span><span className="tabular-nums text-secondary">{time}</span></p><div className="mt-3 flex items-end gap-3"><p className="flex-1 text-sm text-secondary">{why}</p><IconButton className="shrink-0 rounded-full text-primary-foreground!" aria-label={`Called ${who}`} onClick={() => setCalled([...called, who])} icon={<Check size={18} aria-hidden="true" />} /></div></div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!left.length && <p role="status" className="rounded-3xl bg-card p-5 text-secondary">All called. Nice work.</p>}
    </>
  );
}

function Deals({ deals, onMove }) {
  const wide = useWide("(min-width: 80rem)");
  const [over, setOver] = useState(null);
  const columnAt = (event) => {
    const column = document.elementsFromPoint(event.clientX, event.clientY).find((element) => element.dataset.stage);
    return column ? Number(column.dataset.stage) : null;
  };
  return (
    <ol tabIndex={0} aria-label="Deals by stage" className={`-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-8 sm:px-8 xl:mx-0 xl:grid xl:grid-cols-4 xl:overflow-visible xl:px-0 ${focusRing}`}>
      {STAGES.map((name, stage) => {
        const here = deals.filter((deal) => deal.stage === stage);
        return (
          <li key={name} data-stage={stage} className={`w-[78vw] max-w-80 shrink-0 snap-center rounded-[1.75rem] p-3 transition-colors duration-300 xl:min-h-[34rem] xl:w-auto xl:max-w-none ${over === stage ? "bg-border" : "bg-muted"}`}>
            <h2 className="flex justify-between px-2 py-2 font-bold text-foreground">{name}<span className="tabular-nums">{euro(sum(here))}</span></h2>
            <ul className="mt-2 space-y-2">
              {here.map(({ id, company, who, photo, value }) => (
                <motion.li key={id} layoutId={`deal-${id}`} drag={wide} dragSnapToOrigin whileDrag={{ scale: 1.04, rotate: -2, zIndex: 30 }} onDrag={(event) => setOver(columnAt(event))} onDragEnd={(event) => { const next = columnAt(event); setOver(null); if (next !== null && next !== stage) onMove(id, next); }} transition={{ type: "spring", stiffness: 340, damping: 32 }} className={`relative rounded-3xl p-4 ${stage === 3 ? "bg-foreground text-background" : "bg-card text-foreground"} ${wide ? "cursor-grab active:cursor-grabbing" : ""}`}>
                  <div className="flex items-center gap-3"><Face src={photo} size="sm" /><p className="min-w-0 text-sm"><span className="block truncate font-bold">{company}</span><span className="block truncate">{who}</span></p></div>
                  <div className="mt-4 flex items-center justify-between"><p className="text-xl font-extrabold tracking-tight">{euro(value)}</p>
                    <div className="flex">{[[-1, ArrowLeft], [1, ArrowRight]].map(([step, Icon]) => STAGES[stage + step] && <button key={step} type="button" aria-label={`Move ${company} to ${STAGES[stage + step]}`} onClick={() => onMove(id, stage + step)} className="grid size-9 cursor-pointer place-items-center rounded-full transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-current"><Icon size={17} aria-hidden="true" /></button>)}</div>
                  </div>
                </motion.li>
              ))}
            </ul>
            {!here.length && <p className="p-6 text-center text-sm text-secondary">Nothing here yet.</p>}
          </li>
        );
      })}
    </ol>
  );
}

function PeopleList({ deals, picked, reading, onPick }) {
  const [query, setQuery] = useState("");
  const found = deals.filter(({ who, company }) => `${who} ${company}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className={reading ? "max-lg:hidden" : ""}>
      <Input type="search" label="Search people" labelClassName="sr-only" placeholder="Name or company" prefixIcon={Search} value={query} onChange={(event) => setQuery(event.target.value)} />
      <ul className="mt-4 space-y-1">
        {found.map(({ id, who, company, photo }) => (
          <motion.li key={id} layout="position">
            <button type="button" aria-pressed={picked === id} onClick={() => onPick(id)} className={`relative isolate flex w-full cursor-pointer items-center gap-3 rounded-3xl p-2.5 text-left text-foreground transition-colors duration-300 hover:bg-card ${press} ${focusRing} ${picked === id ? "lg:text-primary-foreground" : ""}`}>
              {picked === id && <motion.span layoutId="person" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 -z-10 rounded-3xl bg-primary max-lg:hidden" />}
              <Face src={photo} size="md" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{who}</span><span className="block truncate text-sm">{company}</span></span>
            </button>
          </motion.li>
        ))}
      </ul>
      {!found.length && <p className="p-8 text-center text-secondary">Nobody by that name.</p>}
    </div>
  );
}

function Person({ person, reading, onBack, notes, setNotes, onMove }) {
  const [draft, setDraft] = useState("");
  const meeting = Object.entries(MEETINGS).find(([, name]) => name === person.company)?.[0].split("-");
  const add = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setNotes({ ...notes, [person.who]: [draft.trim(), ...(notes[person.who] ?? [])] });
    setDraft("");
  };
  return (
    <motion.article key={person.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className={`space-y-4 ${reading ? "" : "max-lg:hidden"}`}>
      <Button variant="ghost" className="rounded-full lg:hidden" iconBefore={<ArrowLeft size={18} aria-hidden="true" />} onClick={onBack}>Everyone</Button>
      <div className="flex flex-col gap-6 rounded-[1.75rem] bg-background p-5 sm:flex-row sm:items-center sm:p-7">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={person.photo} alt="" width={400} height={400} className="size-28 rounded-[2rem] object-cover sm:size-36" />
        <div className="flex-1"><h2 className="text-3xl font-extrabold tracking-tight text-foreground">{person.who}</h2><p className="mt-1 text-secondary">{person.company}</p>
          <div className="mt-5 flex gap-2"><a href="tel:+000" className={`flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground ${press} ${focusRing}`}><Phone size={16} aria-hidden="true" />Call</a><a href="mailto:hello@example.com" className={`flex h-11 items-center justify-center gap-2 rounded-full bg-card px-6 font-semibold text-foreground ${press} ${focusRing}`}><Mail size={16} aria-hidden="true" />Write</a></div>
        </div>
      </div>
      <section aria-label="Deal" className={flat}>
        <div className="flex items-baseline justify-between gap-4"><h3 className={heading}>The deal</h3><p className="text-3xl font-extrabold tracking-tight text-foreground">{euro(person.value)}</p></div>
        <div role="group" aria-label="Stage" className="mt-5 grid grid-cols-4 gap-1.5 sm:gap-2">{STAGES.map((name, stage) => <button key={name} type="button" aria-pressed={person.stage === stage} onClick={() => onMove(person.id, stage)} className={`min-h-12 cursor-pointer rounded-2xl px-1 text-xs font-bold transition-colors duration-500 sm:text-sm ${press} ${focusRing} ${stage > person.stage ? "bg-muted text-foreground" : person.stage === 3 ? "bg-foreground text-background" : "bg-primary text-primary-foreground"}`}>{name}</button>)}</div>
        <p className="mt-4 text-sm text-secondary">{meeting ? `You meet on ${DAYS[meeting[0]]} at ${meeting[1].padStart(2, "0")}:00.` : "No meeting this week."}</p>
      </section>
      <section aria-label="Notes" className={flat}>
        <h3 className={heading}>Notes</h3>
        <form onSubmit={add} className="mt-4 flex items-end gap-2"><div className="flex-1"><Input label="New note" labelClassName="sr-only" placeholder="What did you talk about?" value={draft} onChange={(event) => setDraft(event.target.value)} /></div><IconButton type="submit" className="shrink-0 rounded-full text-primary-foreground!" aria-label="Add note" disabled={!draft.trim()} icon={<Plus size={18} aria-hidden="true" />} /></form>
        <ul className="mt-3 space-y-2"><AnimatePresence initial={false}>{(notes[person.who] ?? []).map((note, index, all) => <motion.li key={all.length - index} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden"><p className="rounded-2xl bg-card px-4 py-3 text-sm leading-6 text-foreground">{note}</p></motion.li>)}</AnimatePresence></ul>
      </section>
    </motion.article>
  );
}

/** This week's meetings in order, for the second sidebar. */
function NextUp({ kept }) {
  return (
    <>
      <h2 className={heading}>This week</h2><p className="mt-1 text-sm text-secondary">{Object.keys(MEETINGS).length} meetings, {kept.length} {kept.length === 1 ? "hour" : "hours"} for you</p>
      {DAYS.map((name, day) => <section key={name} className="mt-5"><h3 className="text-sm font-bold text-foreground">{name}</h3><ul className="mt-2 space-y-1.5">{Object.entries(MEETINGS).filter(([slot]) => slot[0] === String(day)).map(([slot, what]) => <li key={slot} className="flex gap-3 rounded-2xl bg-card px-4 py-2.5 text-sm text-foreground"><span className="tabular-nums text-secondary">{slot.slice(2).padStart(2, "0")}:00</span><span className="truncate font-semibold">{what}</span></li>)}</ul></section>)}
    </>
  );
}

function Week({ kept, setKept }) {
  const [day, setDay] = useState("0");
  return (
    <div className={flat}>
      <div className="mb-5 md:hidden"><Choice size="md" value={day} onChange={setDay} options={DAYS.map((name, index) => [String(index), name])} /></div>
      <div className="grid gap-2 md:grid-cols-5">
        {DAYS.map((name, index) => (
          <section key={name} aria-label={name} className={Number(day) === index ? "" : "max-md:hidden"}>
            <h2 className="mb-3 hidden text-center font-bold text-foreground md:block">{name}</h2>
            <ul className="space-y-2">
              {HOURS.map((hour) => {
                const slot = `${index}-${hour}`;
                const meeting = MEETINGS[slot];
                const mine = kept.includes(slot);
                const time = `${String(hour).padStart(2, "0")}:00`;
                if (meeting) return <li key={slot} className="flex h-16 flex-col justify-center rounded-2xl bg-primary px-3 text-primary-foreground"><span className="text-xs">{time}</span><span className="truncate text-sm font-bold">{meeting}</span></li>;
                return (
                  <li key={slot}>
                    <button type="button" aria-pressed={mine} aria-label={`${name} ${time}, ${mine ? "kept for you" : "free"}`} onClick={() => setKept(mine ? kept.filter((item) => item !== slot) : [...kept, slot])} className={`relative isolate flex h-16 w-full cursor-pointer flex-col justify-center overflow-hidden rounded-2xl bg-card px-3 text-left transition-colors duration-300 ${press} ${focusRing} ${mine ? "text-background" : "text-foreground"}`}>
                      <motion.span aria-hidden="true" initial={false} animate={{ scaleY: mine ? 1 : 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0 -z-10 origin-bottom bg-foreground" />
                      <span className="text-xs">{time}</span><span className="text-sm font-bold">{mine ? "Just you" : "Free"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export default function CrmDashboard() {
  const nav = useScreens(SCREENS);
  const [screen, go] = nav;
  const [loading, reload] = useLoading();
  const chat = useChat(THREADS);
  const [person, setPerson] = useState({ id: DEALS[3].id, reading: false });
  const [deals, setDeals] = useState(DEALS);
  const [called, setCalled] = useState([]);
  const [notes, setNotes] = useState(NOTES);
  const [kept, setKept] = useState(["2-9"]);
  const move = (id, stage) => setDeals((list) => list.map((deal) => (deal.id === id ? { ...deal, stage } : deal)));
  const won = sum(deals.filter(({ stage }) => stage === 3));
  const waiting = CALLS.length - called.length;
  const titles = { ...TITLES, today: [TITLES.today[0], waiting ? `${waiting} ${waiting === 1 ? "person is" : "people are"} waiting to hear from you.` : "Nobody is waiting for you."] };
  const wide = useWide("(min-width: 64rem)");
  // The second sidebar changes with the screen. The board needs the room, so it has none.
  const pane = {
    today: <Calls called={called} setCalled={setCalled} />,
    people: <PeopleList deals={deals} picked={person.id} reading={person.reading} onPick={(id) => setPerson({ id, reading: true })} />,
    chat: <ChatList chat={chat} look="bg-muted lg:bg-card" />,
    week: <NextUp kept={kept} />,
  }[screen];
  const reading = (screen === "people" && person.reading) || (screen === "chat" && chat.reading);
  return (
    <>
      <style>{THEME}</style>
      <Frame className={`min-h-dvh bg-card lg:grid ${pane ? "lg:grid-cols-[6rem_19rem_minmax(0,1fr)]" : "lg:grid-cols-[6rem_minmax(0,1fr)]"}`}>
        <aside aria-label="Handshake" className="hidden bg-primary lg:block">
          <div className="sticky top-0 flex h-dvh flex-col items-center gap-6 py-5 text-primary-foreground">
            <Handshake size={30} aria-hidden="true" />
            <NavButtons label="Main" name="rail" items={SCREENS} value={screen} onChange={go} className="flex flex-col gap-1.5" itemClass="w-20 flex-col justify-center gap-1.5 rounded-3xl py-3 text-xs font-semibold" onClass="text-[#1a0d38]" offClass="hover:bg-black/15" markClass="rounded-3xl bg-white" iconSize={22} />
            <div className="mt-auto"><Avatar src="/gallery/photos/person-2.webp" alt="Theo Lindqvist" size="md" /></div>
          </div>
        </aside>
        <header className="flex items-center justify-between px-5 pt-5 text-foreground lg:hidden"><p className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight"><Handshake size={24} aria-hidden="true" className="text-(--lift)" />Handshake</p><Avatar src="/gallery/photos/person-2.webp" alt="Theo Lindqvist" size="sm" /></header>
        {pane && <aside aria-label={`${titles[screen][0]}, list`} className="hidden bg-muted lg:block"><div className="sticky top-0 h-dvh overflow-y-auto p-5 pt-8"><motion.div key={screen} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: EASE }}>{wide && pane}</motion.div></div></aside>}
        <main className="min-w-0 overflow-x-clip px-4 pb-32 pt-6 sm:px-8 lg:pb-8 lg:pt-8">
          <header className={`mb-6 flex items-center justify-between gap-4 ${reading ? "max-lg:hidden" : ""}`}><div><h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{titles[screen][0]}</h1><p className="mt-1.5 text-secondary">{titles[screen][1]}</p></div><Reload loading={loading} onClick={reload} /></header>
          <Stage loading={loading} nav={nav} blocks={[[380, 6], [150, 6], [340, 6]]}>
            {!wide && ["people", "chat"].includes(screen) && pane}
            {{
              today: <Today deals={deals} go={go} />,
              deals: <Deals deals={deals} onMove={move} />,
              people: <Person key={person.id} person={deals.find(({ id }) => id === person.id)} reading={person.reading} onBack={() => setPerson({ ...person, reading: false })} notes={notes} setNotes={setNotes} onMove={move} />,
              chat: <ChatRoom chat={chat} className="bg-background p-3 sm:p-5" />,
              week: <Week kept={kept} setKept={setKept} />,
            }[screen]}
            {!wide && screen === "today" && <div className="mt-4 rounded-[1.75rem] bg-muted p-5">{pane}</div>}
          </Stage>
        </main>
        <NavButtons label="Phone" name="tabs" items={SCREENS} value={screen} onChange={go} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 bg-primary px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 lg:hidden" itemClass="flex-col justify-center gap-1 rounded-2xl py-2 text-xs font-semibold" onClass="text-[#1a0d38]" offClass="text-primary-foreground" markClass="rounded-2xl bg-white" />
      </Frame>
    </>
  );
}
