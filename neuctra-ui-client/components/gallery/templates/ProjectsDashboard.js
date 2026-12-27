"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar, Button, Drawer, IconButton, Input } from "@neuctra/ui";
import { ArrowLeft, ArrowRight, ChartNoAxesGantt, ChevronRight, Hammer, House, ListChecks, PanelLeftClose, PanelLeftOpen, Plus, Search, Shuffle, Users, MessageCircle } from "lucide-react";
import DashboardMessages, { useChat } from "./DashboardMessages";
import { Choice, Count, Face, focusRing, Frame, heading, LineChart, NavButtons, panel as base, press, Reload, Rise, Stage, useLoading, useScreens } from "./dashboardKit";

const THEME = `
html:root { --primary: #bf370f; --primary-foreground: #ffffff; --lift: #ad2f0a; --background: #fcefe8; --foreground: #2b120a; --secondary: #68493d; --muted: #f8e0d5; --muted-foreground: #704f42; --card: #ffffff; --card-foreground: #2b120a; --border: #ebcaba; }
html.dark:root { --primary: #c93f16; --lift: #ffa184; --background: #190d08; --foreground: #ffefe8; --secondary: #dabdb0; --muted: #3c2218; --muted-foreground: #cfafa1; --card: #28160f; --card-foreground: #ffefe8; --border: #513024; }`;

const SCREENS = [["home", "Home", House], ["tasks", "Tasks", ListChecks], ["plan", "Plan", ChartNoAxesGantt], ["chat", "Messages", MessageCircle], ["team", "Team", Users]];
const TITLES = { chat: ["Messages", "What the team is talking about."], home: ["Good morning, Amara", "Three projects, one of them due soon."], tasks: ["Tasks", "Tick it off and it moves out of the way."], plan: ["Plan", "Drag a project, or use the arrows, to move it by a week."], team: ["Team", "Who has room and who has too much."] };
const TEAM = [["Amara", 3], ["Jun", 4], ["Noor", 1], ["Theo", 2]].map(([name, photo]) => ({ name, photo: `/gallery/photos/person-${photo}.webp` }));
const THREADS = [
  { who: "Jun", photo: "/gallery/photos/person-4.webp", wants: "Stuck on the payments", messages: [["them", "The payments test fails on my laptop."], ["me", "Only on yours, or online too?"], ["them", "Both. Do you have ten minutes?"]], reply: "Found it with your hint. Fixed now!" },
  { who: "Noor", photo: "/gallery/photos/person-1.webp", wants: "The oak has arrived", messages: [["them", "The oak for the shop front is here."], ["them", "Shall I start on the lights?"]], reply: "On it. I will send you a photo later." },
  { who: "Theo", photo: "/gallery/photos/person-2.webp", wants: "Date for the workshop", messages: [["them", "The fair wants to know our workshop time."], ["me", "What can we choose from?"], ["them", "Saturday at 11 or Sunday at 14."]], reply: "Booked. I will put it in the plan." },
];
const PROJECTS = [{ id: "shop", name: "New shop front", weeks: 4, start: 0 }, { id: "app", name: "Booking app", weeks: 6, start: 2 }, { id: "fair", name: "Autumn fair", weeks: 3, start: 6 }];
const WEEKS = 10;
const panel = `${base} border border-border`;
const ROOM = 30; // hours each person has in a week
const TASKS = [
  ["Measure the window", "shop", 0, 4, true], ["Order the oak", "shop", 1, 3, true], ["Paint the sign", "shop", 1, 12, true], ["Fit the lights", "shop", 1, 10, false], ["Hang the door", "shop", 3, 8, false],
  ["Draw the calendar", "app", 2, 9, true], ["Write the welcome text", "app", 0, 5, false], ["Test with five customers", "app", 1, 14, false], ["Connect the payments", "app", 1, 11, false], ["Fix the reminder email", "app", 2, 4, false],
  ["Book the stand", "fair", 0, 2, true], ["Plan the workshop", "fair", 2, 7, false], ["Print the flyers", "fair", 3, 3, false],
].map(([title, project, who, hours, done], id) => ({ id, title, project, who, hours, done }));
const nameOf = (id) => PROJECTS.find((project) => project.id === id).name;
const range = (project) => `Week ${project.start + 1} to ${project.start + project.weeks}`;

