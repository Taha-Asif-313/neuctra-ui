"use client";

import { useState } from "react";
import { Button, DatePicker, Input, Select } from "@neuctra/ui";

const REASONS = ["Something hurts", "Just a check-up", "It is for my child", "I am nervous"];
const TIMES = ["09:00", "09:40", "11:20", "14:00", "15:40", "16:30"];
const today = () => new Date(new Date().setHours(0, 0, 0, 0));
const closed = (day) => [0, 6].includes(day.getDay()); // Sunday and Saturday
const field = "rounded-xl! bg-background!";

/** reason: which reason is filled in when the form opens. */
export default function VisitBooking({ reason = REASONS[1] }) {
  const [why, setWhy] = useState(reason);
  const [day, setDay] = useState(null);
  const [time, setTime] = useState(TIMES[2]);
  const [sent, setSent] = useState(false);
  const when = `${day ? day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "The next free day"}, ${time}`;
  return (
    <section id="book" className="mx-auto max-w-7xl scroll-mt-17 px-4 py-3 text-foreground sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <div className="grid flex-1 grid-rows-[1fr_auto] gap-1 rounded-3xl bg-muted p-2 sm:p-3 lg:grid-cols-[1fr_1.3fr] lg:grid-rows-1">
        <div className="relative min-h-20 overflow-hidden rounded-2xl"><img src="/gallery/photos/dentist-exam.webp" alt="A dentist checks the teeth of a man in the chair" width={667} height={1000} loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_30%]" /></div>
        <div className="self-center p-3 sm:p-6">
          <h2 className="text-balance text-2xl font-semibold leading-[1.04] tracking-tight sm:text-5xl">Pick a time that suits you</h2>
          {sent ? (
            <div role="status" className="mt-5 rounded-2xl bg-background p-6 sm:p-8">
              <p className="text-2xl font-semibold tracking-tight">{when}</p>
              <p className="mt-3 leading-7 text-secondary">Reason: {why}. This is a demo, so no visit was booked.</p>
              <Button size="md" variant="outline" className="mt-6 rounded-full" onClick={() => setSent(false)}>Change it</Button>
            </div>
          ) : (
            <form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:mt-6 sm:gap-5">
              <Select triggerClassName={field} label="Reason" value={why} onValueChange={setWhy} options={REASONS.map((value) => ({ value, label: value }))} />
              <DatePicker className={field} label="Day" placeholder="Next free day" value={day} onChange={setDay} calendarProps={{ minDate: today(), isDateDisabled: closed }} />
              <fieldset className="col-span-2"><legend className="mb-2 text-sm font-medium">Time</legend><div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{TIMES.map((slot) => <button key={slot} type="button" aria-pressed={slot === time} onClick={() => setTime(slot)} className={`min-h-11 cursor-pointer rounded-xl font-semibold tabular-nums transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${slot === time ? "bg-foreground text-background" : "bg-background hover:text-primary"}`}>{slot}</button>)}</div></fieldset>
              <Input inputClassName={field} label="Name" name="name" autoComplete="name" required />
              <Input inputClassName={field} label="Mobile" name="mobile" type="tel" autoComplete="tel" required />
              <Button type="submit" size="lg" className="h-13 rounded-full col-span-2 font-semibold">Ask for this time</Button>
              <p className="text-sm leading-6 text-secondary col-span-2">We text you to confirm, and again the day before. Moving a visit is free until then.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
