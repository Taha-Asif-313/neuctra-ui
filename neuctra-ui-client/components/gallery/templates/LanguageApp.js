"use client";

import { useState } from "react";
import { Fredoka } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@neuctra/ui";
import { BookOpen, Check, Flame, Lock, MessageCircle, RotateCcw, Route, Star, Target, X } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Face, Flip, Rise } from "./dashboardKit";
import { Phones, photo, Ring, soft, Tabs, tap, View } from "./phoneKit";

const font = Fredoka({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-[2.125rem] font-semibold leading-[1.05] tracking-[-0.025em]";
const sun = "bg-[#ffe14d] text-[#141d42]";

const SCREENS = [["path", "Your path"], ["lesson", "Lesson"], ["words", "Words"], ["talk", "Talk"], ["streak", "Streak"], ["goal", "Goal"]];
const TABS = [["path", "Path", Route], ["words", "Words", BookOpen], ["talk", "Talk", MessageCircle], ["streak", "Streak", Flame], ["goal", "Goal", Target]];
const UNITS = ["Hello", "At the table", "Finding the way", "Family", "Last month"];
// [English, the right Italian words in order, extra words]
const LINES = [
  ["The coffee is hot", ["Il", "caffè", "è", "caldo"], ["freddo", "la"]],
  ["We would like two plates", ["Vorremmo", "due", "piatti"], ["tre", "piatto"]],
  ["The bread is on the table", ["Il", "pane", "è", "sul", "tavolo"], ["sotto", "la"]],
];
const WORDS = [["il pane", "bread", "Compro il pane ogni mattina."], ["la forchetta", "fork", "Manca una forchetta."], ["il conto", "the bill", "Il conto, per favore."], ["caldo", "hot", "Attento, è caldo."], ["ancora", "more, still", "Ancora un po', grazie."]];
const TALK = [
  ["Buongiorno! Un tavolo per due?", [["Sì, per due, grazie.", "Yes, for two, thanks."], ["No, siamo in tre.", "No, there are three of us."]]],
  ["Perfetto. Dentro o fuori?", [["Fuori, se possibile.", "Outside, if possible."], ["Dentro, fa freddo.", "Inside, it is cold."]]],
  ["Ecco il menù. Avete domande?", [["Cosa ci consiglia?", "What do you recommend?"], ["No, tutto chiaro.", "No, all clear."]]],
  ["Benissimo. Torno subito!", []],
];

export default function LanguageApp() {
  const [stars, setStars] = useState(340);
  const [done, setDone] = useState(1);
  const [line, setLine] = useState(0);
  const [minutes, setMinutes] = useState(8);
  const [goal, setGoal] = useState(10);
  const [known, setKnown] = useState(["il pane"]);
  const app = {
    stars, done, line, minutes, goal, setGoal, known,
    next: () => { const last = line === LINES.length - 1; setLine(last ? 0 : line + 1); setStars(stars + 10); setMinutes(minutes + 1); if (last) setDone(Math.min(UNITS.length, done + 1)); return last; },
    learn: (word, yes) => { setKnown(yes ? [...new Set([...known, word])] : known.filter((item) => item !== word)); if (yes) setStars(stars + 2); },
  };
  return (
    <div className={font.className}>
      <Theme light={["#2346c7", "#2346c7", "#ffffff", "#141d42", "#505a80", "#eff2fd", "#ffffff", "#d8dff6"]} dark={["#4064e8", "#ffe14d", "#0a0e20", "#f0f3ff", "#aeb7d8", "#1a2140", "#11162d", "#2b3461"]} />
      <Phones
        name="Parley"
        screens={SCREENS}
        className="bg-background text-[#141d42] md:bg-[#ffe14d]"
        render={({ id, go }) => { const Page = PAGES[id]; return <Page {...app} go={go} />; }}
        tabs={(phone) => phone.id !== "lesson" && <Tabs app={phone} items={TABS} className="grid grid-cols-5 gap-1.5 bg-background px-4 pt-2" itemClass="min-h-14 flex-col justify-center gap-0.5 rounded-[1.25rem] text-xs font-medium" onClass="text-[#141d42]" offClass="text-secondary" markClass="rounded-[1.25rem] border-b-4 border-[#e0b800] bg-[#ffe14d]" iconSize={22} />}
      />
    </div>
  );
}

function Path({ stars, done, minutes, goal, go }) {
  return (
    <View>
      <div className="flex items-center justify-between"><h2 className={title}>Italian</h2><p className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 font-medium"><Star size={17} aria-hidden="true" className="fill-current" /><Count value={stars} /><span className="sr-only">stars</span></p></div>
      <div className={`mt-4 flex items-center gap-4 p-4 ${sun} ${soft}`}><Ring value={minutes} max={goal} className="size-16" stroke={12} track="stroke-white" line="stroke-[#2346c7]"><b className="font-semibold">{minutes}</b></Ring><p className="text-lg font-medium leading-tight">{minutes >= goal ? "Today is done. Nice." : `${goal - minutes} more ${goal - minutes === 1 ? "minute" : "minutes"} today`}</p></div>
      <ol className="relative mt-7">{UNITS.map((name, index) => {
        const state = index < done ? "done" : index === done ? "now" : "later";
        const Icon = { done: Check, now: Star, later: Lock }[state];
        const way = [0, 5, 7.5, 4, 0.5][index];
        return <li key={name} style={{ paddingLeft: `${way}rem` }} className="pb-5"><button type="button" disabled={state === "later"} onClick={() => go("lesson")} className={`flex items-center gap-3 rounded-[2rem] text-left ${tap} disabled:cursor-not-allowed`}><motion.span aria-hidden="true" animate={state === "now" ? { y: [0, -5, 0] } : { y: 0 }} transition={state === "now" ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }} className={`grid size-19 shrink-0 place-items-center rounded-[1.75rem] border-b-[6px] [corner-shape:squircle] ${state === "done" ? "border-[#e0b800] bg-[#ffe14d] text-[#141d42]" : state === "now" ? "border-[#172f8c] bg-primary text-white" : "border-border bg-muted text-secondary"}`}><Icon size={27} className={state === "now" ? "fill-current" : ""} /></motion.span><span className="font-medium leading-tight">{name}<span className="block text-sm font-normal text-secondary">{{ done: "Done", now: "Start here", later: "Later" }[state]}</span></span></button></li>;
      })}</ol>
    </View>
  );
}

function Lesson({ line, next, go }) {
  const [english, right, extra] = LINES[line];
  const pool = [...right, ...extra].sort((a, b) => a.localeCompare(b, "it"));
  const [picked, setPicked] = useState([]);
  const [result, setResult] = useState(null);
  const check = () => setResult(picked.map((place) => pool[place]).join(" ") === right.join(" "));
  const on = () => { setPicked([]); setResult(null); if (result && next()) go("path"); };
  return (
    <View foot={<div className={`-mx-5 -mb-5 -mt-3 min-h-34 px-5 pb-6 pt-4 transition-colors duration-300 ${result === null ? "" : result ? sun : "bg-[#ffd9d4] text-[#141d42]"}`}><p role="status" className="mb-3 min-h-7 text-lg font-medium">{result === null ? "" : result ? "Esatto! That is it." : "Not quite. Try once more."}</p><Button size="lg" fullWidth className="rounded-[1.25rem]!" disabled={!picked.length} onClick={result === null ? check : on}>{result === null ? "Check" : result ? "Next" : "Try again"}</Button></div>}>
      <div className="flex items-center gap-3"><button type="button" aria-label="Leave lesson" onClick={() => go("path")} className={`-ml-2 grid size-11 place-items-center rounded-full ${tap}`}><X size={22} aria-hidden="true" /></button><span role="img" aria-label={`Line ${line + 1} of ${LINES.length}`} className="h-4 flex-1 overflow-hidden rounded-full bg-muted"><motion.span initial={false} animate={{ scaleX: (line + (result ? 1 : 0.15)) / LINES.length }} transition={{ duration: 0.6, ease: EASE }} className="block size-full origin-left rounded-full bg-primary" /></span></div>
      <p className="mt-6 text-secondary">Say it in Italian</p><h2 className={title}>{english}</h2>
      <div aria-label="Your answer" role="group" className="mt-6 flex min-h-32 flex-wrap content-start gap-2 rounded-[2rem] bg-muted p-3 [corner-shape:squircle]">{picked.map((place, index) => <motion.button key={place} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.22, ease: EASE }} type="button" aria-label={`Take back ${pool[place]}`} disabled={result !== null} onClick={() => setPicked(picked.filter((_, at) => at !== index))} className={`h-12 rounded-2xl border-b-4 border-[#172f8c] bg-primary px-4 text-lg font-medium text-white ${tap}`}>{pool[place]}</motion.button>)}</div>
      <div role="group" aria-label="Words to choose from" className="mt-6 flex flex-wrap justify-center gap-2">{pool.map((word, place) => { const used = picked.includes(place); return <button key={word + place} type="button" disabled={used || result !== null} onClick={() => setPicked([...picked, place])} className={`h-12 rounded-2xl border-2 border-b-4 border-border px-4 text-lg font-medium ${tap} ${used ? "bg-muted text-transparent" : "bg-card"}`}>{word}</button>; })}</div>
    </View>
  );
}

