"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Avatar, Button, IconButton, Input, Slider } from "@neuctra/ui";
import { CalendarClock, FileText, Footprints, House, Pause, Play, RotateCcw, Search, Signpost } from "lucide-react";
import { BigNumber, Choice, Count, EASE, Face, Flip, focusRing, Frame, heading, LineChart, panel, press, Reload, Rise, Stage, useLoading, useScreens } from "./dashboardKit";

const THEME = `
html:root { --primary: #ad1c5b; --primary-foreground: #ffffff; --lift: #a01551; --background: #fbedf3; --foreground: #2d0a1a; --secondary: #67455a; --muted: #f6dce7; --muted-foreground: #6f4b5d; --card: #ffffff; --card-foreground: #2d0a1a; --border: #e8c3d3; }
html.dark:root { --primary: #be2a6a; --lift: #ff9cc3; --background: #180810; --foreground: #ffedf4; --secondary: #d9b7c7; --muted: #3b1929; --muted-foreground: #cda9ba; --card: #27101b; --card-foreground: #ffedf4; --border: #532639; }`;

const SCREENS = [["home", "Overview", House], ["pages", "Pages", FileText], ["sources", "Sources", Signpost], ["hours", "Hours", CalendarClock]];
const TITLES = { home: ["Good evening, Jun", "A busy Sunday so far."], pages: ["Pages", "What people read and where they leave."], sources: ["Sources", "Switch one off to see what it brings."], hours: ["Hours", "When people come by. Press any block."] };
const VISITS = 4200;
const ME = "/gallery/photos/person-4.webp";
const STEPS = [["Opened the site", 100], ["Looked at a product", 62], ["Put it in the basket", 24], ["Paid", 48]]; // each is a share of the step before
const RANGES = {
  week: { data: [3100, 3380, 3250, 3620, 3900, 4480, 4200], names: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
  month: { data: [18400, 19900, 19200, 21700, 23500, 24800, 25930], names: ["Week 17", "Week 18", "Week 19", "Week 20", "Week 21", "Week 22", "Week 23"] },
};
const PAGES = [["Home page", "/", 3120, 48, 31], ["Summer shoes", "/summer", 1840, 95, 22], ["Size guide", "/sizes", 960, 142, 18], ["Delivery", "/delivery", 720, 61, 54], ["Our workshop", "/workshop", 610, 186, 35], ["Red canvas shoe", "/red-canvas", 540, 118, 27], ["Returns", "/returns", 380, 74, 63]]
  .map(([name, path, visits, seconds, left]) => ({ name, path, visits, seconds, left }));
const SORTS = { visits: ["Visits", (value) => value.toLocaleString("en-US")], seconds: ["Time", (value) => `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`], left: ["Left here", (value) => `${value}%`] };
const SOURCES = [["Search", 1720, "bg-primary"], ["Friends' links", 1010, "bg-foreground"], ["Newsletter", 680, "bg-primary/70"], ["Typed the address", 490, "bg-foreground/60"], ["Adverts", 300, "bg-primary/40"]];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const BLOCKS = ["00", "03", "06", "09", "12", "15", "18", "21"];
const PARTS = [0.01, 0.005, 0.04, 0.14, 0.185, 0.17, 0.28, 0.17]; // share of a day that falls in each block
const HEAT = RANGES.week.data.map((visits) => PARTS.map((part) => Math.round(visits * part)));
const PEAK = Math.max(...HEAT.flat());

/** Goes up and down like a real counter. Replace it with your own live number. */
function useVisitors(running) {
  const [state, setState] = useState({ now: 86, tick: 0 });
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setState(({ now, tick }) => ({ tick: tick + 1, now: Math.max(60, now + [4, -3, 6, -5, 2, 3, -4, -2][tick % 8]) })), 2000);
    return () => clearInterval(timer);
  }, [running]);
  return state.now;
}

