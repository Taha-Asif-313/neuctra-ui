"use client";

import { useEffect, useState } from "react";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { motion } from "framer-motion";
import { Button, Slider } from "@neuctra/ui";
import { ChartNoAxesColumn, Check, ChevronRight, Dumbbell, Flame, ListChecks, Minus, Plus, UserRound } from "lucide-react";
import { Theme } from "./compactKit";
import { Choice, Flip, LineChart } from "./dashboardKit";
import { Back, Phones, photo, Tabs, tap, View } from "./phoneKit";

const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", preload: false });
const tall = Barlow_Condensed({ subsets: ["latin"], weight: ["700", "800"], display: "swap", preload: false });
const big = `${tall.className} font-extrabold leading-[0.88] tracking-[-0.02em]`;
const title = `text-balance text-5xl ${big}`;

const SCREENS = [["start", "Choose a goal"], ["today", "Today"], ["plan", "Plan"], ["session", "Session"], ["progress", "Progress"], ["you", "You"]];
const TABS = [["today", "Today", Flame], ["plan", "Plan", ListChecks], ["session", "Lift", Dumbbell], ["progress", "Progress", ChartNoAxesColumn], ["you", "You", UserRound]];
const GOALS = [["Get stronger", "Heavy sets, long rests", "gym-bar"], ["Feel fitter", "Lighter sets, short rests", "gym-row"], ["Start again", "Easy weeks, one step up", "gym-rest"]];
// Each lift: name, photo, what to think about, sets, repetitions, kilos.
const LIFTS = [
  ["Deadlift", "gym-lift", "Push the floor away", 3, 5, 100],
  ["Overhead press", "gym-press", "Squeeze, then press", 3, 8, 42.5],
  ["Barbell shrug", "gym-bar", "Up, hold, slowly down", 3, 12, 60],
  ["Weighted pull-up", "gym-pull", "Chest to the bar", 2, 6, 7.5],
];
const HISTORY = { Deadlift: [80, 82.5, 85, 85, 90, 92.5, 97.5, 100], "Overhead press": [32.5, 32.5, 35, 37.5, 37.5, 40, 40, 42.5], "Barbell shrug": [40, 45, 45, 50, 50, 55, 57.5, 60] };
const WEEKS = ["8 Sept", "15 Sept", "22 Sept", "29 Sept", "6 Oct", "13 Oct", "20 Oct", "This week"];
const kilos = (value) => `${value.toLocaleString("en-GB")} kg`;
const TOTAL = LIFTS.reduce((sum, [, , , sets]) => sum + sets, 0);

export default function WorkoutApp() {
  const [goal, setGoal] = useState(0);
  const [week, setWeek] = useState([true, false, true, false, false, false, false]);
  const [target, setTarget] = useState(3);
  const [pause, setPause] = useState(90);
  const [remind, setRemind] = useState({ evening: true, record: true });
  const [at, setAt] = useState(0);
  // sets[lift] is a list of [kilos, repetitions], one for each set that is done.
  const [sets, setSets] = useState([[[100, 5]], [], [], []]);
  const [rest, setRest] = useState(0);
  const resting = rest > 0;
  useEffect(() => {
    if (!resting) return undefined;
    const timer = setInterval(() => setRest((left) => Math.max(0, left - 1)), 1000);
    return () => clearInterval(timer);
  }, [resting]);

  const count = sets.reduce((sum, list) => sum + list.length, 0);
  const lifted = sets.flat().reduce((sum, [kg, reps]) => sum + kg * reps, 0);
  const log = (set) => {
    const next = sets.map((list, index) => (index === at ? [...list, set] : list));
    setSets(next);
    if (next.flat().length === TOTAL) { setRest(0); return setWeek(week.map((done, day) => done || day === 4)); }
    setRest(pause);
    if (next[at].length === LIFTS[at][3]) setAt(next.findIndex((list, index) => list.length < LIFTS[index][3]));
  };
  const app = { goal, setGoal, week, target, setTarget, pause, setPause, remind, setRemind, at, setAt, sets, rest, setRest, count, lifted, log, restart: () => { setSets(LIFTS.map(() => [])); setAt(0); setRest(0); } };

  return (
    <div className={body.className}>
      <Theme light={["#1d3fe0", "#1d3fe0", "#eef1f8", "#0d1330", "#4b5373", "#dde3f2", "#ffffff", "#ccd4e8"]} dark={["#3d5cf5", "#a9b8ff", "#080b18", "#eef1ff", "#a9b1d3", "#1d2444", "#111630", "#2a3158"]} />
      <Phones
        name="Overhand"
        screens={SCREENS}
        className="bg-background text-white md:bg-[#1d3fe0]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => phone.id !== "start" && <Tabs app={phone} items={TABS} className="flex justify-between bg-background px-4 pt-2" itemClass="min-w-12 justify-center gap-2 rounded-xl px-3 text-sm font-semibold" onClass="text-background" offClass="text-secondary [&>span]:sr-only" markClass="rounded-xl bg-foreground" iconSize={22} />}
      />
    </div>
  );
}