function Words({ known, learn }) {
  const [at, setAt] = useState(1);
  const [turned, setTurned] = useState(false);
  const [word, meaning, example] = WORDS[at];
  const answer = (yes) => { learn(word, yes); setTurned(false); setAt((at + 1) % WORDS.length); };
  return (
    <View className="flex flex-col">
      <h2 className={title}>{known.length} of {WORDS.length} words stick</h2>
      <motion.div key={word} initial={{ opacity: 0, x: 60, rotate: 4 }} animate={{ opacity: 1, x: 0, rotate: 0 }} transition={{ duration: 0.45, ease: EASE }} className="mt-5 min-h-80 flex-1 [perspective:1000px]">
        <button type="button" onClick={() => setTurned(!turned)} aria-label={turned ? `${word} means ${meaning}. Turn back` : `${word}. Turn card`} className={`size-full ${soft} ${tap}`}><motion.span initial={false} animate={{ rotateY: turned ? 180 : 0 }} transition={{ duration: 0.55, ease: EASE }} className="relative block size-full [transform-style:preserve-3d]">
          <span className={`absolute inset-0 flex flex-col items-center justify-center p-6 [backface-visibility:hidden] ${sun} ${soft}`}><b className="text-5xl font-semibold tracking-tight">{word}</b><span className="mt-6 flex items-center gap-2"><RotateCcw size={17} aria-hidden="true" />Tap to turn</span></span>
          <span className={`absolute inset-0 flex flex-col items-center justify-center bg-[#2346c7] p-6 text-white [backface-visibility:hidden] [transform:rotateY(180deg)] ${soft}`}><b className="text-4xl font-semibold tracking-tight">{meaning}</b><span className="mt-5 text-balance text-lg">{example}</span></span>
        </motion.span></button>
      </motion.div>
      <div className="mt-4 grid grid-cols-2 gap-3"><Button size="lg" variant="outline" className="rounded-[1.25rem]!" onClick={() => answer(false)}>Again later</Button><Button size="lg" className="rounded-[1.25rem]!" onClick={() => answer(true)}>I know it</Button></div>
    </View>
  );
}

