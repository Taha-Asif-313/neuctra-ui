"use client";

import { useState } from "react";
import { Button, Input, Select } from "@neuctra/ui";
import { MapPin, Phone } from "lucide-react";

const THEME =
  "[--primary:#0f766e] [--color-primary:#0f766e] [--color-primary-foreground:#fff] [--primary-foreground:#fff] [--color-card:#eef7f5] dark:[--primary:#5eead4] dark:[--color-primary:#5eead4] dark:[--color-primary-foreground:#042f2e] dark:[--primary-foreground:#042f2e] dark:[--color-background:#061312] dark:[--background:#061312] dark:[--color-card:#0b1f1d] dark:[--color-border:#17403b] dark:[--border:#17403b]";

const NEEDS = [
  { id: "pain", label: "Something hurts", title: "Come today", text: "We keep four visits open every morning for pain. Call before ten, or pick a time below.", minutes: 30, price: "$60, taken off any treatment" },
  { id: "check", label: "Just a check-up", title: "Half an hour, twice a year", text: "A look, a clean and a plain answer about what can wait.", minutes: 30, price: "$85" },
  { id: "child", label: "It is for my child", title: "The first visit is a ride in the chair", text: "No tools the first time. They count their teeth, you ask your questions.", minutes: 20, price: "Free under six" },
  { id: "nervous", label: "I am nervous", title: "You hold the stop button", text: "Raise a hand and we stop. Longer visits, one dentist, and no surprises.", minutes: 45, price: "$85, no extra charge" },
];
const TEAM = [["Dr Aisha Noor", "Dentist", "person-6"], ["Dr Ben Holt", "Dentist, children", "person-2"], ["Carla Reyes", "Hygienist", "person-1"]];
const TIMES = ["09:00", "09:40", "11:20", "14:00", "15:40"];

export default function Clinic() {
  const [needId, setNeedId] = useState("nervous");
  const [time, setTime] = useState(TIMES[2]);
  const [sent, setSent] = useState(false);
  const need = NEEDS.find((item) => item.id === needId);
  const choose = (id) => { setNeedId(id); setSent(false); };

  return (
    <div className={`${THEME} bg-background text-foreground`}>
      <div className="bg-primary text-primary-foreground"><p className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-6 gap-y-1 px-5 py-2.5 text-sm"><a href="tel:+15550123" className="flex items-center gap-2 underline-offset-4 hover:underline"><Phone size={14} aria-hidden="true" /> +1 555 0123</a><span className="flex items-center gap-2"><MapPin size={14} aria-hidden="true" /> 40 Park Row, next to the library</span></p></div>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5"><a href="#top" className="text-xl font-semibold tracking-tight">Brightside Dental</a><a href="#book" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Book a visit</a></header>

      <main id="top">
        <section className="px-3 sm:px-5">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-card px-5 pb-10 pt-14 sm:px-14 sm:pt-20">
            <img src="/gallery/photos/clinic.webp" alt="A bright treatment room with a dental chair by the window" width={1200} height={800} className="relative mb-8 aspect-[3/2] w-full rounded-2xl object-cover lg:absolute lg:inset-y-6 lg:right-6 lg:mb-0 lg:aspect-auto lg:h-[calc(100%-3rem)] lg:w-[40%]" />
            <h1 className="relative max-w-xl text-5xl font-semibold leading-none tracking-tight sm:text-7xl">What brings you in?</h1>
            <div role="group" aria-label="Reason for your visit" className="relative mt-10 flex max-w-lg flex-wrap gap-3">
              {NEEDS.map((item) => <Button key={item.id} size="lg" variant={needId === item.id ? "default" : "outline"} aria-pressed={needId === item.id} onClick={() => choose(item.id)}>{item.label}</Button>)}
            </div>
            <div aria-live="polite" className="relative mt-10 max-w-lg rounded-2xl bg-background p-6 sm:p-8"><h2 className="text-2xl font-semibold tracking-tight">{need.title}</h2><p className="mt-3 leading-7 text-secondary">{need.text}</p><p className="mt-5 flex flex-wrap gap-x-8 gap-y-1 text-sm font-medium text-primary"><span>{need.minutes} minutes</span><span>{need.price}</span></p></div>
          </div>
        </section>

        <section id="book" className="mx-auto grid max-w-6xl scroll-mt-6 gap-12 px-5 py-20 lg:grid-cols-[1fr_1.2fr] lg:py-28">
          <div><h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Thursday has room</h2><p className="mt-4 max-w-sm leading-7 text-secondary">Pick a time. We text you to confirm, and again the day before.</p>
            <div role="group" aria-label="Time" className="mt-8 flex flex-wrap gap-2">{TIMES.map((slot) => <Button key={slot} variant={time === slot ? "default" : "outline"} aria-pressed={time === slot} onClick={() => { setTime(slot); setSent(false); }} className="tabular-nums">{slot}</Button>)}</div>
          </div>
          <form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="space-y-5 rounded-2xl border border-border p-6 sm:p-8">
            <Select label="Reason" options={NEEDS.map(({ id, label }) => ({ value: id, label }))} value={needId} onValueChange={choose} />
            <div className="grid gap-5 sm:grid-cols-2"><Input label="Name" name="name" required /><Input label="Mobile" name="mobile" type="tel" required /></div>
            <Button type="submit" size="lg" fullWidth>Ask for Thursday at {time}</Button><p role="status" className="text-sm text-primary">{sent && "Thank you. This is a demo, so no visit was booked."}</p>
          </form>
        </section>

        <section className="border-t border-border"><div className="mx-auto max-w-6xl px-5 py-20"><h2 className="text-3xl font-semibold tracking-tight">You will see the same face each time</h2><ul className="mt-10 grid gap-8 sm:grid-cols-3">{TEAM.map(([name, role, photo]) => <li key={name} className="flex items-center gap-4"><img src={`/gallery/photos/${photo}.webp`} alt="" width={400} height={400} loading="lazy" className="size-24 rounded-2xl object-cover" /><div><h3 className="font-semibold">{name}</h3><p className="text-secondary">{role}</p></div></li>)}</ul></div></section>
      </main>
      <footer className="bg-card"><div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6 px-5 py-10 text-sm text-secondary"><p>Monday to Friday, 08:30 to 17:30</p><p>For emergencies at night, call the number above.</p></div></footer>
    </div>
  );
}
