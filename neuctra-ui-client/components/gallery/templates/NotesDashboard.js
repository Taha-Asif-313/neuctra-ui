"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { IconButton } from "@neuctra/ui";
import { BookMarked, BriefcaseBusiness, CalendarDays, Copy, CreditCard, FileText, Flame, Folder, HeartHandshake, House, KeyRound, Lock, MessageCircle, NotebookPen, PanelLeft, Presentation, Settings, Share2, Sparkles, SquarePen, Target, Trash2, Waypoints, Workflow } from "lucide-react";
import { AllLinks, Area, Box, Desk, Feed, Finder, Head, list, Mark, More, number, PageBody, PageTitle, person, PhoneBar, small, Stat, Tag, Theme, useDesk } from "./compactKit";
import { EASE, focusRing, press, Reload } from "./dashboardKit";

const NOTES = list(["name", "sub", "folder", "words", "changed", "status"],
  ["Shop opening, open questions", "Who brings the ladder?", "Shop", 420, "10 min ago", "Writing"], ["What customers asked in May", "Mostly about repairs", "Customers", 1180, "Yesterday", "Writing"], ["Packing list for the fair", "Twelve crates", "Shop", 160, "Yesterday", "Done"], ["Ideas for the autumn window", "Wool, wood, low light", "Ideas", 340, "Monday", "Writing"], ["Phone call with the landlord", "Rent stays the same", "Shop", 95, "Last week", "Done"], ["Books to read", "Five and counting", "Home", 60, "Last week", "Writing"]);
const JOBS = list(["name", "day", "from", "to", "text"], ["Fair set-up", 0, 9, 12, "Hall 3"], ["Call the printer", 0, 14, 15, "About the bags"], ["Workshop", 1, 10, 13, "Six people"], ["Write the May letter", 2, 9, 11, "420 readers"], ["Delivery", 2, 13, 14, "Wool, two boxes"], ["Landlord visit", 3, 11, 12, "At the shop"], ["Workshop", 3, 14, 17, "Eight people"], ["Tidy the vault", 4, 9, 10, "Old passwords"], ["Team lunch", 4, 12, 14, "Everyone"]);
const PROMPTS = list(["name", "text", "meta"], ["Answer a complaint", "Write a calm reply. Say what went wrong, what happens now and by when.", "Used 14 times"], ["Shorten this", "Cut the text to half its length. Keep every number and every name.", "Used 31 times"], ["Turn notes into tasks", "List each task with a person and a day. Mark the ones that have neither.", "Used 22 times"], ["Name the product", "Give me ten plain names, two words at most, no made-up words.", "Used 6 times"], ["Read it like a customer", "Tell me which sentence you would stop at, and why.", "Used 9 times"]);

