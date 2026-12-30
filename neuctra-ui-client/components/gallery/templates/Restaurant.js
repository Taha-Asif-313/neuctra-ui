"use client";

import { useState } from "react";
import { Montserrat } from "next/font/google";
import { Accordion, Button, Checkbox, DatePicker, Drawer, EmptyState, IconButton, Input, NumberInput, Price, Select, ToggleGroup } from "@neuctra/ui";
import { ArrowRight, Check, Clock, MapPin, Menu, Phone, Plus, ShoppingBag, X } from "lucide-react";
import { useMotionStill } from "@/components/patterns/MotionPreference";
import { COURSES, DEALS, DISHES, FACTS, FAQS, HOURS, PRODUCTS, SERVICES, SLOTS, STEPS, planOrder } from "./restaurantMenu";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap", preload: false });

// Brand colours for this site only: ember, olive and one yellow, all solid.
const THEME =
  `${montserrat.variable} font-[family-name:var(--font-montserrat)] [&_*]:font-[family-name:inherit] [&_button]:font-semibold ` +
  "[--olive:#17352a] [--sun:#ffc83d] [--ink:#17201b] [--primary:#c9341c] [--color-primary:#c9341c] [--color-primary-foreground:#fff] [--primary-foreground:#fff] [--color-background:#fff] [--background:#fff] [--color-card:#f3f4ee] [--card:#f3f4ee] [--color-border:#dfe2d8] [--border:#dfe2d8] " +
  "dark:[--olive:#1d4335] dark:[--primary:#d6371e] dark:[--color-primary:#d6371e] dark:[--color-primary-foreground:#fff] dark:[--primary-foreground:#fff] dark:[&_.text-primary]:text-[#ff7f61] dark:[--color-background:#0e1411] dark:[--background:#0e1411] dark:[--color-card:#1a231e] dark:[--card:#1a231e] dark:[--color-border:#2c3831] dark:[--border:#2c3831]";

const NAV = [["Menu", "#menu"], ["Deals", "#deals"], ["Plan ahead", "#plan"], ["Services", "#services"], ["About", "#about"], ["FAQs", "#faqs"]];
const WAYS = [{ value: "delivery", label: "Delivery" }, { value: "pickup", label: "Pickup" }];
const FREE_DELIVERY = 40;
const DELIVERY_FEE = 4;

const wrap = "mx-auto max-w-7xl px-4 sm:px-6";
const section = `${wrap} scroll-mt-24 pt-20 sm:pt-28`;
const heading = "text-balance text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl";
// White fields on the tinted panels.
const field = "rounded-xl! bg-background!";
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

const isMonday = (date) => date.getDay() === 1; // The kitchen is closed on Mondays.
const inDays = (days) => { const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() + days); return date; };
const dayName = (date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

function Photo({ className = "", ...rest }) {
  return <img width={1200} height={800} loading="lazy" className={`w-full object-cover ${className}`} {...rest} />;
}

function Header({ count, onCart }) {
  const still = useMotionStill();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 bg-background">
      <div className={`${wrap} flex h-20 items-center justify-between gap-4`}>
        <a href="#top" className={`rounded-lg text-lg font-extrabold tracking-tight sm:text-xl ${focus}`}>Olive <span className="text-primary">&</span> Ember</a>
        <nav aria-label="Main" className="hidden items-center gap-1 text-sm font-semibold lg:flex">
          {NAV.map(([label, href]) => <a key={href} href={href} className={`rounded-full px-4 py-2.5 transition-colors hover:bg-card ${focus}`}>{label}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <Button size="md" className="rounded-full" iconBefore={<ShoppingBag size={17} aria-hidden="true" />} onClick={onCart}>
            Order<span aria-live="polite">{count > 0 && <> · {count}<span className="sr-only"> dishes</span></>}</span>
          </Button>
          <IconButton size="md" variant="ghost" className="rounded-full lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)} icon={<Menu size={20} aria-hidden="true" />} />
        </div>
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} ariaLabel="Site menu" panelClassName={`${THEME} bg-background text-foreground`}>
        <nav aria-label="Phone" className="flex h-full flex-col gap-1 p-5 text-xl font-bold">
          <IconButton size="md" variant="ghost" className="self-end rounded-full" aria-label="Close menu" onClick={() => setOpen(false)} icon={<X size={20} aria-hidden="true" />} />
          {[...NAV, ["Book a table", "#book"]].map(([label, href]) => (
            <a
              key={href} href={href} className={`rounded-2xl px-4 py-3 hover:bg-card ${focus}`}
              // Close first: the open drawer locks scrolling.
              onClick={(event) => { event.preventDefault(); setOpen(false); setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: still ? "auto" : "smooth" }), 300); }}
            >
              {label}
            </a>
          ))}
        </nav>
      </Drawer>
    </header>
  );
}

