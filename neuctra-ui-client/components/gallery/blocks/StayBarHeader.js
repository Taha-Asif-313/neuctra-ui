"use client";

import { useState } from "react";
import { Button, DateRangePicker, Drawer, IconButton, NumberInput } from "@neuctra/ui";
import { Menu, X } from "lucide-react";

const LINKS = [["Rooms", "#rooms"], ["Breakfast", "#breakfast"], ["The island", "#island"], ["Find us", "#route"]];
const day = (date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** The dates stay in reach: in the bar on a wide screen, at the thumb on a phone. */
export default function StayBarHeader() {
  const [range, setRange] = useState(null);
  const [guests, setGuests] = useState(2);
  const [open, setOpen] = useState(null); // "menu", "book" or null
  const nights = range?.start && range?.end ? Math.round((range.end - range.start) / 86400000) : 0;
  const people = `${guests} ${guests === 1 ? "guest" : "guests"}`;

  const booking = (
    <form onSubmit={(event) => { event.preventDefault(); setOpen(null); window.location.hash = "rooms"; }} className="grid gap-3 lg:grid-cols-[17rem_9rem_auto] lg:items-center lg:gap-2">
      <DateRangePicker value={range ?? undefined} onChange={setRange} minDate={new Date()} placeholder="Arrive and leave" formatDate={day} size="lg" triggerClassName="h-12 rounded-full" />
      <NumberInput aria-label="Guests" value={guests} min={1} max={6} onChange={(value) => setGuests(value ?? 1)} size="lg" />
      <Button type="submit" size="lg" className="h-12 rounded-full px-6">{nights ? `See rooms, ${nights} ${nights === 1 ? "night" : "nights"}` : "See rooms"}</Button>
    </form>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background text-foreground">
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <a href="#top" className="font-serif text-2xl italic focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Hôtel Marisol</a>
        <div className="hidden lg:block">{booking}</div>
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen("menu")} className="flex h-12 cursor-pointer items-center gap-2.5 rounded-full border border-foreground px-5 font-medium transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><Menu size={18} aria-hidden="true" />Menu</button>
      </div>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen("book")} className="fixed inset-x-3 bottom-3 z-30 flex h-16 cursor-pointer items-center justify-between rounded-full bg-primary pl-6 pr-2 text-left text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden">
        <span className="font-semibold leading-5">{nights ? `${day(range.start)} to ${day(range.end)}` : "Choose your dates"}<span className="block text-sm font-normal">{people}</span></span>
        <span className="grid h-12 place-items-center rounded-full bg-primary-foreground px-5 font-semibold text-primary">Book</span>
      </button>
      <Drawer isOpen={open === "book"} onClose={() => setOpen(null)} position="bottom" size="min(92dvh, 40rem)" ariaLabel="Book a stay" panelClassName="overflow-y-auto rounded-t-3xl bg-background text-foreground shadow-none">
        <div className="p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-3xl italic">Your stay</h2><IconButton size="md" variant="ghost" className="rounded-full" aria-label="Close" onClick={() => setOpen(null)} icon={<X size={22} aria-hidden="true" />} /></div>{booking}</div>
      </Drawer>
      <Drawer isOpen={open === "menu"} onClose={() => setOpen(null)} size="min(100vw, 30rem)" ariaLabel="Menu" panelClassName="border-0 bg-foreground text-background shadow-none">
        <div className="flex h-full flex-col p-6 sm:p-10">
          <button type="button" onClick={() => setOpen(null)} className="ml-auto flex h-12 cursor-pointer items-center gap-2 rounded-full border border-background px-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"><X size={18} aria-hidden="true" />Close</button>
          <nav aria-label="Main" className="my-auto font-serif text-5xl italic sm:text-6xl">{LINKS.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(null)} className="block py-2 transition-transform duration-300 hover:translate-x-3 focus-visible:outline-2 focus-visible:outline-background motion-reduce:transform-none">{label}</a>)}</nav>
          <p>Desk open day and night.<a href="tel:+15550182" className="block py-2 text-xl underline underline-offset-4">555 0182</a></p>
        </div>
      </Drawer>
    </header>
  );
}