const GROUPS = [
  ["Workspace", [
    { id: "home", label: "Home", title: "Good morning, Ines", text: "Four notes are open and the fair starts today.", icon: House },
    { id: "files", label: "Files", text: "Everything you dropped in, newest first.", icon: Folder, type: "table", add: "Add a file", rows: list(["name", "sub", "folder", "size", "changed"], ["Hall plan", "PDF", "Shop", 840, "Today"], ["Workshop photos", "28 pictures", "Shop", 64200, "Tuesday"], ["Lease 2026", "PDF", "Home", 410, "Last week"], ["Price list", "Table", "Customers", 96, "Last week"], ["Logo", "Drawing", "Shop", 38, "In April"]), columns: [["folder", "Folder", "text"], ["size", "Size in KB", "num"], ["changed", "Changed", "text"]] },
    { id: "shared", label: "Shared links", text: "Pages other people can open without signing in.", icon: Share2, type: "cards", switches: true, rows: list(["name", "text", "meta", "on"], ["Workshop dates", "Anyone with the link can read it.", "Opened 63 times", true], ["Price list", "Only for people with the code.", "Opened 18 times", true], ["Fair packing list", "For the two helpers on Monday.", "Opened 4 times", true], ["Old opening hours", "Replaced in March.", "Opened 212 times", false]) },
  ]],
  ["Helpers", [
    { id: "prompts", label: "Prompts", text: "Questions worth asking twice.", icon: Sparkles, type: "cards", rows: PROMPTS },
    { id: "agents", label: "Helpers", text: "Small jobs that run on their own.", icon: Waypoints, type: "cards", switches: true, rows: list(["name", "text", "meta", "on"], ["First answer", "Replies to new questions with your opening hours and prices.", "38 answers this week", true], ["Note tidier", "Puts loose notes into the right folder every evening.", "9 notes this week", true], ["Letter draft", "Collects the month and drafts your letter.", "Next one on 30 June", false]) },
    { id: "facts", label: "Knowledge", text: "What the helpers may read before they answer.", icon: BookMarked, type: "table", add: "Add a page", rows: list(["name", "sub", "folder", "used", "status"], ["Opening hours", "Monday to Saturday", "Shop", 41, "In use"], ["Repairs and prices", "Eleven kinds", "Customers", 29, "In use"], ["Workshop rules", "Ages, tools, breaks", "Shop", 12, "In use"], ["Return policy", "30 days", "Customers", 8, "Needs a look"], ["Parking", "Two streets away", "Shop", 5, "In use"]), columns: [["folder", "Folder", "text"], ["used", "Used this week", "num"]], stages: ["Needs a look", "In use"], bad: ["Needs a look"] },
    { id: "flows", label: "Workflows", text: "When this happens, do that.", icon: Workflow, type: "cards", switches: true, rows: list(["name", "text", "meta", "on"], ["New customer, new page", "A first message makes a page with the name and the question.", "Ran 11 times", true], ["Job done, send thanks", "Writes a short thank-you when a job is ticked off.", "Ran 6 times", true], ["Friday backup", "Saves all notes as one file.", "Ran last Friday", true]) },
  ]],
  ["Customers", [
    { id: "chats", label: "Chats", text: "Questions that need a person.", icon: MessageCircle, type: "chat", threads: [{ who: "Noor Haddad", photo: person(1), wants: "Wool for a big blanket", messages: [["them", "How many balls do I need for a blanket of two by two metres?"], ["me", "Around fourteen with the thick wool."]], reply: "Then I will take fifteen, to be safe." }, { who: "Oskar Nilsen", photo: person(5), wants: "Workshop on Thursday", messages: [["them", "Can my daughter come along? She is eleven."]], reply: "Great, we will both be there at two." }, { who: "Jun Takeda", photo: person(4), wants: "Repair of a loom", messages: [["them", "The left pedal sticks again."], ["me", "Bring it on Friday and we look at it together."]], reply: "Friday at ten, see you then." }] },
    { id: "leads", label: "Leads", text: "People who may become customers. Move a card with its arrows.", icon: Target, type: "table", marks: true, board: true, add: "New lead", rows: list(["name", "sub", "worth", "from", "status"], ["Mill Street School", "Workshop for 24 children", 480, "Web form", "New"], ["Hotel Arnika", "Blankets for nine rooms", 1620, "Phone", "Talking"], ["Fernway", "Gift boxes in December", 900, "The fair", "Talking"], ["Ruth Adler", "One big order of wool", 240, "Chat", "Offer sent"], ["Osei Studio", "Weekend workshop", 360, "A friend", "Won"]), columns: [["worth", "Worth", "money"], ["from", "Came from", "text"]], stages: ["New", "Talking", "Offer sent", "Won"] },
    { id: "jobs", label: "Jobs", text: "Your week by the hour. Press a job when it is done.", icon: BriefcaseBusiness, type: "week", rows: JOBS },
  ]],
  ["Write", [
    { id: "notes", label: "Notes", text: "Short things, before you forget them.", icon: SquarePen, type: "table", add: "New note", rows: NOTES, columns: [["folder", "Folder", "text"], ["words", "Words", "num"], ["changed", "Changed", "text"]], stages: ["Writing", "Done"] },
    { id: "papers", label: "Documents", text: "Longer pages with headings.", icon: FileText, type: "table", add: "New document", rows: list(["name", "sub", "folder", "words", "status"], ["Handbook for helpers", "What to do on a busy Saturday", "Shop", 3100, "Shared"], ["Letter for May", "To 420 readers", "Customers", 640, "Draft"], ["Shop insurance", "Questions for the call", "Home", 510, "Draft"]), columns: [["folder", "Folder", "text"], ["words", "Words", "num"]], stages: ["Draft", "Shared"] },
    { id: "slides", label: "Slides", text: "For the fair and for workshops.", icon: Presentation, type: "table", add: "New slides", rows: list(["name", "sub", "pages", "shown", "status"], ["Natural dyes in ten minutes", "Workshop opening", 14, "Tuesday", "Ready"], ["Who we are", "For the fair", 6, "Never", "Draft"]), columns: [["pages", "Pages", "num"], ["shown", "Last shown", "text"]], stages: ["Draft", "Ready"] },
    { id: "diary", label: "Diary", text: "One line a day is enough.", icon: NotebookPen, type: "feed", rows: list(["who", "text", "when", "icon"], ["Sunday", "Packed twelve crates. Forgot the tape, bought tape.", "14 June", CalendarDays], ["Saturday", "Busiest day since Easter. The green wool is gone.", "13 June", CalendarDays], ["Friday", "Lunch with everyone. Nobody talked about work.", "12 June", CalendarDays], ["Thursday", "Eight people at the workshop, two for the first time.", "11 June", CalendarDays]) },
  ]],
  ["Vault", [
    { id: "words", label: "Passwords", text: "Only you can read these. The list shows how old each one is.", icon: KeyRound, type: "table", add: "New password", rows: list(["name", "sub", "strength", "age", "status"], ["Shop email", "ines@example.com", 92, "2 months", "Strong"], ["Bank", "Card reader needed", 98, "1 month", "Strong"], ["Wool supplier", "ines-shop", 38, "3 years", "Change it"], ["Fair website", "ines@example.com", 74, "8 months", "Strong"], ["Old printer", "admin", 12, "5 years", "Change it"]), columns: [["strength", "Strength", "bar"], ["age", "Age", "text"]], stages: ["Change it", "Strong"], bad: ["Change it"] },
    { id: "secret", label: "Private notes", text: "Locked with your own code.", icon: Lock, type: "cards", rows: list(["name", "text", "meta"], ["Alarm at the shop", "Who has a code, and what to do when it rings.", "Read in May"], ["Safe", "Where the second key is.", "Read in January"], ["Bank contact", "The direct number, not the hotline.", "Read last week"]) },
    { id: "trust", label: "Emergency access", text: "Someone you trust can ask to get in. You have three days to say no.", icon: HeartHandshake, type: "table", add: "Add someone", rows: list(["name", "sub", "wait", "photo", "status"], ["Theo Lindqvist", "Brother", "3 days", person(2), "Trusted"], ["Lena Brandt", "Business partner", "3 days", person(3), "Asked"]), columns: [["wait", "Waiting time", "text"]], stages: ["Asked", "Trusted"] },
  ]],
  ["Account", [
    { id: "bin", label: "Bin", text: "Kept for 30 days, then gone.", icon: Trash2, type: "table", rows: list(["name", "sub", "kind", "left", "status"], ["Untitled", "Empty", "Note", 29, "In the bin"], ["Fair 2025 plan", "Replaced", "Document", 12, "In the bin"]), columns: [["kind", "Kind", "text"], ["left", "Days left", "num"]], stages: ["In the bin", "Put back"] },
    { id: "plan", label: "Plan", text: "Change it whenever you like.", icon: CreditCard, type: "plan", values: { plan: "Shop" }, used: [["Space", 34, "3.4 of 10 GB"], ["Answers by helpers", 76, "152 of 200"], ["Shared links", 40, "4 of 10"], ["People", 50, "1 of 2"]], plans: [["Notebook", 0, ["Notes and documents", "1 GB", "One person"]], ["Shop", 12, ["Chats, leads and jobs", "10 GB", "200 answers a month"]], ["Shop and team", 32, ["Everything in Shop", "100 GB", "Up to ten people"]]] },
    { id: "settings", label: "Settings", text: "How Inkwell behaves.", icon: Settings, type: "settings", values: { name: "Ines Duarte", lock: "5 minutes", spell: true, day: true }, sections: [["You", [["name", "Name", "Shown on shared pages"]]], ["Writing", [["spell", "Check spelling", "While you type"], ["day", "Remind me of the diary", "Every evening at eight"]]], ["Vault", [["lock", "Lock after", "When you do nothing", ["1 minute", "5 minutes", "1 hour"]]]]] },
  ]],
];