function Overview({ rates, setRates, go }) {
  const people = (list) => list.reduce((all, rate) => [...all, Math.round((all.at(-1) ?? VISITS) * (rate / 100))], []);
  const now = people(rates);
  const usual = people(STEPS.map(([, rate]) => rate));
  const extra = now[3] - usual[3];
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Rise className={panel}>
        <div className="flex items-start justify-between gap-4"><div><h2 className={heading}>From visit to sale</h2><p className="mt-1 text-sm text-secondary">Move a slider to ask &ldquo;what if&rdquo;.</p></div><IconButton variant="ghost" className="shrink-0 rounded-full" aria-label="Back to today's numbers" disabled={rates.every((rate, step) => rate === STEPS[step][1])} onClick={() => setRates(STEPS.map(([, rate]) => rate))} icon={<RotateCcw size={18} aria-hidden="true" />} /></div>
        <ol className="mt-5 space-y-3">
          {STEPS.map(([name], step) => (
            <li key={name} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[9.5rem_minmax(0,1fr)_3.5rem]">
              <span className="text-sm font-semibold text-foreground">{name}</span>
              <span aria-hidden="true" className="col-span-2 h-9 overflow-hidden rounded-full bg-muted max-sm:order-last sm:col-span-1"><motion.span initial={{ width: 0 }} animate={{ width: `${Math.max(4, (now[step] / VISITS) * 100)}%` }} transition={{ duration: 0.7, ease: EASE }} className={`block h-full rounded-full ${step === 3 ? "bg-foreground" : "bg-primary"}`} /></span>
              <span className="text-right font-bold text-foreground"><Count value={now[step]} /></span>
            </li>
          ))}
        </ol>
        <div className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-3">{[1, 2, 3].map((step) => <Slider key={step} label={["", "Look", "Basket", "Pay"][step]} showValue min={5} max={95} step={1} value={rates[step]} formatValue={(value) => `${value}%`} onChange={(value) => setRates(rates.map((rate, index) => (index === step ? value : rate)))} />)}</div>
        <p aria-live="polite" className="mt-5 text-sm font-semibold text-foreground">{extra ? `${Math.abs(extra)} ${extra > 0 ? "more" : "fewer"} sales than today.` : "These are today's numbers."}</p>
      </Rise>
      <Rise order={1} className={`${panel} flex flex-col`}>
        <h2 className={heading}>Most read today</h2>
        <ol className="mb-4 mt-4 space-y-4">{PAGES.slice(0, 6).map(({ name, visits }, index) => <li key={name}><p className="flex justify-between text-sm font-semibold text-foreground"><span>{name}</span><span className="tabular-nums">{visits.toLocaleString("en-US")}</span></p><div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: visits / PAGES[0].visits }} transition={{ duration: 0.8, delay: 0.3 + index * 0.08 }} className="h-full origin-left rounded-full bg-primary" /></div></li>)}</ol>
        <Button variant="secondary" fullWidth className="mt-auto rounded-full" onClick={() => go("pages")}>See every page</Button>
      </Rise>
    </div>
  );
}

