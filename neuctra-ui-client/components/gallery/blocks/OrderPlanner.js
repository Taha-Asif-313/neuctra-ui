"use client";

import { useState } from "react";
import { Button, Checkbox, DatePicker, NumberInput, Select } from "@neuctra/ui";

const MAINS = [
  { name: "Ember burger", price: 13, photo: "/gallery/photos/burger.webp" },
  { name: "Margherita", price: 14, vegetarian: true, photo: "/gallery/photos/margherita.webp" },
  { name: "Mixed skewers", price: 22, photo: "/gallery/photos/skewers.webp" },
  { name: "Green bowl", price: 13, vegetarian: true, photo: "/gallery/photos/green-bowl.webp" },
  { name: "Penne arrabbiata", price: 14, vegetarian: true, photo: "/gallery/photos/penne.webp" },
];
const SIDE = { name: "Parmesan fries", price: 6, photo: "/gallery/photos/fries.webp" };
const SWEET = { name: "Chocolate cake", price: 8, photo: "/gallery/photos/cake.webp" };
const TIMES = ["17:00", "18:00", "19:00", "20:00"];

// One main each, a side for every two people, a sweet for every three.
function planFor(people, vegetarian) {
  const mains = MAINS.filter((dish) => !vegetarian || dish.vegetarian);
  const plan = mains.map((dish, index) => ({ ...dish, qty: Math.floor(people / mains.length) + (index < people % mains.length ? 1 : 0) }));
  return [...plan, { ...SIDE, qty: Math.ceil(people / 2) }, { ...SWEET, qty: Math.ceil(people / 3) }].filter((dish) => dish.qty > 0);
}

const inDays = (days) => new Date(new Date().setHours(0, 0, 0, 0) + days * 86400000);
const field = "rounded-xl! bg-background!";

export default function OrderPlanner() {
  const [people, setPeople] = useState(6);
  const [vegetarian, setVegetarian] = useState(false);
  const [day, setDay] = useState(null);
  const [time, setTime] = useState("19:00");
  const [sent, setSent] = useState(false);
  const plan = planFor(people, vegetarian);
  const total = plan.reduce((sum, dish) => sum + dish.price * dish.qty, 0);
  const change = (set) => (value) => { set(value); setSent(false); };

  return (
    <section id="plan" className="mx-auto grid max-w-7xl gap-3 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col rounded-[2rem] bg-muted p-6 sm:p-10">
        <h2 className="text-balance text-3xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">Plan it once, eat on time</h2>
        <p className="mt-4 max-w-md leading-7 text-secondary">Tell us who is coming and when. We work out how much food you need.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <NumberInput inputWrapperClassName={field} label="People" min={1} max={40} value={people} onChange={(value) => change(setPeople)(value ?? 1)} />
          <Select triggerClassName={field} label="Time" value={time} onValueChange={change(setTime)} options={TIMES.map((value) => ({ value, label: value }))} />
          <DatePicker className={field} wrapperClassName="sm:col-span-2" label="Day" placeholder="Pick a day" helperText="Up to 30 days ahead." value={day} onChange={change(setDay)} calendarProps={{ minDate: inDays(1), maxDate: inDays(30) }} />
          <Checkbox label="Vegetarian dishes only" checked={vegetarian} onCheckedChange={change(setVegetarian)} className="w-fit gap-3 sm:col-span-2" />
        </div>
        <img src="/gallery/photos/pizza-hands.webp" alt="Friends taking slices of pizza at a small table" width={900} height={600} loading="lazy" className="mt-8 hidden h-0 min-h-40 w-full grow rounded-3xl object-cover lg:block" />
      </div>
      <div className="flex flex-col rounded-[2rem] bg-primary p-6 text-primary-foreground sm:p-10">
        <h3 aria-live="polite" className="text-2xl font-extrabold tracking-tight">Dinner for {people}</h3>
        <ul className="mt-6 grid flex-1 content-start gap-2">
          {plan.map((dish) => (
            <li key={dish.name} className="flex items-center gap-4 rounded-2xl bg-background p-2 pr-5 text-foreground">
              <img src={dish.photo} alt="" width={112} height={112} loading="lazy" className="size-14 shrink-0 rounded-xl object-cover" />
              <span className="flex-1 font-bold">{dish.name}</span>
              <span className="font-semibold tabular-nums">× {dish.qty}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-5">
          <p><span className="block text-4xl font-extrabold tabular-nums">${total}</span><span className="text-sm font-medium">About ${Math.round(total / people)} each</span></p>
          <Button size="lg" className="rounded-full bg-background font-semibold text-foreground hover:bg-background/90" onClick={() => setSent(true)}>Plan this order</Button>
        </div>
        <p role="status" className="mt-4 text-sm font-medium empty:hidden">{sent && (day ? `Planned for ${day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at ${time}. This is a demo, so nothing was ordered.` : "Pick a day first.")}</p>
      </div>
    </section>
  );
}
