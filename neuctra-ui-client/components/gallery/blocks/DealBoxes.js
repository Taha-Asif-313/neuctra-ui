"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";
import { Check, Plus } from "lucide-react";

// `was` is what the same dishes cost one by one.
const DEALS = [
  { name: "Family fire box", detail: "Slow ribs, mixed skewers, two parmesan fries and four sodas. Feeds four.", price: 66, was: 80, photo: "/gallery/photos/skewers.webp", alt: "Skewers, potatoes and dips laid out to share" },
  { name: "Burger lunch", detail: "Ember burger, parmesan fries and an iced tea.", price: 19, was: 24, photo: "/gallery/photos/burger-basket.webp", alt: "Burger with a basket of fries" },
  { name: "Two pizza night", detail: "A Margherita, a Three cheese and two sodas.", price: 32, was: 40, photo: "/gallery/photos/pizza-pull.webp", alt: "Hot slice of pizza with strings of melted cheese" },
];
const LOOKS = [
  { box: "bg-primary text-primary-foreground lg:row-span-2", photo: "aspect-[3/2] lg:aspect-auto lg:h-0 lg:min-h-72 lg:grow", text: "lg:flex-none" },
  { box: "bg-muted text-foreground sm:flex-row", photo: "aspect-[3/2] sm:aspect-auto sm:h-72 sm:w-[45%] sm:shrink-0", text: "" },
  { box: "bg-foreground text-background sm:flex-row-reverse", photo: "aspect-[3/2] sm:aspect-auto sm:h-72 sm:w-[45%] sm:shrink-0", text: "" },
];

export default function DealBoxes() {
  const [added, setAdded] = useState([]);
  const toggle = (name) => setAdded(added.includes(name) ? added.filter((item) => item !== name) : [...added, name]);
  return (
    <section id="deals" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <h2 className="text-balance text-3xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">Boxes that cost less than the parts</h2>
      <ul className="mt-8 grid gap-4 lg:grid-cols-2">
        {DEALS.map((deal, index) => (
          <li key={deal.name} className={`flex flex-col overflow-hidden rounded-[2rem] p-3 ${LOOKS[index].box}`}>
            <img src={deal.photo} alt={deal.alt} width={900} height={600} loading="lazy" className={`w-full rounded-3xl object-cover ${LOOKS[index].photo}`} />
            <div className={`flex min-w-0 flex-1 flex-col p-4 sm:p-6 ${LOOKS[index].text}`}>
              <h3 className={`font-extrabold leading-tight tracking-tight ${index ? "text-2xl" : "text-3xl sm:text-4xl"}`}>{deal.name}</h3>
              <p className="mt-2 max-w-md text-sm leading-6">{deal.detail}</p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
                <p className="text-3xl font-extrabold">${deal.price} <s className="ml-1 text-base font-semibold"><span className="sr-only">instead of </span>${deal.was}</s></p>
                <Button size="md" className="rounded-full bg-background font-semibold text-foreground hover:bg-background/90" aria-pressed={added.includes(deal.name)} aria-label={`Add ${deal.name}`} onClick={() => toggle(deal.name)} iconBefore={added.includes(deal.name) ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}>{added.includes(deal.name) ? "Added" : "Add box"}</Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