function Hero({ way, setWay }) {
  return (
    <section className={wrap}>
      <div className="grid gap-3 lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col justify-between gap-10 rounded-[2rem] bg-(--olive) p-7 text-white sm:p-12 lg:min-h-[36rem]">
          <h1 className="text-balance text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-7xl">Fire-grilled burgers and pizza, delivered hot</h1>
          <div>
            <p className="max-w-md text-base leading-7 text-white/85 sm:text-lg">Burgers, pizza and slow ribs from one open hearth. Order for tonight, or plan dinner for any day this month.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <ToggleGroup
                aria-label="How you want your food" value={way} onChange={(value) => value && setWay(value)} options={WAYS} className="rounded-full border-0 bg-white/12 p-1"
                itemClassName="rounded-full border-0 px-5 font-semibold text-white hover:bg-white/10 hover:text-white aria-pressed:bg-white aria-pressed:text-(--ink)"
              />
              <a href="#menu" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-(--sun) px-6 font-bold text-(--ink) transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transform-none">See the menu <ArrowRight size={18} aria-hidden="true" /></a>
            </div>
            <p aria-live="polite" className="mt-5 flex items-center gap-2 text-sm font-medium text-white/85"><Clock size={16} aria-hidden="true" />{way === "delivery" ? "35 to 45 minutes within 5 km. Free over $40." : "Ready in 20 minutes at 12 Mill Lane."}</p>
          </div>
        </div>
        <Photo src="/gallery/photos/burger-fries.webp" alt="Tall burger with red onion and lettuce, next to a steel cup of fries" loading="eager" fetchPriority="high" className="h-full max-h-[36rem] min-h-72 rounded-[2rem] lg:max-h-none" />
      </div>
    </section>
  );
}

