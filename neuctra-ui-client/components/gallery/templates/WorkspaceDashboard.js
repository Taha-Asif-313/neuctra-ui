"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@neuctra/ui";
import { Bell, BookOpen, Bot, Check, Clock, Component, Download, FolderKanban, Gem, History, House, KeyRound, LayoutTemplate, Lightbulb, MessagesSquare, Newspaper, Palette, Receipt, Settings, Shapes, Sparkles, Type, UsersRound } from "lucide-react";
import { AllLinks, Area, Bars, Box, Desk, Finder, Head, list, Mark, More, number, PageBody, PageTitle, person, PhoneBar, small, Stat, Tag, Theme, title, useDesk } from "./compactKit";
import { EASE, focusRing, press, Reload } from "./dashboardKit";

const PROJECTS = list(["name", "sub", "screens", "done", "changed", "status"],
  ["Corner bakery site", "Website, 6 pages", 24, 92, "2 hours ago", "In review"], ["Rowing club app", "Phone app", 31, 64, "Yesterday", "Drawing"], ["Museum guide", "Phone app", 18, 100, "Monday", "Finished"], ["Tea shop checkout", "Shop, 4 pages", 9, 35, "Monday", "Drawing"], ["Holiday cabins", "Website, 3 pages", 12, 100, "Last week", "Finished"], ["Bike repair desk", "Dashboard", 7, 20, "Last week", "Drawing"]);
const COVERS = ["bread", "lake", "vases"];
const SETS = [["Clay", ["#7a2e1d", "#c65f3f", "#f0c9b0", "#f8efe6"]], ["Harbour", ["#12304a", "#2f6f8f", "#a9d0dc", "#eef6f8"]], ["Orchard", ["#2c4a1e", "#6c8f3a", "#d5dfa5", "#f7f8ea"]], ["Plum", ["#3f1d3f", "#8a4a7d", "#e2bfd6", "#faf0f6"]]];