function Start({ goal, setGoal, go }) {
  return (
    <View flush className="relative isolate flex flex-col justify-end bg-[#080b18] pb-0! text-white">
      {GOALS.map(([name, , image], index) => <img key={name} src={photo(image)} alt="" className={`absolute inset-x-0 top-0 -z-10 h-[62%] w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${goal === index ? "opacity-100" : "opacity-0"}`} />)}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[63%] bg-linear-to-b from-[#080b18]/60 via-transparent via-35% to-[#080b18]" />
      <p className={`absolute left-5 top-8 text-2xl md:top-14 ${big}`}>Overhand</p>
      <div className="px-5 pb-8 pt-72">
        <h2 className={`text-balance text-6xl ${big}`}>What are you lifting for?</h2>
        <div role="group" aria-label="Goal" className="mt-5 grid gap-2">{GOALS.map(([name, text], index) => <button key={name} type="button" aria-pressed={goal === index} onClick={() => setGoal(index)} className={`flex min-h-16 items-center justify-between rounded-xl px-4 text-left focus-visible:outline-white! ${tap} ${goal === index ? "bg-white text-[#0d1330]" : "bg-[#1d2444] text-white"}`}><span><b className="block font-semibold">{name}</b><span className="text-sm">{text}</span></span>{goal === index && <Check size={20} aria-hidden="true" />}</button>)}</div>
        <Button size="lg" fullWidth className="mt-4" onClick={() => go("today")}>Make my plan</Button>
      </div>
    </View>
  );
}

function Today({ goal, week, target, count, lifted, go }) {
  const trained = week.filter(Boolean).length;
  const left = Math.max(0, target - trained);
  return (
    <View>
      <h2 className={title}>{left ? `${left} more this week` : "Week done. Rest well."}</h2>
      <ol aria-label="This week" className="mt-5 grid grid-cols-7 gap-1.5">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, index) => <li key={day} aria-current={index === 4 ? "date" : undefined} className="text-center text-xs font-medium"><span className={`mb-1.5 grid h-14 place-items-center rounded-lg ${week[index] ? "bg-primary text-primary-foreground" : index === 4 ? "bg-card outline-2 -outline-offset-2 outline-foreground" : "bg-muted text-secondary"}`}>{week[index] ? <Check size={18} aria-label="Trained" /> : <span aria-hidden="true">{27 + index > 31 ? index - 4 : 27 + index}</span>}</span>{day}</li>)}</ol>
      <button type="button" onClick={() => go("session")} className={`relative isolate mt-5 flex h-80 w-full flex-col justify-end overflow-hidden rounded-2xl bg-[#080b18] p-5 text-left text-white ${tap}`}><img src={photo("gym-lift")} alt="" className="absolute inset-0 -z-20 size-full object-cover object-[45%_50%]" /><span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#080b18] to-transparent to-75%" /><span className={`text-5xl ${big}`}>Pull and press</span><span className="mt-2 flex items-center justify-between gap-3 text-sm font-medium"><span>{LIFTS.length} lifts, about 45 minutes</span><span className="flex min-h-11 items-center rounded-lg bg-white px-4 font-semibold text-[#0d1330]">{count === TOTAL ? "Look back" : count ? "Continue" : "Start"}</span></span></button>
      <dl className="mt-3 grid grid-cols-2 gap-3">{[["Sets done today", `${count} of ${TOTAL}`], ["Lifted today", kilos(lifted)]].map(([name, fact]) => <div key={name} className="rounded-2xl bg-card p-4"><dt className="text-sm text-secondary">{name}</dt><dd className={`mt-2 text-3xl tabular-nums ${big}`}>{fact}</dd></div>)}</dl>
      <p className="mt-4 text-sm text-secondary">Your goal: {GOALS[goal][0].toLowerCase()}. {GOALS[goal][1]}.</p>
    </View>
  );
}