/** A round tick that draws itself. */
function Tick({ task, onToggle }) {
  return (
    <button type="button" role="checkbox" aria-checked={task.done} aria-label={task.title} onClick={() => onToggle(task.id)} className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-full ${press} ${focusRing}`}>
      <span className={`grid size-7 place-items-center rounded-full border-2 transition-colors duration-300 ${task.done ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground"}`}><svg aria-hidden="true" viewBox="0 0 16 16" className="size-4"><motion.path d="M3 8.5L6.5 12L13 4.5" initial={false} animate={{ pathLength: task.done ? 1 : 0, opacity: task.done ? 1 : 0 }} transition={{ duration: 0.25 }} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
    </button>
  );
}

function Home({ tasks, onToggle, onOpen, news }) {
  const done = tasks.filter((task) => task.done);
  const mine = tasks.filter(({ who }) => who === 0);
  const hours = (list) => list.reduce((sum, task) => sum + task.hours, 0);
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0 space-y-4">
        <dl className="grid grid-cols-3 gap-2 sm:gap-4">
          {[["Tasks done", done.length], ["Still open", tasks.length - done.length], ["Hours left", hours(tasks) - hours(done)]].map(([name, value], order) => <Rise key={name} order={order} className={`flex flex-col-reverse justify-between gap-6 rounded-[1.75rem] border p-4 sm:p-6 ${order ? "border-border bg-card text-foreground" : "border-primary bg-primary text-primary-foreground"}`}><dd className="text-4xl font-extrabold tracking-tight sm:text-5xl"><Count value={value} /></dd><dt className="text-sm font-semibold">{name}</dt></Rise>)}
        </dl>
        <ul className="grid gap-4 md:grid-cols-3">
          {PROJECTS.map(({ id, name }, row) => {
            const own = tasks.filter(({ project }) => project === id).sort((a, b) => a.done - b.done);
            const ready = own.filter((task) => task.done).length;
            return (
              <li key={id}>
                <Rise order={row + 2} className="h-full"><button type="button" onClick={() => onOpen(id)} className={`flex h-full w-full cursor-pointer flex-col text-left ${panel} ${press} ${focusRing}`}>
                  <span aria-hidden="true" className="flex h-36 w-full flex-col gap-1.5 md:h-48">{own.map((task, index) => <motion.span key={task.id} layout initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.1 + row * 0.08 + index * 0.05, duration: 0.4 }} style={{ flexGrow: task.hours }} className={`min-h-2 basis-0 origin-left rounded-xl transition-colors duration-500 ${task.done ? "bg-primary" : "bg-muted"}`} />)}</span>
                  <span className="mt-4 block font-bold text-foreground">{name}</span><span className="block text-sm text-secondary">{ready} of {own.length} done</span>
                </button></Rise>
              </li>
            );
          })}
        </ul>
        <Rise order={4} className={panel}><h2 className={`${heading} mb-5`}>Finished tasks, week by week</h2><LineChart label="Finished tasks by week" data={[2, 4, 3, 6, 4, 7, 6, done.length]} names={["Week 16", "Week 17", "Week 18", "Week 19", "Week 20", "Week 21", "Week 22", "Week 23"]} /></Rise>
      </div>
      <aside aria-label="You and the team" className="space-y-4">
        <Rise order={1} className={`${panel} text-center`}><div className="mx-auto w-fit"><Face src={TEAM[0].photo} size="xl" /></div><p className="mt-3 font-bold text-foreground">Amara Osei</p><p className="text-sm text-secondary">{mine.filter((task) => !task.done).length} open for you</p>
          <ul className="mt-4 text-left">{mine.map((task) => <li key={task.id} className="flex items-center gap-1 py-0.5"><Tick task={task} onToggle={onToggle} /><span className={`min-w-0 flex-1 text-sm font-semibold transition-colors ${task.done ? "text-secondary line-through" : "text-foreground"}`}>{task.title}</span></li>)}</ul></Rise>
        <Rise order={3} className={panel}><h2 className={heading}>What happened</h2>
          <ol className="mt-4 space-y-4" aria-live="polite">{news.slice(0, 5).map(({ id, who, text, when }) => <motion.li key={id} layout initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }} className="flex gap-3 text-sm"><Face src={TEAM[who].photo} size="sm" /><p className="min-w-0 flex-1 text-foreground"><b>{TEAM[who].name}</b> {text}<span className="block text-secondary">{when}</span></p></motion.li>)}</ol></Rise>
      </aside>
    </div>
  );
}