const GROUPS = [
  ["Workspace", [
    { id: "home", label: "Overview", text: "Friday 12 June", icon: House },
    { id: "projects", label: "Projects", text: "Everything you are drawing right now.", icon: FolderKanban, type: "table", marks: true, add: "New project", rows: PROJECTS, columns: [["screens", "Screens", "num"], ["done", "Done", "bar"], ["changed", "Changed", "text"]], stages: ["Drawing", "In review", "Finished"] },
    { id: "templates", label: "Templates", text: "Start from a page that is already half finished.", icon: LayoutTemplate, type: "cards", rows: list(["name", "text", "meta"], ["Small shop", "Shelf, product, bag and checkout.", "9 screens"], ["Booking desk", "Calendar, times and a confirmation.", "6 screens"], ["Portfolio", "Three projects and a way to get in touch.", "4 screens"], ["Sign-in set", "Sign in, join, code and new password.", "5 screens"], ["Reading app", "Library, reader and notes.", "8 screens"], ["Menu and orders", "For cafes that also deliver.", "7 screens"]) },
    { id: "parts", label: "Components", text: "Buttons, fields and other parts your projects share.", icon: Component, type: "table", add: "New component", rows: list(["name", "sub", "kinds", "used", "status"], ["Button", "Press to do something", 6, 212, "Ready"], ["Text field", "With label and hint", 4, 96, "Ready"], ["Product card", "Picture, name, price", 3, 48, "Ready"], ["Date picker", "One day or a range", 2, 11, "Draft"], ["Tab bar", "For phones", 2, 19, "Ready"], ["Price table", "Up to four plans", 1, 5, "Draft"]), columns: [["kinds", "Kinds", "num"], ["used", "Times used", "num"]], stages: ["Draft", "Ready"] },
    { id: "colours", label: "Colours", text: "Four sets that work in light and dark. Press a colour to copy it.", icon: Palette },
    { id: "type", label: "Type styles", text: "The same few sizes on every screen.", icon: Type, type: "table", add: "New style", rows: list(["name", "sub", "size", "line", "used"], ["Page title", "Semibold", 32, 38, 41], ["Section title", "Semibold", 20, 28, 87], ["Reading text", "Regular", 16, 26, 310], ["Small text", "Regular", 13, 20, 264], ["Label", "Medium", 12, 16, 198]), columns: [["size", "Size", "num"], ["line", "Line height", "num"], ["used", "Times used", "num"]] },
    { id: "keys", label: "API keys", text: "For bringing your components into code.", icon: KeyRound, type: "table", add: "New key", rows: list(["name", "sub", "used", "calls", "status"], ["Bakery build", "sw_sample_19ce", "Today", 420, "Active"], ["Rowing club", "sw_sample_7fa2", "Yesterday", 138, "Active"], ["Old laptop", "sw_sample_03d9", "In April", 0, "Switched off"]), columns: [["used", "Last used", "text"], ["calls", "Requests", "num"]], stages: ["Switched off", "Active"], bad: ["Switched off"] },
    { id: "plan", label: "Plan and usage", text: "Your credits come back on the first of each month.", icon: Gem, type: "plan", values: { plan: "Maker" }, used: [["Credits", 68, "340 of 500"], ["Projects", 60, "6 of 10"], ["Storage", 41, "4.1 of 10 GB"], ["People", 100, "4 of 4"]], plans: [["Sketch", 0, ["2 projects", "50 credits", "One person"]], ["Maker", 18, ["10 projects", "500 credits", "4 people"]], ["Studio", 49, ["Any number of projects", "2,500 credits", "20 people"]]] },
  ]],
  ["Together", [
    { id: "team", label: "Team", text: "Who is drawing with you.", icon: UsersRound, type: "table", add: "Invite someone", rows: list(["name", "sub", "role", "screens", "photo", "status"], ["Lena Brandt", "lena@example.com", "Owner", 48, person(3), "Joined"], ["Jun Takeda", "jun@example.com", "Designer", 31, person(4), "Joined"], ["Ines Duarte", "ines@example.com", "Designer", 22, person(6), "Joined"], ["Theo Lindqvist", "theo@example.com", "Developer", 0, person(2), "Invited"]), columns: [["role", "Role", "text"], ["screens", "Screens", "num"]], stages: ["Invited", "Joined"] },
    { id: "chat", label: "Comments", text: "Talk about a screen without leaving it.", icon: MessagesSquare, type: "chat", threads: [{ who: "Jun Takeda", photo: person(4), wants: "Rowing club, start screen", messages: [["them", "Should the timetable come before the weather?"], ["me", "Yes. Nobody rows by weather alone."]], reply: "Moved it up. Have a look when you can." }, { who: "Ines Duarte", photo: person(6), wants: "Bakery, order page", messages: [["them", "The bread photos are in. The rye one is dark."]], reply: "I will take that one again tomorrow morning." }] },
    { id: "news", label: "History", text: "Every change, so you can always go back.", icon: History, type: "feed", rows: list(["who", "text", "when", "photo"], ["Jun Takeda", "moved the timetable up in Rowing club app.", "09:12", person(4)], ["Ines Duarte", "added nine photos to Corner bakery site.", "08:40", person(6)], ["Lena Brandt", "finished Museum guide.", "Monday", person(3)], ["Jun Takeda", "made a new component, Tab bar.", "Monday", person(4)], ["Ines Duarte", "changed the Clay colour set.", "Last week", person(6)]) },
  ]],
  ["Explore", [
    { id: "ai", label: "Assistant", text: "How the helper should work for you.", icon: Bot, type: "settings", values: { size: "Balanced", words: "Plain and friendly", names: true, ask: true, keep: false }, sections: [["Helper", [["size", "Answers", "Quick answers use fewer credits", ["Quick", "Balanced", "Careful"]], ["words", "Tone of the text", "Used when it writes for your pages"]]], ["Rules", [["names", "Name layers for me", "So nobody meets Rectangle 48 again"], ["ask", "Ask before big changes", "Anything over ten screens"], ["keep", "Learn from my projects", "Off means nothing is kept"]]]] },
    { id: "docs", label: "Docs", text: "Short guides you can finish with one coffee.", icon: BookOpen, type: "cards", rows: list(["name", "text", "meta"], ["Your first project", "From an empty page to something you can press.", "5 minutes"], ["Shared colours", "Change one colour, see it change everywhere.", "4 minutes"], ["Hand over to code", "What a developer needs from you, and what not.", "7 minutes"], ["Work in pairs", "Two people on one screen without a mess.", "3 minutes"]) },
    { id: "blog", label: "Blog", text: "Notes from other makers.", icon: Newspaper, type: "table", rows: list(["name", "sub", "by", "minutes", "status"], ["Why our buttons got bigger", "On thumbs and buses", "Ines Duarte", 4, "New"], ["A form with three fields", "What we removed and why", "Jun Takeda", 6, "New"], ["Dark mode in an afternoon", "Start with the greys", "Lena Brandt", 8, "Read"], ["Naming colours", "Not blue-2-final", "Jun Takeda", 3, "Read"]), columns: [["by", "By", "text"], ["minutes", "Minutes", "num"]], stages: ["New", "Read"] },
  ]],
  ["Account", [
    { id: "bills", label: "Invoices", text: "One a month, always on the first.", icon: Receipt, type: "table", rows: list(["name", "sub", "amount", "date", "status"], ["June", "Maker plan", 18, "1 June", "Open"], ["May", "Maker plan", 18, "1 May", "Paid"], ["April", "Maker plan", 18, "1 April", "Paid"], ["March", "Maker plan and extra credits", 27, "1 March", "Paid"]), columns: [["amount", "Amount", "money"], ["date", "Date", "text"]], stages: ["Open", "Paid"], bad: ["Open"] },
    { id: "bell", label: "Notifications", text: "Only the ones you want.", icon: Bell, type: "cards", switches: true, rows: list(["name", "text", "meta", "on"], ["New comment", "Someone writes on one of your screens.", "By email", true], ["Ready for review", "A project waits for your yes or no.", "By email", true], ["Credits running low", "When fewer than 50 are left.", "In the app", true], ["Weekly summary", "What your team finished, every Friday.", "By email", false]) },
    { id: "settings", label: "Settings", text: "Your name, your language, your saving habits.", icon: Settings, type: "settings", values: { name: "Lena Brandt", studio: "Brandt & Co", save: true, unit: "Pixels", grid: true }, sections: [["You", [["name", "Name", "Shown on your comments"], ["studio", "Studio", "Shown on shared links"]]], ["Drawing", [["save", "Save by itself", "Every few seconds"], ["grid", "Show the grid", "Eight points wide"], ["unit", "Measure in", "Used for sizes and gaps", ["Pixels", "Points"]]]]] },
  ]],
];