const ASKED = { data: [9, 12, 11, 15, 14, 22, 18], before: [8, 9, 12, 10, 13, 17, 12], names: ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"] };

/** Sixty small marks around a number. They fill up to the share of strong passwords. */
function Dial({ share, children }) {
  const reach = Math.round(share * 60);
  return (
    <div className="relative mx-auto size-40"><svg aria-hidden="true" viewBox="0 0 120 120" className="size-full -rotate-90">{Array.from({ length: 60 }, (_, index) => <motion.line key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.012, duration: 0.2 }} x1="106" x2="116" y1="60" y2="60" transform={`rotate(${index * 6} 60 60)`} strokeWidth="2.5" strokeLinecap="round" className={index < reach ? "stroke-primary" : "stroke-border"} />)}</svg><div className="absolute inset-0 grid place-content-center text-center">{children}</div></div>
  );
}

function Library({ desk }) {
  const kinds = [["notes", "Notes", 84], ["papers", "Documents", 31], ["slides", "Slides", 9], ["files", "Files", 46]];
  const total = kinds.reduce((sum, [, , count]) => sum + count, 0);
  const shades = ["bg-primary", "bg-primary/70", "bg-foreground/60", "bg-foreground/30"];
  return (
    <Box className="rounded-2xl border border-border bg-card p-4 lg:col-span-2 flex flex-col"><Head text={`${total} things so far`}>Your library</Head>
      <div aria-hidden="true" className="flex h-3 gap-1">{kinds.map(([id, , count], index) => <motion.span key={id} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: index * 0.08, ease: EASE }} style={{ flexGrow: count }} className={`origin-left rounded-full ${shades[index]}`} />)}</div>
      <ul className="mt-3 grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">{kinds.map(([id, label, count], index) => <li key={id}><button type="button" onClick={() => desk.go(id)} className={`flex h-full w-full cursor-pointer flex-col justify-between rounded-xl bg-muted p-3 text-left ${press} ${focusRing}`}><span className="flex items-center gap-1.5 text-xs text-secondary"><span aria-hidden="true" className={`size-2 rounded-full ${shades[index]}`} />{label}</span><b className="mt-0.5 block text-lg font-semibold tabular-nums">{count}</b></button></li>)}</ul>
    </Box>
  );
}

