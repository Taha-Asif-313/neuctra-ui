"use client";

import { useState } from "react";
import { Button, DatePicker, Input, NumberInput, ToggleGroup } from "@neuctra/ui";

// Brand colours for this site only: warm paper by day, ember by night.
const THEME =
  "[--primary:#9a3412] [--color-primary:#9a3412] [--color-primary-foreground:#fff] [--primary-foreground:#fff] [--color-background:#fdf8f1] [--background:#fdf8f1] [--color-card:#f7eee1] [--color-border:#e6d8c4] [--border:#e6d8c4] " +
  "dark:[--primary:#fb923c] dark:[--color-primary:#fb923c] dark:[--color-primary-foreground:#1c0f07] dark:[--primary-foreground:#1c0f07] dark:[--color-background:#140d08] dark:[--background:#140d08] dark:[--color-card:#1f150e] dark:[--color-border:#3b2a1d] dark:[--border:#3b2a1d]";

const MENU = {
  Fire: [["Leeks in ash", "hazelnut, brown butter", 14], ["Half chicken", "smoked over olive wood", 28], ["Ember potatoes", "sour cream, chive", 9]],
  Garden: [["Tomato and peach", "basil, old vinegar", 13], ["Bitter leaves", "anchovy, lemon", 11], ["White beans", "sage, good oil", 12]],
  Sweet: [["Burnt cheesecake", "sour cherries", 11], ["Olive oil ice cream", "sea salt", 8]],
};
const PHOTOS = { Fire: ["grill", "Ribs on a board with tomatoes and pickles"], Garden: ["food", "Three plates of leaves, herbs and thin slices of beef"], Sweet: ["dessert", "Caramel poured over ice cream and cake"] };
const HOURS = [["Tuesday to Thursday", "17:30 to 22:00"], ["Friday and Saturday", "17:30 to 23:30"], ["Sunday lunch", "12:00 to 16:00"], ["Monday", "Closed"]];

export default function Restaurant() {
  const [course, setCourse] = useState("Fire");
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState();
  const [booked, setBooked] = useState(false);

  return (
    <div className={`${THEME} bg-background text-foreground`}>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <a href="#top" className="font-serif text-2xl">Olive & Ember</a>
        <nav aria-label="Main" className="flex items-center gap-6 text-sm"><a href="#menu" className="hover:text-primary">Menu</a><a href="#visit" className="hidden hover:text-primary sm:block">Visit</a><a href="#book" className="rounded-full border border-primary px-4 py-2 text-primary transition-colors hover:bg-primary hover:text-primary-foreground">Book</a></nav>
      </header>

      <main id="top">
        <section className="relative mx-auto grid max-w-6xl items-center px-5 pb-20 pt-10 lg:grid-cols-[1.2fr_1fr] lg:pt-16">
          <h1 className="relative z-10 font-serif text-[17vw] leading-[0.88] tracking-tight sm:text-8xl lg:text-7xl xl:text-[5.25rem]">Cooked over fire, nothing else.</h1>
          <img src="/gallery/photos/stew.webp" alt="A pan of rice and vegetables over the fire, with lemon" width={1200} height={800} className="mx-auto mt-10 aspect-square w-4/5 rounded-full object-cover lg:mt-0 lg:w-full" />
          <p className="mt-8 max-w-sm text-lg leading-8 text-secondary">A 30-seat room, one hearth and a menu that changes when the garden does.</p>
        </section>

        <section id="menu" className="scroll-mt-6 border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="flex flex-wrap items-end justify-between gap-6"><h2 className="font-serif text-5xl sm:text-6xl">Tonight</h2><ToggleGroup value={course} onChange={(value) => value && setCourse(value)} options={Object.keys(MENU).map((value) => ({ value, label: value }))} /></div>
            <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
            <ul className="min-h-72">
              {MENU[course].map(([dish, detail, price]) => (
                <li key={dish} className="flex items-baseline gap-4 border-b border-border py-6">
                  <div><h3 className="font-serif text-2xl sm:text-3xl">{dish}</h3><p className="mt-1 text-secondary">{detail}</p></div>
                  <span aria-hidden="true" className="mb-1 flex-1 border-b border-dotted border-primary/50" /><span className="font-serif text-2xl text-primary">{price}</span>
                </li>
              ))}
            </ul>
            <img key={course} src={`/gallery/photos/${PHOTOS[course][0]}.webp`} alt={PHOTOS[course][1]} width={1200} height={800} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover max-lg:aspect-[3/2]" />
            </div>
          </div>
        </section>

        <img src="/gallery/photos/room.webp" alt="The dining room at dusk, with wooden tables under low lamps" width={1200} height={800} loading="lazy" className="h-[60vw] max-h-[38rem] w-full object-cover" />

        <section id="book" className="mx-auto grid max-w-6xl scroll-mt-6 gap-12 px-5 py-20 lg:grid-cols-2 lg:gap-24">
          <div><h2 className="font-serif text-5xl leading-none sm:text-6xl">Keep us a chair</h2><p className="mt-6 max-w-sm leading-7 text-secondary">We hold ten seats a night for people who walk in. The other twenty are here.</p></div>
          {booked ? (
            <div role="status" className="flex flex-col justify-center border-l-2 border-primary pl-8"><p className="font-serif text-4xl">A table for {guests}.</p><p className="mt-3 text-secondary">See you {date ? date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "soon"}. This is a demo, so nothing was booked.</p><Button variant="outline" className="mt-6 self-start" onClick={() => setBooked(false)}>Change it</Button></div>
          ) : (
            <form onSubmit={(event) => { event.preventDefault(); setBooked(true); }} className="grid gap-5 sm:grid-cols-2">
              <DatePicker label="Evening" value={date} onChange={setDate} /><NumberInput label="Guests" min={1} max={8} value={guests} onChange={(value) => setGuests(value ?? 1)} />
              <Input label="Name" name="name" required /><Input label="Phone" name="phone" type="tel" required /><Button type="submit" size="lg" className="sm:col-span-2">Book the table</Button>
            </form>
          )}
        </section>
      </main>

      <footer id="visit" className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1fr_1.4fr]">
          <address className="font-serif text-3xl not-italic leading-snug">12 Mill Lane,<br />behind the old bakery</address>
          <dl>{HOURS.map(([day, time]) => <div key={day} className="flex justify-between gap-6 border-b border-primary-foreground/30 py-3"><dt>{day}</dt><dd className="tabular-nums">{time}</dd></div>)}</dl>
        </div>
      </footer>
    </div>
  );
}
