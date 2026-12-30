"use client";

import { useState } from "react";
import { Avatar, Button, IconButton } from "@neuctra/ui";
import { Bell, BookOpen, CalendarDays, Gift, Heart, MapPin } from "lucide-react";

const SHORTCUTS = [["Timetable", CalendarDays], ["Studios", MapPin], ["Guides", BookOpen], ["Gift cards", Gift]];
const WEEK = [
  { name: "Screen printing", when: "Thu 18:30", left: "4 places", photo: "/gallery/photos/print-frame.webp" },
  { name: "Sourdough basics", when: "Sat 09:00", left: "2 places", photo: "/gallery/photos/bread.webp" },
  { name: "Life drawing", when: "Sun 14:00", left: "9 places", photo: "/gallery/photos/drawing-hands.webp" },
];

export default function MobileHome() {
  const [joined, setJoined] = useState(false);
  const [saved, setSaved] = useState(["Sourdough basics"]);
  const save = (name) => setSaved((now) => (now.includes(name) ? now.filter((item) => item !== name) : [...now, name]));
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background pb-8 text-foreground">
      <header className="flex items-center gap-3 px-5 pt-6">
        <Avatar src="/gallery/photos/person-3.webp" alt="" size="md" />
        <div className="min-w-0 flex-1"><h1 className="text-lg font-semibold leading-tight">Good morning, Ines</h1><p className="text-sm text-secondary">You have one class today</p></div>
        <IconButton variant="outline" size="md" aria-label="Notifications" className="rounded-full" icon={<Bell size={19} aria-hidden="true" />} />
      </header>

      <section aria-label="Today" className="mx-5 mt-6 overflow-hidden rounded-3xl bg-primary text-primary-foreground">
        <img src="/gallery/photos/studio-hands.webp" alt="Hands shaping clay at a workbench" className="h-44 w-full object-cover" />
        <div className="p-5">
          <p className="text-sm">Today, 18:00 to 20:00</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Hand-built bowls</h2>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm">Dock Street studio</p>
            <Button variant="secondary" className="min-h-10 rounded-full bg-background text-foreground hover:bg-background/90" aria-pressed={joined} onClick={() => setJoined(!joined)}>{joined ? "Checked in" : "Check in"}</Button>
          </div>
        </div>
      </section>

      <nav aria-label="Shortcuts" className="mt-6 grid grid-cols-4 px-3">
        {SHORTCUTS.map(([name, Icon]) => <button key={name} type="button" className="flex flex-col items-center gap-2 rounded-xl py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-primary"><span className="grid size-12 place-items-center rounded-2xl bg-muted text-primary"><Icon size={21} aria-hidden="true" /></span>{name}</button>)}
      </nav>

      <section aria-label="This week" className="mt-7">
        <div className="flex items-center justify-between px-5"><h2 className="text-lg font-semibold">This week</h2><Button variant="link" className="px-0">See all</Button></div>
        <ul className="mt-2 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
          {WEEK.map((item) => (
            <li key={item.name} className="relative w-44 shrink-0 snap-start scroll-ml-5">
              <img src={item.photo} alt="" className="h-32 w-full rounded-2xl object-cover" />
              <IconButton size="md" variant="secondary" aria-label={`Save ${item.name}`} aria-pressed={saved.includes(item.name)} onClick={() => save(item.name)} className="absolute! right-2 top-2 rounded-full bg-background text-foreground" icon={<Heart size={17} className={saved.includes(item.name) ? "fill-current" : ""} aria-hidden="true" />} />
              <h3 className="mt-2 font-medium">{item.name}</h3>
              <p className="text-sm text-secondary">{item.when} · {item.left}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