function Pages() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("visits");
  const most = Math.max(...PAGES.map((page) => page[sort]));
  const shown = PAGES.filter(({ name, path }) => `${name} ${path}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => b[sort] - a[sort]);
  return (
    <div className={panel}>
      <div className="flex flex-wrap items-center gap-3"><div className="min-w-56 flex-1"><Input type="search" label="Search pages" labelClassName="sr-only" placeholder="Page name or address" prefixIcon={Search} value={query} onChange={(event) => setQuery(event.target.value)} /></div><Choice size="md" value={sort} onChange={setSort} options={Object.entries(SORTS).map(([id, [label]]) => [id, label])} /></div>
      <ol className="mt-5 space-y-2">
        {shown.map((page) => (
          <motion.li key={page.path} layout transition={{ type: "spring", stiffness: 340, damping: 34 }} className="relative isolate overflow-hidden rounded-3xl bg-background">
            <motion.span aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: page[sort] / most }} transition={{ duration: 0.6, ease: EASE }} className="absolute inset-0 -z-10 origin-left bg-muted" />
            <div className="flex items-center gap-4 px-5 py-4"><p className="min-w-0 flex-1"><span className="block truncate font-bold text-foreground">{page.name}</span><span className="block truncate text-sm text-secondary">{page.path}</span></p>
              <dl className="flex gap-5 text-right">{Object.entries(SORTS).map(([id, [label, format]]) => <div key={id} className={`w-16 ${sort === id ? "" : "max-md:hidden"}`}><dt className="text-xs text-secondary">{label}</dt><dd className={`tabular-nums text-foreground ${sort === id ? "text-lg font-extrabold" : "text-sm font-semibold leading-7"}`}>{format(page[id])}</dd></div>)}</dl></div>
          </motion.li>
        ))}
      </ol>
      {!shown.length && <p className="p-8 text-center text-secondary">No page matches that.</p>}
    </div>
  );
}

function Sources({ off, setOff }) {
  const on = SOURCES.filter(([name]) => !off.includes(name));
  const total = on.reduce((sum, [, count]) => sum + count, 0);
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Rise className={panel}>
        <div aria-hidden="true" className="flex h-40 gap-1.5 sm:h-56">{SOURCES.map(([name, count, look], index) => <motion.span key={name} initial={{ flexGrow: 0 }} animate={{ flexGrow: off.includes(name) ? 0 : count, opacity: off.includes(name) ? 0 : 1 }} transition={{ duration: 0.6, delay: index * 0.03, ease: EASE }} className={`basis-0 rounded-3xl ${look}`} />)}</div>
        <ul className="mt-6 space-y-1">{SOURCES.map(([name, count, look]) => <li key={name} className="flex items-center gap-4 py-1"><span aria-hidden="true" className={`size-4 rounded-full ${look}`} /><span className="flex-1 font-semibold text-foreground">{name}</span><span className="tabular-nums text-secondary">{off.includes(name) || !total ? "0%" : `${Math.round((count / total) * 100)}%`}</span><Flip label={`Count ${name}`} on={!off.includes(name)} onChange={() => setOff(off.includes(name) ? off.filter((item) => item !== name) : [...off, name])} /></li>)}</ul>
      </Rise>
      <BigNumber ink title="Visits from these" value={total} note={off.length ? `${(VISITS - total).toLocaleString("en-US")} visits fewer without ${off.length === 1 ? off[0].toLowerCase() : `${off.length} sources`}.` : "All five sources are counted."} facts={[["Biggest", on[0]?.[0] ?? "None"], ["Sources", on.length]]} />
    </div>
  );
}

function Hours() {
  const [[day, block], setPicked] = useState([5, 6]);
  const until = String((Number(BLOCKS[block]) + 3) % 24).padStart(2, "0");
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Rise className={`${panel} max-sm:p-3`}>
        <div className="grid grid-cols-[2.2rem_repeat(8,minmax(0,1fr))] gap-1 sm:grid-cols-[3rem_repeat(8,minmax(0,1fr))] sm:gap-2">
          <span />{BLOCKS.map((hour) => <span key={hour} aria-hidden="true" className="text-center text-xs font-semibold text-secondary">{hour}</span>)}
          {HEAT.map((row, y) => [
            <span key={DAYS[y]} aria-hidden="true" className="self-center text-sm font-semibold text-foreground">{DAYS[y]}</span>,
            ...row.map((count, x) => {
              const here = y === day && x === block;
              return <motion.button key={`${y}-${x}`} type="button" aria-label={`${DAYS[y]} from ${BLOCKS[x]}:00, ${count} visits`} aria-pressed={here} onClick={() => setPicked([y, x])} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: (x + y) * 0.025 }} className={`relative aspect-square cursor-pointer overflow-hidden rounded-xl bg-muted sm:aspect-[5/4] sm:rounded-2xl ${focusRing}`}><span aria-hidden="true" style={{ opacity: 0.08 + (count / PEAK) * 0.92 }} className="absolute inset-0 bg-primary" />{here && <motion.span layoutId="hour" aria-hidden="true" className="absolute inset-0 rounded-xl border-4 border-foreground sm:rounded-2xl" />}</motion.button>;
            }),
          ])}
        </div>
      </Rise>
      <BigNumber ink title={`${DAYS[day]}, ${BLOCKS[block]}:00 to ${until}:00`} value={HEAT[day][block]} note={HEAT[day][block] === PEAK ? "The busiest time of the week. Send your newsletter just before." : HEAT[day][block] < 60 ? "Very quiet. A good time for repairs on the site." : `${Math.round((HEAT[day][block] / PEAK) * 100)}% of the busiest time.`} facts={[["Whole day", RANGES.week.data[day].toLocaleString("en-US")], ["Busiest", `${BLOCKS[HEAT[day].indexOf(Math.max(...HEAT[day]))]}:00`]]} />
    </div>
  );
}

/** A menu item that also tells you its number. */
function Tile({ item: [id, name, Icon], figure, note, on, onClick }) {
  return (
    <button type="button" aria-current={on ? "page" : undefined} aria-label={name} title={name} onClick={onClick} className={`relative isolate flex w-40 shrink-0 snap-start cursor-pointer flex-col rounded-3xl p-4 text-left transition-colors duration-300 lg:w-full ${press} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${on ? "text-[#2d0a1a]" : "bg-white/10 text-white hover:bg-white/15"}`}>
      {on && <motion.span layoutId="tile" aria-hidden="true" transition={{ type: "spring", stiffness: 380, damping: 36 }} className="absolute inset-0 -z-10 rounded-3xl bg-white" />}
      <span className="flex items-center justify-between text-sm font-semibold">{name}<Icon size={18} aria-hidden="true" /></span>
      <span aria-hidden="true" className="mt-3 block text-2xl font-extrabold tracking-tight tabular-nums lg:text-3xl">{figure}</span><span aria-hidden="true" className="block truncate text-sm">{note}</span>
    </button>
  );
}

// The chart sits on the colour band, so its own colours turn white there.
const ON_BAND = { "--color-primary": "#ffffff", "--color-foreground": "#ffffff", "--color-secondary": "#ffffff", "--color-muted-foreground": "#ffffff", "--color-card": "var(--primary)" };

export default function AnalyticsDashboard() {
  const nav = useScreens(SCREENS);
  const [screen, go] = nav;
  const [loading, reload] = useLoading();
  const [running, setRunning] = useState(true);
  const visitors = useVisitors(running);
  const [range, setRange] = useState("week");
  const [rates, setRates] = useState(STEPS.map(([, rate]) => rate));
  const [off, setOff] = useState([]);
  const figures = { home: [visitors, "here right now"], pages: [PAGES[0].visits.toLocaleString("en-US"), "visits to the home page"], sources: [`${SOURCES.length - off.length} of ${SOURCES.length}`, "sources counted"], hours: ["18:00", "is the busiest time"] };
  return (
    <>
      <style>{THEME}</style>
      <Frame className="min-h-dvh bg-background lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside aria-label="Footfall" className="contents lg:block lg:bg-[#2d0a1a]">
          <div className="contents lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:p-4">
            <div className="flex items-center justify-between bg-[#2d0a1a] px-5 pb-2 pt-5 text-white lg:p-2 lg:pb-6"><p className="flex items-center gap-3 text-xl font-extrabold tracking-tight"><Footprints size={26} aria-hidden="true" />Footfall</p><span className="lg:hidden"><Avatar src={ME} alt="Jun Takeda" size="sm" /></span></div>
            <motion.nav layoutScroll aria-label="Main" className="sticky top-0 z-40 flex snap-x scroll-px-4 gap-2 overflow-x-auto bg-[#2d0a1a] px-4 py-3 [scrollbar-width:none] lg:static lg:flex-col lg:gap-2.5 lg:overflow-visible lg:p-0">{SCREENS.map((item) => <Tile key={item[0]} item={item} figure={figures[item[0]][0]} note={figures[item[0]][1]} on={screen === item[0]} onClick={(event) => { go(item[0]); event.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }} />)}</motion.nav>
            <div className="mt-auto hidden items-center gap-3 p-2 pt-6 text-sm text-white lg:flex"><Face src={ME} size="md" /><p><b className="block">Jun Takeda</b>Shop website</p></div>
          </div>
        </aside>
        <main className="min-w-0 overflow-x-clip">
          <div style={ON_BAND} className="rounded-b-[2rem] bg-(--primary) px-5 pb-24 pt-7 text-white sm:px-8 lg:rounded-none lg:rounded-bl-[2.5rem] lg:pt-8">
            <header className="flex items-center gap-4"><div className="flex-1"><h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{TITLES[screen][0]}</h1><p className="mt-1.5">{TITLES[screen][1]}</p></div>
              <button type="button" aria-label={running ? "Pause live count" : "Resume live count"} onClick={() => setRunning(!running)} className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-[#2d0a1a] ${press} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}>{running ? <Pause size={17} fill="currentColor" aria-hidden="true" /> : <Play size={17} fill="currentColor" aria-hidden="true" />}</button>
              <Reload loading={loading} onClick={reload} className="bg-white! text-[#2d0a1a]!" />
            </header>
            {screen === "home" && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative mt-7"><div className="absolute right-0 top-0 z-10 flex gap-1 rounded-full bg-black/20 p-1">{[["week", "Days"], ["month", "Weeks"]].map(([id, name]) => <button key={id} type="button" aria-pressed={range === id} onClick={() => setRange(id)} className={`h-9 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-white ${range === id ? "bg-white text-[#2d0a1a]" : ""}`}>{name}</button>)}</div><LineChart label="Visits over time" {...RANGES[range]} /></motion.div>}
          </div>
          <div className="relative -mt-14 px-4 pb-10 sm:px-8">
            <Stage loading={loading} nav={nav} blocks={[[420, 4], [420, 2]]}>
              {{ home: <Overview rates={rates} setRates={setRates} go={go} />, pages: <Pages />, sources: <Sources off={off} setOff={setOff} />, hours: <Hours /> }[screen]}
            </Stage>
          </div>
        </main>
      </Frame>
    </>
  );
}