function Plan({ sets, setAt, go }) {
  return (
    <View foot={<Button size="lg" fullWidth onClick={() => go("session")}>Go to the bar</Button>}>
      <h2 className={title}>Pull and press</h2><p className="mt-3 text-secondary">Do them in this order, or press the one that is free.</p>
      <ul className="mt-5 grid gap-3">{LIFTS.map(([name, image, , many, reps, kg], index) => {
        const done = sets[index].length;
        return <li key={name}><button type="button" onClick={() => { setAt(index); go("session"); }} className={`flex w-full items-stretch overflow-hidden rounded-2xl bg-card text-left ${tap}`}><span className="relative w-24 shrink-0"><img src={photo(image)} alt="" className="absolute inset-0 size-full object-cover" /></span><span className="flex min-h-28 min-w-0 flex-1 flex-col justify-center py-3 pl-4"><b className="text-lg font-semibold leading-tight">{name}</b><span className="mt-1 text-sm text-secondary">{many} sets of {reps}, {kilos(kg)}</span><span className="mt-3 flex gap-1.5">{Array.from({ length: many }, (_, set) => <span key={set} className={`h-1.5 w-7 rounded-full ${set < done ? "bg-primary" : "bg-muted"}`} />)}<span className="sr-only">{done} of {many} sets done</span></span></span><span className="grid w-11 place-items-center text-secondary">{done === many ? <Check size={20} aria-hidden="true" /> : <ChevronRight size={20} aria-hidden="true" />}</span></button></li>;
      })}</ul>
    </View>
  );
}

function Session({ at, sets, rest, setRest, pause, count, lifted, log, restart, go }) {
  if (count === TOTAL) return <View className="flex flex-col bg-primary text-primary-foreground"><h2 className={`text-7xl ${big}`}>That was all of it</h2><p className="mt-4">{TOTAL} sets in {LIFTS.length} lifts. Together you moved</p><p className={`mt-1 text-8xl tabular-nums ${big}`}>{kilos(lifted)}</p><div className="mt-auto grid gap-2 pt-8"><Button size="lg" fullWidth className="bg-white! text-[#0d1330]!" onClick={() => go("progress")}>See my progress</Button><Button size="lg" variant="ghost" fullWidth className="text-white! hover:bg-black/15!" onClick={restart}>Do it again</Button></div></View>;
  return <Lift key={at} lift={LIFTS[at]} done={sets[at]} {...{ rest, setRest, pause, log, go }} />;
}

function Lift({ lift: [name, image, cue, many, reps, kg], done, rest, setRest, pause, log, go }) {
  const [set, setSet] = useState({ kg, reps });
  const full = done.length >= many;
  const rows = [["Kilos", "kg", 2.5], ["Repetitions", "reps", 1]];
  return (
    <View flush foot={
      rest > 0
        ? <div className="relative isolate flex min-h-16 items-center justify-between overflow-hidden rounded-xl bg-foreground pl-4 pr-2 text-background"><motion.span aria-hidden="true" className="absolute inset-0 -z-10 origin-left bg-primary" initial={false} animate={{ scaleX: Math.min(1, rest / pause) }} transition={{ duration: 0.9, ease: "linear" }} /><p role="timer" className="text-white"><span className={`text-4xl tabular-nums ${big}`}>{Math.floor(rest / 60)}:{String(rest % 60).padStart(2, "0")}</span> <span className="ml-1 text-sm font-medium">rest</span></p><Button className="bg-white! text-[#0d1330]!" onClick={() => setRest(0)}>Skip</Button></div>
        : full ? <Button size="lg" fullWidth onClick={() => go("plan")}>Done. Pick the next lift</Button>
          : <Button size="lg" fullWidth className="min-h-16" onClick={() => log([set.kg, set.reps])}>Log set {done.length + 1} of {many}</Button>
    }>
      <div className="relative isolate flex h-60 flex-col justify-end overflow-hidden bg-[#080b18] p-5 text-white"><img src={photo(image)} alt="" className="absolute inset-0 -z-20 size-full object-cover" /><span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#080b18] to-transparent" /><Back label="Back to plan" onClick={() => go("plan")} className="absolute left-5 top-5 rounded-xl! bg-white text-[#0d1330] md:top-12" /><h2 className={title}>{name}</h2><p className="mt-2 text-sm font-medium">{cue}</p></div>
      <div className="grid gap-3 px-5 pt-5">{rows.map(([label, key, step]) => <div key={key} role="group" aria-label={label} className="flex items-center justify-between rounded-2xl bg-card p-3"><button type="button" aria-label={`Less, ${label.toLowerCase()}`} disabled={set[key] <= step} onClick={() => setSet({ ...set, [key]: set[key] - step })} className={`grid size-14 place-items-center rounded-xl bg-muted disabled:cursor-not-allowed disabled:opacity-40 ${tap}`}><Minus size={22} aria-hidden="true" /></button><p aria-live="polite" className="text-center"><span className={`block text-6xl tabular-nums ${big}`}>{set[key]}</span><span className="text-sm text-secondary">{label}</span></p><button type="button" aria-label={`More, ${label.toLowerCase()}`} onClick={() => setSet({ ...set, [key]: set[key] + step })} className={`grid size-14 place-items-center rounded-xl bg-muted ${tap}`}><Plus size={22} aria-hidden="true" /></button></div>)}
        <ol className="grid gap-2 pt-1 text-sm">{Array.from({ length: many }, (_, index) => <li key={index} className="flex justify-between"><span className="text-secondary">Set {index + 1}</span><span className="font-semibold tabular-nums">{done[index] ? `${kilos(done[index][0])} for ${done[index][1]}` : "To do"}</span></li>)}</ol>
      </div>
    </View>
  );
}