function Prompt({ name, text }) {
  const [done, setDone] = useState(false);
  const copy = () => navigator.clipboard.writeText(text).then(() => setDone(true), () => setDone(false));
  return <li className="flex w-60 shrink-0 snap-start flex-col rounded-2xl bg-muted p-3.5"><h3 className="font-semibold">{name}</h3><p className={`mt-1 flex-1 ${small}`}>{text}</p><button type="button" aria-label={`Copy: ${name}`} onClick={copy} className={`mt-3 flex min-h-7 w-fit cursor-pointer items-center gap-1.5 rounded-full bg-card px-3 text-xs font-semibold ${focusRing}`}><Copy size={12} aria-hidden="true" />{done ? "Copied" : "Copy"}</button></li>;
}

function Home({ desk }) {
  const { go, data } = desk;
  const strong = data.words.filter(({ status }) => status === "Strong").length;
  const open = data.notes.filter(({ status }) => status === "Writing");
  const today = data.jobs.filter(({ day }) => day === 0);
  const quick = [["notes", SquarePen, "Note"], ["words", KeyRound, "Password"], ["chats", MessageCircle, "Chat"], ["jobs", CalendarDays, "Job"]];
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_17.5rem]">
      <div className="min-w-0 space-y-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><Stat solid order={0} icon={MessageCircle} label="Questions this week" value={101} hint="20 more than last week" onClick={() => go("chats")} /><Stat order={1} icon={SquarePen} label="Notes you are writing" value={open.length} hint={`${number(open.reduce((sum, { words }) => sum + words, 0))} words so far`} onClick={() => go("notes")} /><div className="max-sm:col-span-2"><Stat order={2} icon={BriefcaseBusiness} label="Jobs left this week" value={data.jobs.filter(({ done }) => !done).length} hint={`${data.jobs.filter(({ done }) => done).length} done`} onClick={() => go("jobs")} /></div></div>
        <Box order={1}><Head text="Asked in the chat on your site">Customer questions</Head><Area label="Customer questions per day" {...ASKED} now="This week" then="Last week" /></Box>
        <div className="grid gap-3 lg:grid-cols-3">
          <Box className="rounded-2xl border border-border bg-card p-4 text-center"><h2 className="mb-3 text-left text-sm font-semibold">Vault</h2><Dial share={strong / Math.max(1, data.words.length)}><b className="text-2xl font-semibold tabular-nums">{strong} of {data.words.length}</b><span className={small}>strong</span></Dial><div className="mt-2"><More onClick={() => go("words")}>{strong < data.words.length ? "Change the weak ones" : "All good"}</More></div></Box>
          <Library desk={desk} />
        </div>
        <Box><Head action={<More onClick={() => go("notes")} />}>Go on writing</Head><ol className="grid gap-x-6 sm:grid-cols-2">{open.slice(0, 4).map(({ id, name, sub, changed }, index) => <li key={id}><button type="button" onClick={() => go("notes")} className={`flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-muted ${focusRing}`}><span aria-hidden="true" className="w-5 text-lg font-semibold tabular-nums text-(--lift)">{index + 1}</span><span className="min-w-0 flex-1"><span className="block truncate font-medium">{name}</span><span className={`block truncate ${small}`}>{sub}</span></span><span className="shrink-0 text-[11px] text-secondary">{changed}</span></button></li>)}</ol></Box>
        <Box><Head action={<More onClick={() => go("prompts")} />}>Prompts you use a lot</Head><ul tabIndex={0} aria-label="Prompts" className={`flex snap-x gap-2.5 overflow-x-auto pb-1 ${focusRing}`}>{PROMPTS.map((prompt) => <Prompt key={prompt.id} {...prompt} />)}</ul></Box>
      </div>
      <div className="min-w-0 space-y-3">
        <Box order={1}><div className="flex items-center gap-3"><Mark name="Ines Duarte" photo={person(6)} /><p className="flex-1"><b className="block font-semibold">{data.settings.name}</b><span className={small}>{data.plan.plan} plan</span></p><span className="flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold"><Flame size={13} aria-hidden="true" className="text-(--lift)" />12 days</span></div>
          <ul className="mt-4 grid grid-cols-4 gap-1">{quick.map(([id, Icon, label]) => <li key={id}><button type="button" onClick={() => go(id)} className={`flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-xl py-1 text-[11px] font-medium ${press} ${focusRing}`}><span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-muted text-(--lift)"><Icon size={16} /></span>{label}</button></li>)}</ul></Box>
        <Box order={2}><Head action={<More onClick={() => go("jobs")}>Week</More>}>Today</Head><ul className="space-y-2">{today.map(({ id, name, from, to, text, done }) => <li key={id} className="flex items-center gap-3 rounded-xl bg-muted p-2.5"><span className="w-10 text-xs font-semibold tabular-nums">{String(from).padStart(2, "0")}:00</span><p className="min-w-0 flex-1"><span className="block truncate font-medium">{name}</span><span className={small}>{text}, {to - from} h</span></p>{done && <Tag tone="good">Done</Tag>}</li>)}</ul></Box>
        <Box order={3}><Head action={<More onClick={() => go("diary")}>Diary</More>}>Last days</Head><Feed rows={data.diary.slice(0, 3)} /></Box>
      </div>
    </div>
  );
}