function Talk() {
  const [said, setSaid] = useState([0]);
  const [plain, setPlain] = useState(true);
  const turn = said.length;
  const replies = TALK[turn - 1][1];
  return (
    <View>
      <div className="flex items-center gap-3"><Face src={photo("person-4")} size="lg" /><div className="flex-1"><h2 className="text-xl font-semibold leading-tight">Marco, at the restaurant</h2><p className="text-sm text-secondary">Practice talk</p></div></div>
      <div aria-live="polite" className="mt-5 grid gap-3">{TALK.slice(0, turn).map(([line], index) => <div key={line} className="contents"><motion.p lang="it" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: index ? 0.4 : 0, ease: EASE }} className="max-w-[85%] justify-self-start rounded-[1.5rem] rounded-bl-md bg-muted px-4 py-3 text-lg">{line}</motion.p>{index < turn - 1 && <motion.p lang="it" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: EASE }} className="max-w-[85%] justify-self-end rounded-[1.5rem] rounded-br-md bg-primary px-4 py-3 text-lg text-primary-foreground">{TALK[index][1][said[index + 1]][0]}</motion.p>}</div>)}</div>
      {replies.length ? <><div className="mt-7 flex items-center justify-between"><h3 className="font-medium">Your turn</h3><span className="flex items-center gap-2 text-sm text-secondary">Show English<Flip label="Show English" on={plain} onChange={setPlain} /></span></div><div className="mt-2 grid gap-2">{replies.map(([italian, english], index) => <button key={italian} type="button" onClick={() => setSaid([...said, index])} className={`min-h-16 rounded-[1.5rem] border-b-4 border-[#e0b800] px-5 py-3 text-left text-lg font-medium ${tap} ${sun}`}><span lang="it">{italian}</span>{plain && <span className="block text-sm font-normal">{english}</span>}</button>)}</div></> : <Button size="lg" className="mt-7 rounded-[1.25rem]!" iconBefore={<RotateCcw size={17} aria-hidden="true" />} onClick={() => setSaid([0])}>Talk again</Button>}
    </View>
  );
}

