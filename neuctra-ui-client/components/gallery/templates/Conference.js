"use client";

import { useState } from "react";
import { Badge, Button, IconButton, ToggleGroup } from "@neuctra/ui";
import { Bookmark } from "lucide-react";

const THEME =
  "[--primary:#5b21b6] [--color-primary:#5b21b6] [--color-primary-foreground:#fff] [--primary-foreground:#fff] dark:[--primary:#c4b5fd] dark:[--color-primary:#c4b5fd] dark:[--color-primary-foreground:#1e0b3d] dark:[--primary-foreground:#1e0b3d] dark:[--color-background:#0c0714] dark:[--background:#0c0714] dark:[--color-card:#150d22] dark:[--color-border:#2f2146] dark:[--border:#2f2146]";

const TALKS = [
  { id: 1, day: "Thu", time: "09:30", title: "The first layer", who: "Lena Voss", kind: "Talk" },
  { id: 2, day: "Thu", time: "11:00", title: "Maps that admit what they do not know", who: "Idris Kane", kind: "Talk" },
  { id: 3, day: "Thu", time: "14:00", title: "Draw your own town", who: "Petra Lund", kind: "Workshop" },
  { id: 4, day: "Fri", time: "09:30", title: "Rivers move. Borders do not.", who: "Sol Reyes", kind: "Talk" },
  { id: 5, day: "Fri", time: "11:00", title: "Open data, closed doors", who: "Hana Mori", kind: "Panel" },
  { id: 6, day: "Fri", time: "13:30", title: "A walk with no route", who: "Everyone", kind: "Outside" },
];
const TICKETS = [["Both days", "$320", "Talks, workshops, lunch"], ["One day", "$190", "Thursday or Friday"], ["Student", "$60", "Both days, bring your card"]];

export default function Conference() {
  const [view, setView] = useState("Thu");
  const [mine, setMine] = useState([3]);
  const shown = TALKS.filter((talk) => (view === "Mine" ? mine.includes(talk.id) : talk.day === view));
  return (
    <div className={`${THEME} bg-background text-foreground`}>
      <main id="top">
        <section className="relative isolate flex min-h-[44rem] flex-col justify-between overflow-hidden bg-primary p-5 text-primary-foreground sm:p-8">
          {/* Contour lines: the poster is a map of nowhere. */}
          <svg aria-hidden="true" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 size-full opacity-40">
            {Array.from({ length: 16 }, (_, i) => { const r = 30 + i * 38; return <path key={i} d={`M${640 - r} 400 C${640 - r} ${400 - r * 0.9} ${640 - r * 0.3} ${400 - r * 0.7} ${640 + r * 0.2} ${400 - r * 0.85} S${640 + r * 1.2} ${400 - r * 0.2} ${640 + r} ${400 + r * 0.3} S${640 + r * 0.1} ${400 + r} ${640 - r * 0.4} ${400 + r * 0.8} S${640 - r} ${400 + r * 0.4} ${640 - r} 400Z`} fill="none" stroke="currentColor" strokeWidth="1.5" />; })}
          </svg>
          <header className="flex items-center justify-between"><a href="#top" className="font-bold">Contour 26</a><nav aria-label="Main" className="flex gap-5 text-sm font-medium"><a href="#programme" className="underline-offset-4 hover:underline">Programme</a><a href="#tickets" className="underline-offset-4 hover:underline">Tickets</a></nav></header>
          <h1 className="text-[18vw] font-bold leading-[0.8] tracking-[-0.06em] lg:text-[15rem]">Lost on<br />purpose</h1>
          <div className="flex flex-wrap items-end justify-between gap-6"><p className="max-w-sm text-lg leading-7">Two days for people who make maps, and people who ignore them.</p><p className="text-lg font-semibold">17 and 18 September<br />Harbour Hall, Bergen</p></div>
        </section>

        <section id="programme" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6"><h2 className="text-4xl font-bold tracking-tight sm:text-6xl">Programme</h2><ToggleGroup value={view} onChange={(value) => value && setView(value)} options={[{ value: "Thu", label: "Thursday" }, { value: "Fri", label: "Friday" }, { value: "Mine", label: `Mine (${mine.length})` }]} /></div>
          <ol className="mt-12 min-h-96 border-t-2 border-foreground">
            {shown.map((talk) => {
              const saved = mine.includes(talk.id);
              return (
                <li key={talk.id} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-b border-border py-7 sm:grid-cols-[7rem_1fr_7rem_auto]">
                  <p className="text-2xl font-semibold tabular-nums text-primary max-sm:col-span-2">{view === "Mine" && `${talk.day} `}{talk.time}</p><div><h3 className="text-2xl font-semibold leading-tight tracking-tight">{talk.title}</h3><p className="mt-1 text-secondary">{talk.who}</p></div>
                  <span className="hidden sm:block"><Badge text={talk.kind} variant="outline" /></span><IconButton size="lg" variant={saved ? "soft" : "ghost"} aria-pressed={saved} aria-label={`${saved ? "Remove" : "Save"} ${talk.title}`} icon={<Bookmark size={20} className={saved ? "fill-current" : ""} />} onClick={() => setMine((list) => (saved ? list.filter((id) => id !== talk.id) : [...list, talk.id]))} />
                </li>
              );
            })}
            {!shown.length && <li className="py-20 text-center text-secondary">Save a talk and it shows up here.</li>}
          </ol>
        </section>

        <section aria-label="Last year" className="grid md:grid-cols-[1.6fr_1fr]">
          <img src="/gallery/photos/audience.webp" alt="A full, dark hall watching the stage" width={1200} height={800} loading="lazy" className="h-80 w-full object-cover sm:h-[30rem]" />
          <img src="/gallery/photos/speaker.webp" alt="A microphone in front of a blurred crowd" width={1200} height={800} loading="lazy" className="h-80 w-full object-cover max-md:hidden sm:h-[30rem]" />
        </section>

        <section id="tickets" className="scroll-mt-6 bg-card">
          <div className="mx-auto max-w-6xl px-5 py-20"><h2 className="text-4xl font-bold tracking-tight sm:text-6xl">Tickets</h2>
            <ul className="mt-12 space-y-4">{TICKETS.map(([name, price, text]) => (
              <li key={name} className="relative grid items-center gap-4 overflow-hidden rounded-2xl border border-border bg-background p-6 sm:grid-cols-[1fr_auto_auto] sm:gap-10 sm:px-10"><div><h3 className="text-2xl font-semibold">{name}</h3><p className="mt-1 text-secondary">{text}</p></div><p className="text-4xl font-bold tabular-nums sm:border-l sm:border-dashed sm:border-border sm:pl-10">{price}</p><Button size="lg" aria-label={`Get the ${name.toLowerCase()} ticket`}>Get ticket</Button></li>
            ))}</ul>
          </div>
        </section>
      </main>
      <footer className="px-5 py-10 text-center text-sm text-secondary">Contour 26. Bring good shoes.</footer>
    </div>
  );
}
