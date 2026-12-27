"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Calendar } from "@neuctra/ui";
import { Award, Baby, Backpack, BookOpen, Bus, CalendarDays, Check, ChevronsUpDown, ClipboardCheck, ClipboardList, FlaskConical, GraduationCap, House, Library, Megaphone, MessagesSquare, NotebookPen, Settings, Trophy, UsersRound } from "lucide-react";
import { AllLinks, Bars, Box, Desk, Feed, Finder, Head, list, Mark, MenuButton, Meter, More, number, PageBody, PageTitle, person, Pick, SideDrawer, small, Stat, Tag, Theme, useDesk } from "./compactKit";
import { EASE, focusRing, press, Reload } from "./dashboardKit";

const CLASSES = {
  "7A": { room: "Room 12", marks: [3, 6, 9, 5, 2], week: [96, 92, 100, 96, 92], pupils: ["Ada Moreno", "Ben Fischer", "Clara Novak", "Dario Conti", "Emil Sand", "Fatima Rahimi", "Greta Holm", "Hugo Laurent", "Iris Blom", "Jonas Weber", "Kira Petrov", "Leo Marin"] },
  "8C": { room: "Lab 2", marks: [2, 7, 8, 6, 1], week: [92, 96, 88, 92, 100], pupils: ["Mila Kovac", "Nils Berg", "Olivia Hart", "Pablo Ruiz", "Rosa Lind", "Samir Aziz", "Tilda Falk", "Viktor Hahn", "Wanda Kos", "Yara Diaz"] },
  "9B": { room: "Room 21", marks: [5, 8, 7, 3, 1], week: [100, 96, 96, 100, 96], pupils: ["Anton Vogel", "Bea Rossi", "Cem Aydin", "Dora Wolf", "Elias Roth", "Finn Olsen", "Gwen Price", "Hana Sato"] },
};
const LESSONS = list(["name", "day", "from", "to", "text", "topic"], ["7A Science", 0, 8, 9, "Room 12", "Seeds"], ["8C Science", 0, 10, 12, "Lab 2", "Salts"], ["Staff meeting", 0, 14, 15, "Library", ""], ["9B Science", 1, 9, 10, "Room 21", "Light"], ["7A Science", 1, 11, 12, "Room 12", "Seeds"], ["8C Science", 2, 8, 10, "Lab 2", "Salts"], ["Chess club", 2, 14, 16, "Room 12", ""], ["9B Science", 3, 10, 12, "Lab 2", "Light"], ["7A Science", 3, 13, 14, "Room 12", "Roots"], ["8C Science", 4, 8, 9, "Room 12", "Test"], ["7A Science", 4, 9, 11, "Lab 2", "Roots under the lens"], ["9B Science", 4, 12, 13, "Room 21", "Mirrors"]);
const NOTICES = list(["who", "text", "when", "icon"], ["Head office", "The lift is out of order until Wednesday. Room 21 moves to room 9 for anyone who needs it.", "08:05", Megaphone], ["Library", "Forty new books, half of them about animals.", "Yesterday", Library], ["Sports", "Swimming day is on 24 June. Slips are due a week before.", "Yesterday", Trophy], ["Head office", "Reports are due on 26 June at noon.", "Monday", Megaphone]);