function Tasks({ tasks, onToggle, onAdd, project, setProject, query }) {
  const [draft, setDraft] = useState("");
  const shown = tasks.filter((task) => (project === "all" || task.project === project) && task.title.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => a.done - b.done);
  const add = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onAdd(draft.trim(), project === "all" ? PROJECTS[0].id : project);
    setDraft("");
  };
  return (
    <div className={panel}>
      <Choice size="md" value={project} onChange={setProject} options={[["all", "All"], ...PROJECTS.map(({ id, name }) => [id, name])]} />
      <form onSubmit={add} className="mt-4 flex items-end gap-2"><div className="flex-1"><Input label="New task" labelClassName="sr-only" placeholder={`New task for ${nameOf(project === "all" ? PROJECTS[0].id : project)}`} value={draft} onChange={(event) => setDraft(event.target.value)} /></div><Button type="submit" className="shrink-0 rounded-full" disabled={!draft.trim()} iconBefore={<Plus size={16} aria-hidden="true" />}>Add</Button></form>
      <ul className="mt-4 space-y-2">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((task) => (
            <motion.li key={task.id} layout initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 380, damping: 34 }} className={`flex items-center gap-2 rounded-3xl p-2 pr-4 transition-colors duration-300 ${task.done ? "" : "bg-muted"}`}>
              <Tick task={task} onToggle={onToggle} />
              <p className="min-w-0 flex-1"><span className={`block font-semibold ${task.done ? "text-secondary line-through" : "text-foreground"}`}>{task.title}</span><span className="block text-sm text-secondary">{nameOf(task.project)}, {task.hours} hours</span></p>
              <Face src={TEAM[task.who].photo} size="sm" /><span className="hidden w-14 text-sm text-secondary sm:block"><span className="sr-only">For </span>{TEAM[task.who].name}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!shown.length && <p className="p-8 text-center text-secondary">No task matches that.</p>}
    </div>
  );
}

