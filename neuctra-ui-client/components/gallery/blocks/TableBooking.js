"use client";

import { useState } from "react";
import { Button, DatePicker, Input, NumberInput, Select } from "@neuctra/ui";

const TIMES = ["17:00", "18:00", "19:00", "20:00", "21:00"];
const today = () => new Date(new Date().setHours(0, 0, 0, 0));
const field = "rounded-xl! bg-background!";

export default function TableBooking() {
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState("19:00");
  const [booked, setBooked] = useState(false);
  return (
    <section id="book" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-3 rounded-[2rem] bg-muted p-3 lg:grid-cols-2">
        <img src="/gallery/photos/diner.webp" alt="Dining room with wooden tables, hanging lamps and tall windows" width={1200} height={900} loading="lazy" className="h-full max-h-96 min-h-64 w-full rounded-3xl object-cover lg:max-h-none" />
        <div className="p-4 sm:p-8">
          <h2 className="text-balance text-3xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">Rather eat here?</h2>
          {booked ? (
            <div role="status" className="mt-8 rounded-3xl bg-background p-6">
              <p className="text-2xl font-extrabold text-foreground">A table for {guests}.</p>
              <p className="mt-2 leading-7 text-secondary">{date ? date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "The next open evening"} at {time}. This is a demo, so nothing was booked.</p>
              <Button size="md" variant="outline" className="mt-5 rounded-full" onClick={() => setBooked(false)}>Change it</Button>
            </div>
          ) : (
            <>
              <p className="mt-4 max-w-md leading-7 text-secondary">Twenty seats can be booked. We keep ten for people who walk in.</p>
              <form onSubmit={(event) => { event.preventDefault(); setBooked(true); }} className="mt-8 grid gap-5 sm:grid-cols-2">
                <DatePicker className={field} label="Day" placeholder="Next open evening" value={date} onChange={setDate} calendarProps={{ minDate: today() }} />
                <Select triggerClassName={field} label="Time" value={time} onValueChange={setTime} options={TIMES.map((value) => ({ value, label: value }))} />
                <NumberInput inputWrapperClassName={field} label="Guests" min={1} max={8} value={guests} onChange={(value) => setGuests(value ?? 1)} />
                <Input inputClassName={field} label="Phone" name="phone" type="tel" autoComplete="tel" required />
                <div className="sm:col-span-2"><Input inputClassName={field} label="Name" name="name" autoComplete="name" required /></div>
                <Button type="submit" size="lg" className="rounded-full font-semibold sm:col-span-2">Book the table</Button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