const GROUPS = [
  ["Teaching", [
    { id: "home", label: "Today", title: "Friday, 12 June", text: "Three lessons, the last one ends at one.", icon: House },
    { id: "week", label: "Timetable", text: "Your week by the hour. Press a lesson when it is done.", icon: CalendarDays, type: "week", today: "4", rows: LESSONS },
    { id: "present", label: "Attendance", text: "Press a name to change it. Everyone starts as here.", icon: ClipboardCheck },
    { id: "plans", label: "Lesson plans", text: "What you want to do, and with what.", icon: NotebookPen, type: "table", add: "New plan", rows: list(["name", "sub", "group", "time", "status"], ["Roots under the lens", "Lenses, cress, paper towels", "7A", 90, "Ready"], ["Mirrors and corners", "Twelve small mirrors", "9B", 45, "Ready"], ["Growing salt crystals", "Salt, string, jars", "8C", 90, "Idea"], ["What a seed needs", "Four pots, one dark box", "7A", 45, "Taught"]), columns: [["group", "Class", "text"], ["time", "Minutes", "num"]], stages: ["Idea", "Ready", "Taught"] },
    { id: "labs", label: "Lab booking", text: "Two labs, first come, first served.", icon: FlaskConical, type: "table", add: "Book a lab", rows: list(["name", "sub", "date", "who", "status"], ["Lab 2", "Microscopes", "Today, 09:00", "You", "Booked"], ["Lab 1", "Burners", "Monday, 10:00", "Oskar Nilsen", "Booked"], ["Lab 2", "Salt crystals", "Wednesday, 08:00", "You", "Asked"]), columns: [["date", "When", "text"], ["who", "Who", "text"]], stages: ["Asked", "Booked"] },
  ]],
  ["Work", [
    { id: "homework", label: "Homework", text: "From handed out to handed back.", icon: ClipboardList, type: "table", board: true, add: "New homework", rows: list(["name", "sub", "in", "due", "status"], ["Draw a root", "7A, one page", 0, "15 June", "Handed out"], ["Light at home", "9B, five photos", 5, "12 June", "Handed out"], ["Salt report", "8C, two pages", 10, "10 June", "To mark"], ["Seed diary", "7A, ten days", 11, "9 June", "To mark"], ["Mirror puzzle", "9B, one page", 8, "3 June", "Handed back"]), columns: [["in", "Handed in", "num"], ["due", "Due", "text"]], stages: ["Handed out", "To mark", "Handed back"] },
    { id: "marks", label: "Marks", text: "The newest test for each pupil. 1 is the best mark.", icon: Award, type: "table", marks: true, rows: list(["name", "sub", "mark", "before", "points", "status"], ["Ada Moreno", "7A", 1, 2, 94, "Better"], ["Ben Fischer", "7A", 3, 3, 68, "Same"], ["Clara Novak", "7A", 2, 2, 83, "Same"], ["Nils Berg", "8C", 4, 2, 51, "Talk to them"], ["Olivia Hart", "8C", 1, 1, 97, "Same"], ["Cem Aydin", "9B", 2, 3, 80, "Better"], ["Dora Wolf", "9B", 5, 4, 38, "Talk to them"]), columns: [["mark", "Mark", "num"], ["before", "Before", "num"], ["points", "Points", "bar"]], stages: ["Talk to them", "Same", "Better"], bad: ["Talk to them"] },
    { id: "tests", label: "Tests", text: "No class writes more than two tests a week.", icon: GraduationCap, type: "table", add: "Plan a test", rows: list(["name", "sub", "date", "time", "status"], ["Salts", "8C", "Today", 45, "Printed"], ["Roots and stems", "7A", "19 June", 30, "Writing"], ["Light and mirrors", "9B", "23 June", 45, "Writing"], ["Seeds", "7A", "29 May", 30, "Marked"]), columns: [["date", "Date", "text"], ["time", "Minutes", "num"]], stages: ["Writing", "Printed", "Marked"] },
    { id: "report", label: "Class report", text: "Seventh to ninth grade, this half of the year.", icon: BookOpen, type: "report", stats: [{ icon: UsersRound, label: "Pupils", value: 30, hint: "In three classes" }, { icon: ClipboardCheck, label: "Here on time", value: 95, format: (value) => `${number(value)}%`, hint: "2 points up" }, { icon: ClipboardList, label: "Homework in", value: 88, format: (value) => `${number(value)}%`, hint: "Best in 8C" }, { icon: Award, label: "Average mark", value: 2.6, format: (value) => value.toFixed(1), hint: "Was 2.8" }], chart: { title: "Homework handed in", text: "Out of every hundred", data: [74, 79, 77, 84, 86, 88], names: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"] }, parts: { title: "Marks in all classes", rows: [["Mark 1", 10], ["Mark 2", 21], ["Mark 3", 24], ["Mark 4", 14], ["Mark 5", 4]] } },
  ]],
  ["People", [
    { id: "pupils", label: "Pupils", text: "Names, helpers and small notes.", icon: Backpack, type: "table", marks: true, add: "Add a pupil", rows: list(["name", "sub", "missed", "likes", "status"], ...Object.entries(CLASSES).flatMap(([group, { pupils }]) => pupils.map((name, index) => [name, group, [0, 2, 1, 0, 4][index % 5], ["Animals", "Building things", "Reading", "Football", "Music"][(index * 2) % 5], index % 7 === 4 ? "Needs help" : "Fine"]))), columns: [["missed", "Days missed", "num"], ["likes", "Likes", "text"]], stages: ["Needs help", "Fine"], bad: ["Needs help"] },
    { id: "parents", label: "Parents", text: "Who to call, and when they can talk.", icon: Baby, type: "table", marks: true, rows: list(["name", "sub", "child", "best", "status"], ["Maria Moreno", "maria@example.com", "Ada", "After 17:00", "Reached"], ["Karl Berg", "karl@example.com", "Nils", "In the morning", "To call"], ["Judith Wolf", "judith@example.com", "Dora", "Only by email", "To call"], ["Paul Hart", "paul@example.com", "Olivia", "After 18:00", "Reached"]), columns: [["child", "Child", "text"], ["best", "Best time", "text"]], stages: ["To call", "Reached"] },
    { id: "chat", label: "Messages", text: "Parents and colleagues.", icon: MessagesSquare, type: "chat", threads: [{ who: "Karl Berg", wants: "Nils and the last test", messages: [["them", "Nils says the salts test went badly. What can we do at home?"], ["me", "Ten minutes of flash cards each evening helps a lot."]], reply: "We can do that. Thank you for telling us how." }, { who: "Oskar Nilsen", photo: person(5), wants: "Swap Lab 1 on Monday", messages: [["them", "Could you take my lab time on Monday? I am on a trip."]], reply: "You are saving my Monday." }] },
    { id: "staff", label: "Staff room", text: "Who teaches what, and where to find them.", icon: UsersRound, type: "table", marks: true, rows: list(["name", "sub", "room", "free", "photo", "status"], ["Jun Takeda", "Science", "Room 12", "11:00", person(4), "In school"], ["Oskar Nilsen", "Chemistry", "Lab 1", "10:00", person(5), "On a trip"], ["Lena Brandt", "Languages", "Room 8", "12:00", person(3), "In school"], ["Noor Haddad", "Maths", "Room 14", "09:00", person(1), "In school"]), columns: [["room", "Room", "text"], ["free", "Free at", "text"]], stages: ["On a trip", "In school"] },
  ]],
  ["School", [
    { id: "notices", label: "Notices", text: "The board by the entrance, without the pins.", icon: Megaphone, type: "feed", rows: NOTICES },
    { id: "clubs", label: "Clubs", text: "After lessons, open to everyone.", icon: Trophy, type: "cards", switches: true, rows: list(["name", "text", "meta", "on"], ["Chess", "Wednesday at two, room 12. You run this one.", "14 pupils", true], ["School garden", "Thursday at three, bring boots.", "9 pupils", true], ["Robots", "Starts again in September.", "Paused until September", false]) },
    { id: "trips", label: "Trips", text: "Slips, money and seats on the bus.", icon: Bus, type: "table", add: "Plan a trip", rows: list(["name", "sub", "date", "slips", "status"], ["Botanic garden", "7A", "17 June", 83, "Collecting slips"], ["Swimming day", "Everyone", "24 June", 40, "Collecting slips"], ["Science museum", "9B", "12 May", 100, "Done"]), columns: [["date", "Date", "text"], ["slips", "Slips in", "bar"]], stages: ["Idea", "Collecting slips", "Done"] },
    { id: "library", label: "Library", text: "Books your classes have at home.", icon: Library, type: "table", rows: list(["name", "sub", "who", "back", "status"], ["The life of roots", "Science", "Iris Blom", "19 June", "At home"], ["Mirrors, light, magic", "Science", "Finn Olsen", "5 June", "Late"], ["Chess for beginners", "Games", "Rosa Lind", "22 June", "At home"]), columns: [["who", "With", "text"], ["back", "Back by", "text"]], stages: ["Late", "At home", "Returned"], bad: ["Late"] },
    { id: "settings", label: "Settings", text: "How Chalkline works for you.", icon: Settings, type: "settings", values: { name: "Jun Takeda", scale: "1 to 6", late: true, quiet: true }, sections: [["You", [["name", "Name", "Shown to parents"], ["scale", "Marks", "The scale your school uses", ["1 to 6", "A to F", "Points"]]]], ["Letters", [["late", "Tell parents about late homework", "One day after it was due"], ["quiet", "Quiet after six", "Messages wait until the next morning"]]]] },
  ]],
];

const NOW = 9.6; // The sample day stands still at 09:36.
const STATES = ["Here", "Late", "Missing"];

function Home({ desk, group, away }) {
  const { go, data } = desk;
  const today = data.week.filter(({ day }) => day === 4).sort((a, b) => a.from - b.from);
  const { marks, week, pupils } = CLASSES[group];
  const missing = pupils.filter((name) => away[name] === 2).length;
  const toMark = data.homework.filter(({ status }) => status === "To mark");
  return (
    <div className="space-y-3">
      <Box><Head text="It is 09:36" action={<More onClick={() => go("week")}>Whole week</More>}>Your day</Head>
        <div className="overflow-x-auto pb-1" tabIndex={0} role="region" aria-label="Lessons today"><div className="relative min-w-[34rem]">
          <ol aria-hidden="true" className="flex text-[11px] tabular-nums text-secondary">{[8, 9, 10, 11, 12].map((hour) => <li key={hour} className="flex-1">{String(hour).padStart(2, "0")}:00</li>)}</ol>
          <ul className="relative mt-1.5 h-20 rounded-xl bg-muted">{today.map(({ id, name, from, to, text, topic, done }) => { const on = from <= NOW && to > NOW; return <li key={id} style={{ left: `${(from - 8) * 20}%`, width: `${(to - from) * 20}%` }} className="absolute inset-y-0 p-1"><div className={`flex h-full flex-col justify-between overflow-hidden rounded-lg p-2 ${on ? "bg-primary text-primary-foreground" : "bg-card"}`}><b className="truncate font-semibold">{done && <Check size={12} className="mr-1 inline" aria-hidden="true" />}{name}</b><span className="truncate text-xs">{topic || text}</span><span className="truncate text-[11px]">{text}</span></div></li>; })}</ul>
          <motion.span aria-hidden="true" initial={{ left: "0%" }} animate={{ left: `${(NOW - 8) * 20}%` }} transition={{ duration: 1, ease: EASE }} className="absolute top-[1.15rem] h-3 w-1 -translate-x-1/2 rounded-full bg-foreground" />
        </div></div>
      </Box>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat order={0} solid icon={ClipboardCheck} label={`${group} here today`} value={pupils.length - missing} share={(pupils.length - missing) / pupils.length} hint={`${pupils.length} in the class`} onClick={() => go("present")} /><Stat order={1} icon={ClipboardList} label="To mark" value={toMark.reduce((sum, row) => sum + row.in, 0)} hint={`${toMark.length} sets of homework`} onClick={() => go("homework")} /><Stat order={2} icon={GraduationCap} label="Tests ahead" value={data.tests.filter(({ status }) => status !== "Marked").length} hint="One of them is today" onClick={() => go("tests")} /><Stat order={3} icon={Baby} label="Parents to call" value={data.parents.filter(({ status }) => status === "To call").length} hint="Both about tests" onClick={() => go("parents")} /></div>
      <div className="grid gap-3 md:grid-cols-2">
        <Box><Head text={`Class ${group}, how many got each mark`} action={<More onClick={() => go("marks")} />}>Last test</Head><Bars key={group} data={marks} names={["1", "2", "3", "4", "5"]} /></Box>
        <Box order={1}><Head text={`Class ${group}, out of every hundred`} action={<More onClick={() => go("present")}>Today</More>}>Here this week</Head><div className="space-y-3">{["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, index) => <Meter key={`${group}-${day}`} label={day} value={week[index]} />)}</div></Box>
        <Box className="rounded-2xl border border-border bg-card p-4 md:col-span-2"><Head action={<More onClick={() => go("homework")} />}>Homework</Head><ul className="grid gap-x-6 sm:grid-cols-2">{data.homework.slice(0, 4).map(({ id, name, sub, due, status }) => <li key={id} className="flex items-center gap-3 py-1.5"><Mark name={name} icon={ClipboardList} /><p className="min-w-0 flex-1"><span className="block truncate font-medium">{name}</span><span className={small}>{sub}, {due}</span></p><Tag tone={status === "Handed back" ? "good" : "plain"}>{status}</Tag></li>)}</ul></Box>
      </div>
    </div>
  );
}

function Attendance({ group, away, setAway }) {
  const { pupils, room } = CLASSES[group];
  const count = (state) => pupils.filter((name) => (away[name] ?? 0) === state).length;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3">{STATES.map((state, index) => <div key={state} className={`rounded-2xl p-3.5 ${index ? "bg-card" : "bg-primary text-primary-foreground"}`}><p className="text-xs font-medium">{state}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{count(index)}</p></div>)}</div>
      <Box><Head text={`${room}, ${pupils.length} pupils`} action={<Button size="xs" variant="secondary" className="min-h-8 rounded-full" onClick={() => setAway({})}>Everyone is here</Button>}>Class {group}</Head>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">{pupils.map((name) => { const state = away[name] ?? 0; return <li key={name}><button type="button" aria-label={`${name}: ${STATES[state].toLowerCase()}`} onClick={() => setAway({ ...away, [name]: (state + 1) % 3 })} className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2 text-left transition-colors duration-200 ${press} ${focusRing} ${["bg-muted", "bg-primary text-primary-foreground", "bg-foreground text-background"][state]}`}><Mark name={name} /><span className="min-w-0"><span className="block truncate font-medium">{name}</span><span className="text-xs">{STATES[state]}</span></span></button></li>; })}</ul>
      </Box>
    </div>
  );
}

function Switcher({ group, setGroup }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl bg-primary p-1.5 text-primary-foreground">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-1.5 text-left ${focusRing}`}><span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-white text-sm font-bold text-[#8f1414]">{group}</span><span className="flex-1"><b className="block font-semibold">Class {group}</b><span className="text-xs">{CLASSES[group].room}, {CLASSES[group].pupils.length} pupils</span></span><ChevronsUpDown size={14} aria-hidden="true" /></button>
      <AnimatePresence initial={false}>{open && <motion.ul initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.25, ease: EASE }} className="overflow-hidden">{Object.keys(CLASSES).filter((name) => name !== group).map((name) => <li key={name}><button type="button" onClick={() => { setGroup(name); setOpen(false); }} className={`mt-1 flex min-h-9 w-full cursor-pointer items-center justify-between rounded-xl px-3 font-medium transition-colors hover:bg-white/15 ${focusRing}`}>Class {name}<span className="text-xs">{CLASSES[name].room}</span></button></li>)}</motion.ul>}</AnimatePresence>
    </div>
  );
}