const PRACTISED = [1, 2, 3, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
function Streak({ stars }) {
  return (
    <View flush tabIndex={0} aria-label="Your streak" role="region">
      <div className={`px-5 pb-8 pt-7 text-center md:pt-14 ${sun}`}><motion.span aria-hidden="true" initial={{ scale: 0.6, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 12 }} className="mx-auto grid size-20 place-items-center rounded-[1.75rem] bg-[#2346c7] text-white [corner-shape:squircle]"><Flame size={40} className="fill-current" /></motion.span><h2 className="mt-3"><b className="block text-8xl font-semibold leading-none tracking-[-0.05em]"><Count value={11} /></b><span className="text-xl font-medium">days in a row</span></h2></div>
      <div className="px-5 pt-6"><h3 className="text-lg font-semibold">June</h3>
        <ol className="mt-3 grid grid-cols-7 gap-1.5">{Array.from({ length: 30 }, (_, index) => { const day = index + 1; const on = PRACTISED.includes(day); return <li key={day} aria-current={day === 18 ? "date" : undefined} className={`grid aspect-square place-items-center rounded-full text-sm font-medium ${on ? "bg-primary text-primary-foreground" : "bg-muted text-secondary"}`}>{day}{on && <span className="sr-only">, practised</span>}</li>; })}</ol>
        <dl className="mt-5 grid grid-cols-2 gap-3">{[["Days in June", PRACTISED.length], ["Stars", stars]].map(([name, value]) => <div key={name} className={`bg-muted p-4 ${soft}`}><dt className="text-secondary">{name}</dt><dd className="text-3xl font-semibold"><Count value={value} /></dd></div>)}</dl>
      </div>
    </View>
  );
}

function Goal({ goal, setGoal }) {
  const [remind, setRemind] = useState(true);
  return (
    <View>
      <h2 className={title}>How long each day?</h2>
      <div role="group" aria-label="Daily goal" className="mt-5 grid gap-2.5">{[[5, "While the kettle boils"], [10, "One bus ride"], [20, "A proper sit-down"], [30, "I leave for Rome soon"]].map(([minutes, text], order) => <Rise key={minutes} order={order}><button type="button" aria-pressed={goal === minutes} onClick={() => setGoal(minutes)} className={`flex min-h-18 w-full items-center gap-4 rounded-[1.5rem] border-b-4 px-5 text-left transition-colors duration-300 ${tap} ${goal === minutes ? "border-[#e0b800] bg-[#ffe14d] text-[#141d42]" : "border-border bg-muted"}`}><b className="w-10 text-3xl font-semibold">{minutes}</b><span className="flex-1">minutes<span className="block text-sm">{text}</span></span><AnimatePresence>{goal === minutes && <motion.span aria-hidden="true" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 500, damping: 20 }}><Check size={24} /></motion.span>}</AnimatePresence></button></Rise>)}</div>
      <div className="mt-6 flex items-center justify-between border-t border-border pt-4"><span><b className="block font-medium">Remind me</b><span className="text-sm text-secondary">Every day at 8:15</span></span><Flip label="Remind me every day" on={remind} onChange={setRemind} /></div>
    </View>
  );
}

const PAGES = { path: Path, lesson: Lesson, words: Words, talk: Talk, streak: Streak, goal: Goal };