const TIPS = [["Press Ctrl K anywhere", "It jumps to any page in this workspace."], ["Lock a colour set", "Locked sets cannot be changed by accident."], ["Move a project along", "Open it from the list and press the next status."]];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** The three newest projects with their covers. */
function Covers({ desk }) {
  return <ul className="grid gap-3 sm:grid-cols-3">{desk.data.projects.slice(0, 3).map(({ id, name, sub, status }, index) => <li key={id}><button type="button" onClick={() => desk.go("projects")} className={`group block w-full cursor-pointer overflow-hidden rounded-xl text-left ${focusRing}`}><span className="block overflow-hidden rounded-xl"><img src={`/gallery/photos/${COVERS[index]}.webp`} alt="" width={400} height={250} loading="lazy" className="h-28 w-full object-cover xl:h-40 transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" /></span><span className="mt-2 flex items-center justify-between gap-2"><span className="truncate font-medium">{name}</span><Tag tone={status === "Finished" ? "good" : "plain"}>{status}</Tag></span><span className={small}>{sub}</span></button></li>)}</ul>;
}

/** The greeting shows at once, before the numbers have loaded. */
function Hello({ go }) {
  return (
    <section className="relative overflow-hidden mb-3 rounded-3xl bg-primary p-5 text-primary-foreground sm:p-6">
      <motion.svg aria-hidden="true" initial={{ clipPath: "inset(0% 100% 0% 0%)" }} animate={{ clipPath: "inset(0% 0% 0% 0%)" }} transition={{ duration: 1.4, ease: EASE }} viewBox="0 0 600 200" preserveAspectRatio="none" className="absolute inset-y-0 right-0 h-full w-2/3 opacity-30 max-sm:hidden">{[0, 1, 2, 3, 4, 5].map((line) => <path key={line} d={`M${60 + line * 40} 210C${200 + line * 24} ${120 - line * 18} ${360 + line * 14} ${190 - line * 26} 610 ${30 + line * 24}`} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />)}</motion.svg>
      <div className="relative flex flex-wrap items-end justify-between gap-5"><div><h1 className="text-2xl font-semibold tracking-tight">Hello Lena, nice week so far</h1><p className="mt-1 max-w-md">One project waits for your review and three are being drawn.</p><div className="mt-4 flex gap-2"><Button size="xs" variant="secondary" className="min-h-9 rounded-full bg-card text-foreground!" onClick={() => go("projects")}>Open projects</Button><Button size="xs" variant="ghost" className="min-h-9 rounded-full text-primary-foreground! hover:bg-white/15!" onClick={() => go("templates")}>See templates</Button></div></div>
        <div className="w-full sm:w-44"><p className="flex justify-between text-xs"><span>June</span><span>Day 12 of 30</span></p><div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/25"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 0.4 }} transition={{ duration: 1, ease: EASE }} className="h-full origin-left rounded-full bg-white" /></div></div>
      </div>
    </section>
  );
}