export default function SchoolDashboard() {
  const desk = useDesk(GROUPS);
  const [group, setGroup] = useState("7A");
  const [away, setAway] = useState({ "Emil Sand": 2, "Hugo Laurent": 1 });
  const [date, setDate] = useState(new Date(2026, 5, 12));
  const { page, go, data } = desk;
  const logo = <p className="flex items-center gap-2 px-1.5 text-sm font-semibold"><GraduationCap size={18} aria-hidden="true" className="text-(--lift)" />Chalkline</p>;
  const forClass = ["home", "present"].includes(page.id);
  return (
    <Desk desk={desk} className="bg-background lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-4 lg:p-4 xl:grid-cols-[13.5rem_minmax(0,1fr)_17rem]">
      <Theme light={["#b91c1c", "#a51818", "#f8f1ef", "#271312", "#6a5150", "#f3e6e3", "#ffffff", "#ecdad7"]} dark={["#c62828", "#ffaca4", "#110a0a", "#f7ecea", "#c0a8a5", "#2b1c1b", "#1a1111", "#392625"]} />
      <aside aria-label="Sidebar" className="sticky top-4 hidden h-[calc(100dvh-2rem)] flex-col gap-3 lg:flex">
        <Switcher group={group} setGroup={setGroup} />
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-3xl bg-card p-2.5"><AllLinks desk={desk} look={{ on: "text-background", mark: "bg-foreground" }} /></div>
      </aside>
      <SideDrawer desk={desk}><Switcher group={group} setGroup={setGroup} /><AllLinks desk={desk} name="drawer" className="mt-4" /></SideDrawer>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 space-y-2 bg-background px-3 py-2.5 lg:top-0 lg:-mt-4 lg:px-0 lg:py-4">
          <div className="flex items-center gap-2"><MenuButton desk={desk} />{logo}<Finder desk={desk} className="ml-auto max-sm:hidden sm:w-52" /><Reload loading={desk.loading} onClick={desk.reload} className="size-8! max-sm:ml-auto [&_svg]:size-3.5" /></div>
          <nav aria-label="Quick pages" className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-0.5 lg:hidden">{["home", "week", "present", "homework", "marks", "chat", "notices"].map((id) => { const { label, icon: Icon } = desk.pages.find((item) => item.id === id); return <button key={id} type="button" aria-current={page.id === id ? "page" : undefined} onClick={(event) => { event.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); go(id); }} className={`flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors ${press} ${focusRing} ${page.id === id ? "bg-primary text-primary-foreground" : "bg-card text-foreground"}`}><Icon size={14} aria-hidden="true" />{label}</button>; })}</nav>
        </header>
        <main className="px-3 pb-8 pt-1 lg:px-0 lg:pb-0"><PageTitle desk={desk}>{forClass && <Pick label="Class" value={group} onChange={setGroup} options={Object.keys(CLASSES)} />}</PageTitle><PageBody desk={desk} views={{ home: <Home desk={desk} group={group} away={away} />, present: <Attendance group={group} away={away} setAway={setAway} /> }} /></main>
      </div>
      <aside aria-label="Calendar and notices" className={`space-y-3 px-3 pb-8 lg:sticky lg:top-4 lg:hidden lg:h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:px-0 lg:pb-0 xl:block ${page.id === "home" ? "" : "max-lg:hidden"}`}>
        <button type="button" onClick={() => go("settings")} className={`flex w-full cursor-pointer items-center gap-2.5 rounded-2xl bg-card p-2.5 text-left ${press} ${focusRing}`}><Mark name="Jun Takeda" photo={person(4)} /><span><b className="block font-semibold">{data.settings.name}</b><span className={small}>Science</span></span></button>
        <div className="flex justify-center overflow-hidden rounded-3xl bg-card p-2 [&_[class*='foreground/50']]:text-secondary!"><Calendar value={date} onChange={(next) => next && setDate(next)} /></div>
        <section aria-label="Notices" className="rounded-3xl bg-card p-4"><Head action={<More onClick={() => go("notices")} />}>Notices</Head><Feed rows={data.notices.slice(0, 3)} /></section>
      </aside>
    </Desk>
  );
}