function DishCard({ dish, count, onAdd }) {
  return (
    <li className="group flex flex-col overflow-hidden rounded-3xl bg-card">
      <div className="relative overflow-hidden">
        <Photo src={dish.image} alt={dish.alt} className="aspect-[4/3] transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
        {dish.tag && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-(--ink)">{dish.tag}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold leading-snug">{dish.name}</h3>
        <p className="mb-5 mt-1 flex-1 text-sm leading-6 text-secondary">{dish.detail}</p>
        <div className="flex items-center justify-between gap-3">
          <Price value={dish.price} fractionDigits={0} amountClassName="text-xl font-extrabold" />
          <Button size="md" className={`rounded-full ${count ? "" : "bg-background text-foreground hover:bg-primary hover:text-primary-foreground"}`} aria-label={`Add ${dish.name}${count ? `, ${count} in your order` : ""}`} onClick={() => onAdd(dish.id)} iconBefore={count ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}>{count ? `${count} added` : "Add"}</Button>
        </div>
      </div>
    </li>
  );
}

// Dishes in a course -> where a free cell appears (two columns on tablets, three on desktops).
const FILLER = { 2: "lg:flex", 3: "sm:max-lg:flex", 4: "lg:col-span-2 lg:flex" };

function MenuSection({ order, onAdd }) {
  const [course, setCourse] = useState("burgers");
  const current = COURSES.find(({ id }) => id === course);
  const dishes = DISHES.filter((dish) => dish.course === course);
  return (
    <section id="menu" className={section}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className={heading}>What are you hungry for?</h2>
        <p className="max-w-xs text-sm leading-6 text-secondary">Seventeen dishes, all made in the same kitchen. Mix courses in one order.</p>
      </div>
      <div role="group" aria-label="Courses" className="mt-10 grid grid-cols-3 gap-3 lg:grid-cols-6">
        {COURSES.map(({ id, label, image }) => (
          <button key={id} type="button" aria-pressed={course === id} onClick={() => setCourse(id)} className={`group flex cursor-pointer flex-col items-center gap-3 rounded-3xl bg-card p-3 pb-4 text-center text-xs font-bold transition-colors aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:p-4 sm:text-sm ${focus}`}>
            <Photo src={image} alt="" className="aspect-square max-w-24 rounded-full transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none" />
            {label}
          </button>
        ))}
      </div>
      <h3 className="sr-only" aria-live="polite">{current.label}</h3>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5">
        {dishes.map((dish) => <DishCard key={dish.id} dish={dish} count={order[dish.id]} onAdd={onAdd} />)}
        {/* Fills the cells a course leaves empty, and points groups at the planner. */}
        <li className={`hidden gap-6 rounded-3xl bg-(--sun) p-3 text-(--ink) ${FILLER[dishes.length]}`}>
          <div className="flex flex-1 flex-col justify-between gap-8 p-4">
            <p className="text-2xl font-extrabold leading-tight">Feeding a group? Let the planner do the counting.</p>
            <a href="#plan" className={`inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-(--ink) px-5 text-sm font-bold text-white ${focus}`}>Plan an order <ArrowRight size={16} aria-hidden="true" /></a>
          </div>
          {dishes.length === 4 && <div className="relative flex-1"><Photo src="/gallery/photos/food.webp" alt="Several plates of food seen from above" className="absolute inset-0 h-full rounded-2xl" /></div>}
        </li>
      </ul>
    </section>
  );
}

const DEAL_LOOKS = [
  { box: "bg-primary text-primary-foreground lg:row-span-2", photo: "aspect-[3/2] lg:aspect-auto lg:h-0 lg:min-h-72 lg:grow", button: "bg-white text-(--ink) hover:bg-white/90" },
  { box: "bg-(--sun) text-(--ink) sm:flex-row", photo: "aspect-[3/2] sm:aspect-auto sm:h-72 sm:w-[45%] sm:shrink-0", button: "bg-(--ink) text-white hover:bg-(--ink)/90" },
  { box: "bg-(--olive) text-white sm:flex-row-reverse", photo: "aspect-[3/2] sm:aspect-auto sm:h-72 sm:w-[45%] sm:shrink-0", button: "bg-white text-(--ink) hover:bg-white/90" },
];

function Deals({ onAdd }) {
  return (
    <section id="deals" className={section}>
      <h2 className={heading}>Boxes that cost less than the parts</h2>
      <ul className="mt-10 grid gap-4 lg:grid-cols-2">
        {DEALS.map((deal, index) => (
          <li key={deal.id} className={`flex flex-col overflow-hidden rounded-[2rem] p-3 ${DEAL_LOOKS[index].box}`}>
            <Photo src={deal.image} alt={deal.alt} className={`rounded-3xl ${DEAL_LOOKS[index].photo}`} />
            <div className={`flex min-w-0 flex-1 flex-col p-4 sm:p-6 ${index ? "" : "lg:flex-none"}`}>
              <h3 className={`font-extrabold leading-tight tracking-tight ${index ? "text-2xl" : "text-3xl sm:text-4xl"}`}>{deal.name}</h3>
              <p className="mt-2 max-w-md text-sm leading-6">{deal.detail}</p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
                <p className="text-3xl font-extrabold">${deal.price} <s className="ml-1 text-base font-semibold"><span className="sr-only">instead of </span>${deal.was}</s></p>
                <Button size="md" className={`rounded-full ${DEAL_LOOKS[index].button}`} onClick={() => onAdd(deal.id)} aria-label={`Add ${deal.name}`} iconBefore={<Plus size={16} aria-hidden="true" />}>Add box</Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Planner({ slot, setSlot, onAddMany }) {
  const [people, setPeople] = useState(6);
  const [vegetarian, setVegetarian] = useState(false);
  const plan = Object.entries(planOrder(people, vegetarian));
  const total = plan.reduce((sum, [id, qty]) => sum + PRODUCTS[id].price * qty, 0);
  return (
    <section id="plan" className={section}>
      <div className="grid gap-3 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col rounded-[2rem] bg-card p-6 sm:p-10">
          <h2 className={heading}>Plan it once, eat on time</h2>
          <p className="mt-4 max-w-md leading-7 text-secondary">Tell us who is coming and when. We work out how much food you need, and you can change every dish.</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <NumberInput inputWrapperClassName={field} label="People" min={1} max={40} value={people} onChange={(value) => setPeople(value ?? 1)} />
            <Select triggerClassName={field} label="Time" value={slot.time} onValueChange={(time) => setSlot({ ...slot, time })} options={SLOTS.map((value) => ({ value, label: value }))} />
            <div className="sm:col-span-2">
              <DatePicker className={field} label="Day" placeholder="Pick a day" helperText="Closed on Mondays. Up to 30 days ahead." value={slot.day} onChange={(day) => setSlot({ ...slot, day })} calendarProps={{ minDate: inDays(1), maxDate: inDays(30), isDateDisabled: isMonday }} panelClassName={THEME} />
            </div>
            <Checkbox label="Vegetarian dishes only" checked={vegetarian} onCheckedChange={setVegetarian} className="w-fit gap-3 sm:col-span-2" />
          </div>
          <Photo src="/gallery/photos/pizza-hands.webp" alt="Friends taking slices of pizza at a small table" className="mt-8 hidden h-0 min-h-40 grow rounded-3xl lg:block" />
        </div>
        <div className="flex flex-col rounded-[2rem] bg-(--sun) p-6 text-(--ink) sm:p-10">
          <h3 aria-live="polite" className="text-2xl font-extrabold tracking-tight">Dinner for {people}</h3>
          <ul className="mt-6 grid flex-1 content-start gap-2">
            {plan.map(([id, qty]) => (
              <li key={id} className="flex items-center gap-4 rounded-2xl bg-white p-2 pr-5">
                <Photo src={PRODUCTS[id].image} alt="" className="size-14 shrink-0 rounded-xl" style={{ width: 56 }} />
                <span className="flex-1 font-bold">{PRODUCTS[id].name}</span>
                <span className="font-semibold tabular-nums">× {qty}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-5">
            <p><span className="block text-4xl font-extrabold tabular-nums">${total}</span><span className="text-sm font-medium">About ${Math.round(total / people)} each</span></p>
            <Button size="lg" className="rounded-full bg-(--ink) text-white hover:bg-(--ink)/90" onClick={() => onAddMany(plan)}>Add all to my order</Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className={section}>
      <h2 className={`${heading} max-w-2xl`}>From the hearth to your table</h2>
      <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className={["", "md:mt-12", "md:mt-24"][index]}>
            <Photo src={step.image} alt={step.alt} className="aspect-[4/3] rounded-3xl md:aspect-[4/5]" />
            <h3 className="mt-5 text-xl font-extrabold">{index + 1}. {step.title}</h3>
            <p className="mt-2 max-w-sm leading-7 text-secondary">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className={section}>
      <h2 className={heading}>Four ways to eat with us</h2>
      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {SERVICES.map((service) => (
          <li key={service.title} className="group grid grid-cols-[2fr_3fr] overflow-hidden rounded-3xl bg-card">
            <div className="overflow-hidden"><Photo src={service.image} alt={service.alt} className="h-full min-h-56 transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" /></div>
            <div className="flex flex-col p-5 sm:p-7">
              <h3 className="text-xl font-extrabold sm:text-2xl">{service.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-secondary sm:text-base">{service.text}</p>
              <a href={service.href} className={`mt-5 inline-flex min-h-11 items-center gap-2 self-start rounded-full text-sm font-bold text-primary ${focus}`}>{service.action} <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" /></a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function About() {
  return (
    <section id="about" className={section}>
      <div className="grid lg:grid-cols-12 lg:items-end">
        <Photo src="/gallery/photos/chef-fire.webp" alt="A chef in whites holding a pan as flames rise from the stove" className="aspect-[3/2] rounded-[2rem] lg:col-span-9 lg:col-start-1 lg:row-start-1" />
        <div className="relative z-10 -mt-10 mx-3 rounded-[2rem] bg-primary p-7 text-primary-foreground sm:p-10 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:mx-0 lg:mb-10 lg:mt-0">
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">One hearth does all the work</h2>
          <p className="mt-4 leading-7">Everything hot on this menu passes over the same olive wood fire. It is slower than gas and it needs watching, so the menu stays short and somebody is always standing next to it.</p>
          <a href="#book" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-(--ink) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">Sit beside it</a>
        </div>
      </div>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FACTS.map((fact) => <div key={fact.title} className="rounded-3xl bg-card p-6"><dt className="text-lg font-extrabold">{fact.title}</dt><dd className="mt-2 text-sm leading-6 text-secondary">{fact.text}</dd></div>)}
      </dl>
    </section>
  );
}

function Gallery() {
  return (
    <section aria-label="Photos of the food and the room" className={`${section} grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:grid-rows-2`}>
      <Photo src="/gallery/photos/margherita.webp" alt="Margherita pizza on a patterned plate" className="col-span-2 h-full rounded-3xl max-lg:aspect-[3/2] lg:row-span-2" />
      <Photo src="/gallery/photos/wings.webp" alt="Glazed wings with sesame seeds" className="aspect-square rounded-3xl" />
      <Photo src="/gallery/photos/iced-tea.webp" alt="Iced tea with lime on a wooden board" className="aspect-square rounded-3xl" />
      <Photo src="/gallery/photos/pizza-two.webp" alt="Two friends sharing a pizza from the box" className="col-span-2 aspect-[2/1] rounded-3xl" />
    </section>
  );
}

function Booking() {
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState("19:00");
  const [booked, setBooked] = useState(false);
  return (
    <section id="book" className={section}>
      <div className="grid gap-3 rounded-[2rem] bg-card p-3 lg:grid-cols-2">
        <Photo src="/gallery/photos/diner.webp" alt="Dining room with wooden tables, hanging lamps and tall windows" className="h-full max-h-96 min-h-64 rounded-3xl lg:max-h-none" />
        <div className="p-4 sm:p-8">
          <h2 className={heading}>Rather eat here?</h2>
          {booked ? (
            <div role="status" className="mt-8 rounded-3xl bg-background p-6">
              <p className="text-2xl font-extrabold">A table for {guests}.</p>
              <p className="mt-2 leading-7 text-secondary">{date ? dayName(date) : "The next open evening"} at {time}. This is a demo, so nothing was booked.</p>
              <Button size="md" variant="secondary" className="mt-5 rounded-full" onClick={() => setBooked(false)}>Change it</Button>
            </div>
          ) : (
            <>
              <p className="mt-4 max-w-md leading-7 text-secondary">Twenty seats can be booked. We keep ten for people who walk in.</p>
              <form onSubmit={(event) => { event.preventDefault(); setBooked(true); }} className="mt-8 grid gap-5 sm:grid-cols-2">
                <DatePicker className={field} label="Day" placeholder="Next open evening" value={date} onChange={setDate} calendarProps={{ minDate: inDays(0), maxDate: inDays(60), isDateDisabled: isMonday }} panelClassName={THEME} />
                <Select triggerClassName={field} label="Time" value={time} onValueChange={setTime} options={SLOTS.map((value) => ({ value, label: value }))} />
                <NumberInput inputWrapperClassName={field} label="Guests" min={1} max={8} value={guests} onChange={(value) => setGuests(value ?? 1)} />
                <Input inputClassName={field} label="Phone" name="phone" type="tel" autoComplete="tel" required />
                <div className="sm:col-span-2"><Input inputClassName={field} label="Name" name="name" autoComplete="name" required /></div>
                <Button type="submit" size="lg" className="rounded-full sm:col-span-2">Book the table</Button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Faqs() {
  return (
    <section id="faqs" className={`${section} grid gap-10 lg:grid-cols-[1fr_1.6fr]`}>
      <div>
        <h2 className={heading}>Before you order</h2>
        <p className="mt-4 max-w-sm leading-7 text-secondary">Something else? Someone picks up the phone from 15:00 on every open day.</p>
        <a href="tel:+15550142" className={`mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-card px-6 font-bold ${focus}`}><Phone size={17} aria-hidden="true" />555 0142</a>
      </div>
      <Accordion defaultOpen={[0]} className="space-y-3" itemClassName="rounded-2xl! bg-card!" headerClassName="min-h-14 px-6" titleClassName="text-base font-bold" contentClassName="border-0 bg-card px-6 pb-6 pt-0 leading-7 text-secondary" items={FAQS} />
    </section>
  );
}

function Closing() {
  return (
    <section className={section}>
      <div className="grid items-center gap-3 rounded-[2rem] bg-(--sun) p-3 text-(--ink) md:grid-cols-[1.2fr_1fr]">
        <div className="p-5 sm:p-10">
          <h2 className="text-balance text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">The fire is lit. Dinner is the easy part.</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#menu" className={`inline-flex min-h-12 items-center rounded-full bg-(--ink) px-6 font-bold text-white ${focus}`}>Order for tonight</a>
            <a href="#plan" className={`inline-flex min-h-12 items-center rounded-full bg-white px-6 font-bold ${focus}`}>Plan another day</a>
          </div>
        </div>
        <Photo src="/gallery/photos/fried-chicken.webp" alt="Crisp fried chicken on a wooden board" className="aspect-[4/3] rounded-3xl md:h-full" />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className={`${wrap} pb-4 pt-4`}>
      <div className="grid gap-12 rounded-[2rem] bg-(--olive) p-7 text-white sm:p-12 md:grid-cols-2 lg:grid-cols-[1.3fr_1.2fr_0.8fr]">
        <div>
          <p className="text-3xl font-extrabold tracking-tight">Olive & Ember</p>
          <address className="mt-5 grid gap-3 not-italic leading-6 text-white/85">
            <span className="flex gap-3"><MapPin size={18} aria-hidden="true" className="mt-0.5 shrink-0" />12 Mill Lane, behind the old bakery</span>
            <a href="tel:+15550142" className="flex gap-3 hover:text-white"><Phone size={18} aria-hidden="true" className="mt-0.5 shrink-0" />555 0142</a>
          </address>
        </div>
        <div>
          <h2 className="font-bold">Opening hours</h2>
          <dl className="mt-4 grid gap-2.5 text-white/85">{HOURS.map(([day, time]) => <div key={day} className="flex justify-between gap-6"><dt>{day}</dt><dd className="whitespace-nowrap tabular-nums">{time}</dd></div>)}</dl>
        </div>
        <nav aria-label="Footer" className="md:max-lg:col-span-2">
          <h2 className="font-bold">On this page</h2>
          <ul className="mt-3 grid grid-cols-2 text-white/85">{NAV.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-1.5 hover:text-white">{label}</a></li>)}</ul>
        </nav>
      </div>
    </footer>
  );
}

function OrderDrawer({ open, onClose, order, setQty, way, setWay, slot, setSlot, onPlaced }) {
  const [placed, setPlaced] = useState(false);
  const lines = Object.entries(order);
  const subtotal = lines.reduce((sum, [id, qty]) => sum + PRODUCTS[id].price * qty, 0);
  const fee = way === "pickup" || subtotal >= FREE_DELIVERY ? 0 : DELIVERY_FEE;
  const when = slot.day ? `${dayName(slot.day)} at ${slot.time}` : "As soon as possible";
  const close = () => { onClose(); setPlaced(false); };
  return (
    // The drawer renders outside this tree, so it carries the theme itself.
    <Drawer isOpen={open} onClose={close} size="min(100vw, 26rem)" ariaLabel="Your order" panelClassName={`${THEME} bg-background text-foreground`}>
      <div className="flex h-full flex-col p-5">
        <div className="flex items-center justify-between"><h2 className="text-2xl font-extrabold tracking-tight">Your order</h2><IconButton size="md" variant="ghost" className="rounded-full" aria-label="Close order" onClick={close} icon={<X size={20} aria-hidden="true" />} /></div>
        {placed ? (
          <div role="status" className="mt-6 rounded-3xl bg-card p-6"><p className="text-xl font-extrabold">Order sent to the kitchen</p><p className="mt-2 leading-7 text-secondary">{way === "delivery" ? "Delivery" : "Pickup"}: {when}. This is a demo, so nothing was charged.</p></div>
        ) : lines.length ? (
          <>
            <ToggleGroup fullWidth aria-label="Delivery or pickup" value={way} onChange={(value) => value && setWay(value)} options={WAYS} className="mt-5" itemClassName="aria-pressed:bg-primary aria-pressed:text-primary-foreground" />
            <div className="mt-3 flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-card py-1 pl-4 pr-2 text-sm font-semibold">
              <span className="flex items-center gap-2"><Clock size={16} aria-hidden="true" />{when}</span>
              {slot.day && <Button size="sm" variant="ghost" onClick={() => setSlot({ ...slot, day: null })}>Order now</Button>}
            </div>
            <ul className="mt-4 grid flex-1 content-start gap-2 overflow-y-auto">
              {lines.map(([id, qty]) => (
                <li key={id} className="flex items-center gap-3 rounded-2xl bg-card p-2">
                  <Photo src={PRODUCTS[id].image} alt="" className="h-20 shrink-0 rounded-xl" style={{ width: 80 }} />
                  <div className="min-w-0 flex-1"><p className="flex justify-between gap-2 pr-2 text-sm font-bold"><span>{PRODUCTS[id].name}</span><span className="tabular-nums">${PRODUCTS[id].price * qty}</span></p><NumberInput aria-label={`Quantity of ${PRODUCTS[id].name}`} size="sm" min={0} max={99} value={qty} onChange={(value) => setQty(id, value ?? 0)} wrapperClassName="mt-2 max-w-32" /></div>
                </li>
              ))}
            </ul>
            <dl className="grid gap-1.5 py-5 text-sm">
              <div className="flex justify-between"><dt>Food</dt><dd className="tabular-nums">${subtotal}</dd></div>
              <div className="flex justify-between"><dt>{way === "delivery" ? "Delivery" : "Pickup"}</dt><dd className="tabular-nums">{fee ? `$${fee}` : "Free"}</dd></div>
              {fee > 0 && <div className="font-semibold text-primary"><dt className="sr-only">Free delivery</dt><dd>${FREE_DELIVERY - subtotal} more for free delivery</dd></div>}
              <div className="mt-1 flex items-center justify-between text-xl font-extrabold"><dt>Total</dt><dd className="tabular-nums">${subtotal + fee}</dd></div>
            </dl>
            <Button size="lg" fullWidth className="rounded-full" onClick={() => { setPlaced(true); onPlaced(); }}>Place the order</Button>
          </>
        ) : <EmptyState title="Nothing here yet" description="Add a dish from the menu, or let the planner fill it for you." />}
      </div>
    </Drawer>
  );
}

export default function Restaurant() {
  const [order, setOrder] = useState({}); // dish or deal id -> how many
  const [way, setWay] = useState("delivery");
  const [slot, setSlot] = useState({ day: null, time: "19:00" });
  const [open, setOpen] = useState(false);
  const count = Object.values(order).reduce((sum, qty) => sum + qty, 0);

  const addMany = (entries) => setOrder((current) => entries.reduce((next, [id, qty]) => ({ ...next, [id]: (next[id] ?? 0) + qty }), current));
  const add = (id) => addMany([[id, 1]]);
  const setQty = (id, qty) => setOrder((current) => Object.fromEntries(Object.entries({ ...current, [id]: qty }).filter(([, value]) => value > 0)));

  return (
    <div className={`${THEME} bg-background text-foreground`}>
      <Header count={count} onCart={() => setOpen(true)} />
      <main id="top">
        <Hero way={way} setWay={setWay} />
        <MenuSection order={order} onAdd={add} />
        <Deals onAdd={add} />
        <Planner slot={slot} setSlot={setSlot} onAddMany={(entries) => { addMany(entries); setOpen(true); }} />
        <HowItWorks />
        <Services />
        <About />
        <Gallery />
        <Booking />
        <Faqs />
        <Closing />
      </main>
      <Footer />
      <OrderDrawer open={open} onClose={() => setOpen(false)} order={order} setQty={setQty} way={way} setWay={setWay} slot={slot} setSlot={setSlot} onPlaced={() => setOrder({})} />
    </div>
  );
}