function Progress({ count }) {
  const [lift, setLift] = useState("Deadlift");
  const data = HISTORY[lift];
  return (
    <View>
      <h2 className={title}>{kilos(data.at(-1) - data[0])} more than in September</h2>
      <div className="mt-5"><Choice aria-label="Lift" value={lift} onChange={setLift} options={[["Deadlift", "Deadlift"], ["Overhead press", "Press"], ["Barbell shrug", "Shrug"]]} /></div>
      <div className="mt-3 rounded-2xl bg-card p-4"><LineChart data={data} names={WEEKS} format={kilos} label={`${lift}, best set each week`} className="h-40" /></div>
      <h3 className="mt-6 font-semibold">Sets each week</h3>
      <ul className="mt-3 grid gap-2">{[["6 Oct", 31], ["13 Oct", 28], ["20 Oct", 36], ["This week", 22 + count]].map(([name, value]) => <li key={name} className="grid grid-cols-[4.75rem_1fr_2rem] items-center gap-2 text-sm"><span className="text-secondary">{name}</span><span className="h-6 rounded-md bg-primary transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(value / 40) * 100}%` }} /><b className="text-right tabular-nums">{value}</b></li>)}</ul>
    </View>
  );
}

function You({ goal, target, setTarget, pause, setPause, remind, setRemind, go }) {
  return (
    <View>
      <div className="flex items-center gap-4"><img src={photo("gym-coach-1")} alt="" className="size-20 rounded-2xl object-cover object-top" /><div><h2 className={`text-4xl ${big}`}>Milan Bosch</h2><p className="mt-1 text-sm text-secondary">Lifting since March</p></div></div>
      <button type="button" onClick={() => go("start")} className={`mt-6 flex min-h-20 w-full items-center justify-between rounded-2xl bg-primary px-5 text-left text-primary-foreground ${tap}`}><span><span className="block text-sm">Goal</span><b className="text-lg font-semibold">{GOALS[goal][0]}</b></span><ChevronRight size={20} aria-hidden="true" /></button>
      <div className="mt-3 grid gap-7 rounded-2xl bg-card p-5"><Slider showValue label="Days a week" min={1} max={6} value={target} onChange={setTarget} /><Slider showValue label="Rest between sets" min={30} max={240} step={15} value={pause} onChange={setPause} formatValue={(value) => `${value} s`} /></div>
      <ul className="mt-3 divide-y divide-border rounded-2xl bg-card px-5">{[["evening", "Remind me at 17:00", "On training days only"], ["record", "Tell me about records", "When you lift more than before"]].map(([key, name, text]) => <li key={key} className="flex items-center justify-between gap-3 py-3"><span><b className="block font-semibold">{name}</b><span className="text-sm text-secondary">{text}</span></span><Flip label={name} on={remind[key]} onChange={(on) => setRemind({ ...remind, [key]: on })} /></li>)}</ul>
    </View>
  );
}

const PAGES = { start: Start, today: Today, plan: Plan, session: Session, progress: Progress, you: You };