function Plan({ projects, onShift }) {
  const [width, setWidth] = useState(0);
  const busiest = Math.max(...Array.from({ length: WEEKS }, (_, week) => projects.filter(({ start, weeks }) => week >= start && week < start + weeks).length));
  return (
    <div className={panel}>
      <div ref={(node) => { if (node && node.offsetWidth !== width) setWidth(node.offsetWidth); }} className="relative">
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-10">{Array.from({ length: WEEKS }, (_, week) => <span key={week} className={week % 2 ? "" : "rounded-2xl bg-muted"} />)}</div>
        <div aria-hidden="true" className="relative grid grid-cols-10 py-3 text-center text-xs font-semibold text-secondary">{Array.from({ length: WEEKS }, (_, week) => <span key={week}>{week + 1}</span>)}</div>
        <ul className="relative space-y-6 pb-6 pt-2">
          {projects.map((project, order) => {
            const { id, name, start, weeks } = project;
            const room = WEEKS - weeks;
            return (
              <li key={id}>
                <motion.div layout="position" drag="x" dragSnapToOrigin dragMomentum={false} whileDrag={{ scaleY: 1.08 }} onDragEnd={(_, { offset }) => onShift(id, Math.round(offset.x / (width / WEEKS)))} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: order * 0.08, type: "spring", stiffness: 300, damping: 30 }} style={{ marginLeft: `${start * 10}%`, width: `${weeks * 10}%` }} className={`flex h-16 cursor-grab touch-pan-y items-center rounded-3xl px-4 font-bold active:cursor-grabbing sm:px-5 ${order === 1 ? "bg-foreground text-background" : "bg-primary text-primary-foreground"}`}><span className="truncate text-sm sm:text-base">{name}</span></motion.div>
                <div className="mt-2 flex items-center gap-1 rounded-full bg-card">
                  <IconButton variant="ghost" size="sm" className="rounded-full" aria-label={`${name} one week earlier`} disabled={!start} onClick={() => onShift(id, -1)} icon={<ArrowLeft size={16} aria-hidden="true" />} />
                  <IconButton variant="ghost" size="sm" className="rounded-full" aria-label={`${name} one week later`} disabled={start === room} onClick={() => onShift(id, 1)} icon={<ArrowRight size={16} aria-hidden="true" />} />
                  <span aria-live="polite" className="text-sm text-secondary"><span className="sr-only">{name}: </span>{range(project)}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <p role="status" className="mt-4 rounded-2xl bg-foreground p-5 font-semibold text-background">{busiest === 3 ? "All three projects overlap in one of the weeks. That is a lot at once." : busiest === 2 ? "At most two projects run at the same time." : "One project at a time. Calm and clear."}</p>
    </div>
  );
}

function Team({ tasks, onPass }) {
  const load = TEAM.map((_, who) => tasks.filter((task) => task.who === who && !task.done).reduce((sum, task) => sum + task.hours, 0));
  const free = load.indexOf(Math.min(...load));
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {TEAM.map(({ name, photo }, who) => {
        const full = load[who] > ROOM;
        return (
          <Rise key={name} order={who} className={panel}>
            <div className="flex items-center gap-4"><Face src={photo} size="lg" /><div className="flex-1"><h2 className="text-lg font-bold text-foreground">{name}</h2><p className="text-sm text-secondary">{full ? `${load[who] - ROOM} hours too many` : `Room for ${ROOM - load[who]} more hours`}</p></div><p className="text-3xl font-extrabold tracking-tight text-foreground"><Count value={load[who]} /><span className="text-sm font-semibold text-secondary"> h</span></p></div>
            <div aria-hidden="true" className="relative mt-5 h-5 overflow-hidden rounded-full bg-muted"><motion.span initial={{ width: 0 }} animate={{ width: `${Math.min(100, (load[who] / 40) * 100)}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} className={`absolute inset-y-0 left-0 rounded-full ${full ? "bg-foreground" : "bg-primary"}`} /><span className="absolute inset-y-0 w-1 bg-card" style={{ left: `${(ROOM / 40) * 100}%` }} /></div>
            <ul className="mt-4 space-y-2">
              {tasks.filter((task) => task.who === who && !task.done).map((task) => (
                <motion.li key={task.id} layoutId={`task-${task.id}`} transition={{ type: "spring", stiffness: 320, damping: 32 }} className="flex items-center gap-2 rounded-2xl bg-muted py-1.5 pl-4 pr-1.5 text-sm"><span className="min-w-0 flex-1 truncate font-semibold text-foreground">{task.title}</span><span className="text-secondary">{task.hours} h</span>{who !== free ? <IconButton variant="ghost" size="sm" className="rounded-full" aria-label={`Pass ${task.title} to ${TEAM[free].name}`} title={`Pass to ${TEAM[free].name}`} onClick={() => onPass(task.id, free)} icon={<Shuffle size={15} aria-hidden="true" />} /> : <span className="size-9" />}</motion.li>
              ))}
            </ul>
          </Rise>
        );
      })}
    </div>
  );
}

const NEWS = [[3, "asked about the workshop date", "08:40"], [2, "finished Draw the calendar", "Yesterday"], [1, "finished Paint the sign", "Yesterday"], [1, "finished Order the oak", "Monday"]].map(([who, text, when], index) => ({ id: -index, who, text, when }));

export default function ProjectsDashboard() {
  const nav = useScreens(SCREENS);
  const [screen, go] = nav;
  const [loading, reload] = useLoading();
  const chat = useChat(THREADS);
  const [tasks, setTasks] = useState(TASKS);
  const [project, setProject] = useState("all");
  const [projects, setProjects] = useState(PROJECTS);
  const [news, setNews] = useState(NEWS);
  const [query, setQuery] = useState("");
  const [small, setSmall] = useState(false);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const tell = (text) => setNews((list) => [{ id: list.length, who: 0, text, when: "Just now" }, ...list]);
  const change = (id, next) => setTasks((list) => list.map((task) => (task.id === id ? { ...task, ...next } : task)));
  const toggle = (id) => {
    const { title, done } = tasks.find((task) => task.id === id);
    change(id, { done: !done });
    tell(`${done ? "opened" : "finished"} ${title}${done ? " again" : ""}`);
  };
  const pass = (id, who) => {
    change(id, { who });
    tell(`passed ${tasks.find((task) => task.id === id).title} to ${TEAM[who].name}`);
  };
  const addTask = (title, id) => {
    setTasks((list) => [{ id: list.length, title, project: id, who: 0, hours: 2, done: false }, ...list]);
    tell(`added ${title}`);
  };
  const quickAdd = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    addTask(draft.trim(), PROJECTS[0].id);
    setDraft("");
    setAdding(false);
    open("all");
  };
  const shift = (id, by) => setProjects((list) => list.map((item) => (item.id === id ? { ...item, start: Math.min(WEEKS - item.weeks, Math.max(0, item.start + by)) } : item)));
  const open = (id) => {
    setProject(id);
    setQuery("");
    go("tasks");
  };
  const search = (text) => {
    setQuery(text);
    setProject("all");
    if (text) go("tasks");
  };
  const look = { value: screen, onChange: go, name: "side", itemClass: `w-full gap-3 rounded-2xl py-2.5 text-sm font-semibold ${small ? "justify-center [&>span:last-child]:hidden" : "px-4"}`, onClass: "text-primary-foreground", offClass: "text-secondary hover:text-foreground", markClass: "rounded-2xl bg-primary", className: "space-y-1" };
  const group = (text) => (small ? <div aria-hidden="true" className="mx-3 my-4 h-1 rounded-full bg-muted" /> : <p className="px-4 pb-2 pt-6 text-xs font-bold text-secondary">{text}</p>);
  const tab = "flex-col justify-center gap-1 rounded-2xl py-2 text-xs font-semibold";
  return (
    <>
      <style>{THEME}</style>
      <Frame className="min-h-dvh bg-background lg:flex lg:bg-muted lg:gap-3 lg:p-3">
        <aside aria-label="Sawhorse" className={`sticky top-3 hidden h-[calc(100dvh-1.5rem)] shrink-0 flex-col overflow-y-auto overflow-x-hidden rounded-[2rem] bg-card p-3 transition-[width] duration-300 motion-reduce:transition-none lg:flex ${small ? "w-20" : "w-64"}`}>
          <p className={`flex items-center gap-3 py-3 text-lg font-extrabold tracking-tight text-foreground ${small ? "justify-center" : "px-3"}`}><Hammer size={24} aria-hidden="true" className="text-(--lift)" /><span className={small ? "sr-only" : ""}>Sawhorse</span></p>
          {group("Work")}<NavButtons label="Work" items={SCREENS.slice(0, 3)} {...look} />
          {group("People")}<NavButtons label="People" items={SCREENS.slice(3)} {...look} />
          {group("Projects")}
          <ul className="space-y-1">
            {PROJECTS.map(({ id, name }) => {
              const own = tasks.filter((task) => task.project === id);
              const share = own.filter(({ done }) => done).length / own.length;
              return (
                <li key={id}>
                  <button type="button" title={name} aria-label={`${name}, ${Math.round(share * 100)}% done`} onClick={() => open(id)} className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl text-left text-sm font-semibold text-secondary transition-colors hover:text-foreground ${small ? "justify-center" : "px-4"} ${press} ${focusRing}`}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0 -rotate-90"><circle cx="12" cy="12" r="9" fill="none" strokeWidth="5" className="stroke-muted" /><motion.circle cx="12" cy="12" r="9" fill="none" strokeWidth="5" initial={false} animate={{ pathLength: share }} className="stroke-primary" /></svg>
                    {!small && <span aria-hidden="true" className="flex-1 truncate">{name}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className={`mt-auto flex items-center gap-3 pt-5 ${small ? "justify-center" : "px-2"}`}><Avatar src={TEAM[0].photo} alt="Amara Osei" size="md" />{!small && <p className="min-w-0 text-sm"><span className="block truncate font-bold text-foreground">Amara Osei</span><span className="text-secondary">Workshop lead</span></p>}</div>
        </aside>
        <div className="min-w-0 flex-1 bg-background lg:rounded-[2rem]">
          <header className="flex items-center gap-3 px-4 pt-4 sm:px-7 lg:pt-5">
            <IconButton variant="secondary" className="shrink-0 rounded-full max-lg:hidden" aria-label={small ? "Open the sidebar" : "Fold the sidebar"} aria-expanded={!small} onClick={() => setSmall(!small)} icon={small ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />} />
            <p className="hidden items-center gap-1.5 text-sm text-secondary lg:flex">{SCREENS.findIndex(([id]) => id === screen) < 3 ? "Work" : "People"}<ChevronRight size={14} aria-hidden="true" /><b className="text-foreground">{SCREENS.find(([id]) => id === screen)[1]}</b></p>
            <Hammer size={26} aria-hidden="true" className="shrink-0 text-(--lift) lg:hidden" />
            <div className="mx-auto w-full max-w-md"><Input type="search" label="Search tasks" labelClassName="sr-only" placeholder="Search tasks" prefixIcon={Search} value={query} onChange={(event) => search(event.target.value)} /></div>
            <IconButton variant="secondary" className="shrink-0 rounded-full lg:hidden" aria-label="Messages" onClick={() => go("chat")} icon={<MessageCircle size={20} aria-hidden="true" />} />
            <Button className="shrink-0 rounded-full max-lg:hidden" iconBefore={<Plus size={16} aria-hidden="true" />} onClick={() => setAdding(true)}>New task</Button>
          </header>
          <main className="overflow-x-clip px-4 pb-32 pt-6 sm:px-7 lg:pb-7">
            <header className="mb-5 flex items-center justify-between gap-4"><div><h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{TITLES[screen][0]}</h1><p className="mt-1 text-secondary">{TITLES[screen][1]}</p></div><Reload loading={loading} onClick={reload} /></header>
            <Stage loading={loading} nav={nav} blocks={[[140, 2], [140, 2], [140, 2], [340, 4], [340, 2]]}>
              {{ home: <Home tasks={tasks} onToggle={toggle} onOpen={open} news={news} />, tasks: <Tasks tasks={tasks} onToggle={toggle} project={project} setProject={setProject} query={query} onAdd={addTask} />, plan: <Plan projects={projects} onShift={shift} />, team: <Team tasks={tasks} onPass={pass} />, chat: <DashboardMessages chat={chat} /> }[screen]}
            </Stage>
          </main>
        </div>
        <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-[2fr_4.5rem_2fr] bg-card px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2.5 lg:hidden">
          {[[0, 1], [2, 4]].map((pair, side) => <NavButtons key={side} label={side ? "Phone, right" : "Phone, left"} name="tabs" items={pair.map((index) => SCREENS[index])} value={screen} onChange={go} className={`grid grid-cols-2 gap-1 ${side ? "order-3" : ""}`} itemClass={tab} onClass="text-(--lift)" offClass="text-secondary" markClass="rounded-2xl bg-muted" />)}
          <button type="button" aria-label="New task" onClick={() => setAdding(true)} className={`order-2 mx-auto -mt-8 grid size-16 cursor-pointer place-items-center rounded-full border-[5px] border-card bg-primary text-primary-foreground ${press} ${focusRing}`}><Plus size={28} aria-hidden="true" /></button>
        </div>
        <Drawer isOpen={adding} onClose={() => setAdding(false)} position="bottom" size="auto" ariaLabel="New task" panelClassName="mx-auto max-w-xl rounded-t-[2rem] bg-card text-foreground">
          <form onSubmit={quickAdd} className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"><h2 className="text-2xl font-extrabold tracking-tight">New task</h2><p className="mb-5 mt-1 text-secondary">It goes to New shop front, with your name on it.</p><Input label="What needs doing?" autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} /><div className="mt-5 grid grid-cols-2 gap-2"><Button variant="secondary" className="rounded-full" onClick={() => setAdding(false)}>Not now</Button><Button type="submit" className="rounded-full" disabled={!draft.trim()}>Add it</Button></div></form>
        </Drawer>
      </Frame>
    </>
  );
}