function Home({ desk }) {
  const { go, data } = desk;
  const [tip, setTip] = useState(0);
  const [first, second] = TIPS[tip];
  const steps = [["Start a project", true, "projects"], ["Pick a colour set", true, "colours"], ["Invite your team", data.team.every(({ status }) => status === "Joined"), "team"], ["Pay the June invoice", data.bills[0]?.status !== "Open", "bills"]];
  const left = steps.filter(([, done]) => !done).length;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat order={0} icon={FolderKanban} label="Projects" value={data.projects.length} share={data.projects.length / 10} hint="10 in your plan" onClick={() => go("projects")} />
        <Stat order={1} icon={Shapes} label="Screens" value={data.projects.reduce((sum, { screens }) => sum + screens, 0)} line={[58, 63, 70, 74, 82, 91, 101]} hint="10 more this week" />
        <Stat order={2} icon={Sparkles} label="Credits left" value={160} share={0.32} hint="Back to 500 on 1 July" onClick={() => go("plan")} />
        <Stat order={3} icon={Clock} label="Hours saved" value={14} line={[1, 3, 4, 7, 9, 12, 14]} hint="Compared with May" />
      </div>
      <div className="grid gap-3 xl:grid-cols-3">
        <Box className="rounded-2xl border border-border bg-card p-4 xl:col-span-2"><Head text="340 so far in June">Credits used</Head><Area label="Credits used per day" data={[12, 20, 34, 41, 38, 6, 4, 36, 42, 39, 47, 21]} names={Array.from({ length: 12 }, (_, day) => `${day + 1} June`)} /></Box>
        <Box order={1}><Head text="Screens finished each day">This week</Head><Bars data={[2, 3, 1, 4, 0, 0, 0]} names={DAYS} height="h-40" /></Box>
        <Box className="rounded-2xl border border-border bg-card p-4 xl:col-span-2"><Head action={<More onClick={() => go("projects")} />}>Pick up where you stopped</Head><Covers desk={desk} /></Box>
        <div className="space-y-3">
          <Box order={1}><Head text={left ? `${left} still to do` : "All done"}>Get set up</Head><ul>{steps.map(([label, done, page]) => <li key={label}><button type="button" onClick={() => go(page)} className={`flex min-h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg text-left ${focusRing}`}><span aria-hidden="true" className={`grid size-5 place-items-center rounded-full ${done ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{done && <Check size={11} />}</span><span className={done ? "text-secondary" : "font-medium"}>{label}<span className="sr-only">{done ? ", done" : ", open"}</span></span></button></li>)}</ul></Box>
          <Box order={2} className="flex items-start gap-3 rounded-2xl bg-muted p-4"><Lightbulb size={16} aria-hidden="true" className="mt-0.5 shrink-0" /><div className="min-w-0 flex-1" aria-live="polite"><AnimatePresence mode="wait" initial={false}><motion.p key={tip} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}><b className="block font-semibold">{first}</b><span className="text-secondary">{second}</span></motion.p></AnimatePresence></div><button type="button" onClick={() => setTip((tip + 1) % TIPS.length)} className={`min-h-6 shrink-0 cursor-pointer rounded-full text-xs font-semibold text-(--lift) ${focusRing}`}>Next tip</button></Box>
        </div>
      </div>
    </div>
  );
}

function Colours() {
  const [copied, setCopied] = useState("");
  const copy = async (colour) => {
    try {
      await navigator.clipboard.writeText(colour);
      setCopied(colour);
    } catch {
      setCopied("");
    }
  };
  return <ul className="grid gap-3 md:grid-cols-2">{SETS.map(([name, colours], order) => <Box as="li" key={name} order={order}><Head text={colours.includes(copied) ? `${copied} copied` : "Four colours"}>{name}</Head><div className="flex h-28 gap-1.5">{colours.map((colour) => <button key={colour} type="button" aria-label={`Copy ${colour}`} onClick={() => copy(colour)} style={{ backgroundColor: colour }} className={`grid flex-1 cursor-pointer place-items-center rounded-2xl border border-border transition-[flex-grow] duration-300 hover:grow-[2] motion-reduce:transition-none ${focusRing}`}>{copied === colour && <span className="grid size-6 place-items-center rounded-full bg-foreground text-background"><Check size={13} aria-hidden="true" /></span>}</button>)}</div></Box>)}</ul>;
}

export default function WorkspaceDashboard() {
  const desk = useDesk(GROUPS);
  const { go, data, page } = desk;
  return (
    <Desk desk={desk} className="bg-background lg:flex lg:gap-4 lg:p-4">
      <Theme light={["#33415c", "#33415c", "#f3f4f7", "#161b26", "#525c70", "#e9ecf1", "#ffffff", "#dbe0e8"]} dark={["#566a93", "#b4c5ea", "#0c0e13", "#eceff5", "#a7b0c2", "#20252f", "#151920", "#2a303c"]} />
      <aside aria-label="Sidebar" className="sticky top-4 hidden h-[calc(100dvh-2rem)] w-60 shrink-0 flex-col rounded-3xl border border-border bg-card p-3 lg:flex">
        <p className="flex items-center gap-2 px-2 py-1 text-sm font-semibold"><Palette size={17} aria-hidden="true" className="text-(--lift)" />Swatchbook</p>
        <button type="button" onClick={() => go("settings")} className={`mt-3 flex cursor-pointer items-center gap-2.5 rounded-2xl bg-primary p-2.5 text-left text-primary-foreground ${press} ${focusRing}`}><Mark name="Lena Brandt" photo={person(3)} /><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{data.settings.name}</b><span className="block truncate text-xs">{data.settings.studio}</span></span><span className="rounded-full bg-card px-2 text-[11px] font-semibold leading-5 text-foreground">{data.plan.plan}</span></button>
        <div className="-mr-1.5 mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1.5"><AllLinks desk={desk} badges={{ bills: data.bills.filter(({ status }) => status === "Open").length, blog: data.blog.filter(({ status }) => status === "New").length }} /></div>
      </aside>
      <div className="mx-auto min-w-0 max-w-7xl flex-1">
        <header className="sticky top-0 z-30 flex items-center gap-2 bg-background p-3 lg:top-4 lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-2">
          <p className={`flex-1 truncate lg:hidden ${title}`}>Swatchbook</p><Finder desk={desk} className="max-sm:hidden sm:w-52 lg:mr-auto lg:w-72" /><button type="button" onClick={() => go("plan")} className={`flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-muted px-3 text-xs font-semibold ${focusRing}`}><Gem size={12} aria-hidden="true" />{number(160)} credits</button><Reload loading={desk.loading} onClick={desk.reload} className="size-8! [&_svg]:size-3.5" />
        </header>
        <main className="p-3 pb-28 lg:px-1 lg:pb-4 lg:pt-5">{page.id === "home" ? <Hello go={go} /> : <PageTitle desk={desk}>{page.id === "bills" && <span className={`flex items-center gap-1.5 ${small}`}><Download size={13} aria-hidden="true" />Sent to your inbox as well</span>}</PageTitle>}<PageBody desk={desk} views={{ home: <Home desk={desk} />, colours: <Colours /> }} /></main>
      </div>
      <PhoneBar desk={desk} ids={["home", "projects", "colours", "chat"]} shape="dock" />
    </Desk>
  );
}