function Logo({ tight }) {
  return <span className="flex items-center gap-2.5 px-1"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><NotebookPen size={16} /></span>{!tight && <span><b className="block text-sm font-semibold leading-4">Inkwell</b><span className="text-[11px] text-secondary">Locked with your code</span></span>}</span>;
}

export default function NotesDashboard() {
  const desk = useDesk(GROUPS);
  const [folded, setFolded] = useState(false);
  return (
    <Desk desk={desk} className="bg-background lg:flex lg:gap-3 lg:p-3">
      <Theme light={["#56691c", "#4d5f18", "#e9ecdf", "#1a1e10", "#545b43", "#f0f2e8", "#ffffff", "#dfe3d1"]} dark={["#627620", "#c3d77a", "#0b0d07", "#eff1e6", "#adb399", "#202516", "#14170e", "#2b3020"]} />
      <motion.aside aria-label="Sidebar" initial={false} animate={{ width: folded ? 68 : 232 }} transition={{ duration: 0.3, ease: EASE }} className="sticky top-3 hidden h-[calc(100dvh-1.5rem)] shrink-0 flex-col overflow-hidden rounded-3xl bg-card p-3 lg:flex">
        <Logo tight={folded} /><div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain"><AllLinks desk={desk} tight={folded} look={{ on: "text-(--lift)", mark: "bg-muted" }} badges={{ words: count(desk, "words", "Change it"), facts: count(desk, "facts", "Needs a look") }} /></div>
      </motion.aside>
      <div className="min-h-dvh min-w-0 flex-1 bg-card lg:min-h-0 lg:rounded-3xl">
        <header className="sticky top-0 z-30 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 bg-card px-3 py-2.5 lg:top-3 lg:grid-cols-[1fr_minmax(0,18rem)_1fr] lg:rounded-t-3xl lg:px-4">
          <div className="flex items-center gap-2"><span className="lg:hidden"><Logo tight /></span><IconButton variant="ghost" size="sm" className="hidden rounded-full lg:inline-flex" aria-label={folded ? "Open the sidebar" : "Fold the sidebar"} onClick={() => setFolded(!folded)} icon={<PanelLeft size={15} aria-hidden="true" />} /><span className="text-xs font-medium text-secondary max-lg:hidden">{desk.page.label}</span></div>
          <Finder desk={desk} className="w-full" /><div className="flex justify-end"><Reload loading={desk.loading} onClick={desk.reload} className="size-8! [&_svg]:size-3.5" /></div>
        </header>
        <main className="mx-auto max-w-6xl px-3 pb-28 pt-2 sm:px-5 lg:pb-6"><PageTitle desk={desk} /><PageBody desk={desk} views={{ home: <Home desk={desk} /> }} /></main>
      </div>
      <PhoneBar desk={desk} ids={["home", "notes", "chats", "words"]} shape="plus" />
    </Desk>
  );
}

/** How many rows of a page have this status. */
function count(desk, page, status) {
  return desk.data[page].filter((row) => row.status === status).length;
}
