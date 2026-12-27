"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";
import { Check, Plus } from "lucide-react";

const COURSES = [
  { name: "Burgers", photo: "/gallery/photos/burger.webp", dishes: [
    { name: "Ember burger", detail: "Two smashed patties, cheddar, pickles, house sauce", price: 13, photo: "/gallery/photos/burger.webp", alt: "Double cheeseburger in a glossy bun" },
    { name: "Burger and fries", detail: "One thick patty, red onion, skin-on fries", price: 16, photo: "/gallery/photos/burger-fries.webp", alt: "Tall burger next to a cup of fries" },
    { name: "Hot chicken bun", detail: "Fried thigh, slaw, chilli mayo", price: 12, tag: "Spicy", photo: "/gallery/photos/chicken-bun.webp", alt: "Fried chicken bun with chilli mayo" },
  ] },
  { name: "Pizza", photo: "/gallery/photos/margherita.webp", dishes: [
    { name: "Margherita", detail: "San Marzano tomato, mozzarella, basil", price: 14, tag: "Vegetarian", photo: "/gallery/photos/margherita.webp", alt: "Margherita with a charred crust and basil" },
    { name: "Three cheese", detail: "Mozzarella, provolone, parmesan, rosemary", price: 16, tag: "Vegetarian", photo: "/gallery/photos/pizza.webp", alt: "Sliced cheese pizza beside rosemary" },
    { name: "Garden and olive", detail: "Peppers, black olives, sausage, sweetcorn", price: 17, photo: "/gallery/photos/pizza-party.webp", alt: "Pizza with olives on an orange table" },
  ] },
  { name: "Grill", photo: "/gallery/photos/skewers.webp", dishes: [
    { name: "Mixed skewers", detail: "Chicken, lamb and peppers over olive wood", price: 22, photo: "/gallery/photos/skewers.webp", alt: "Grilled skewers with potatoes and dips" },
    { name: "Slow ribs", detail: "Six hours in smoke, sticky glaze, pickles", price: 26, photo: "/gallery/photos/grill.webp", alt: "Glazed ribs on a wooden board" },
    { name: "Glazed wings", detail: "Eight wings, sesame, yoghurt dip", price: 12, tag: "Spicy", photo: "/gallery/photos/wings.webp", alt: "Chicken wings with sesame and a white dip" },
  ] },
  { name: "Bowls", photo: "/gallery/photos/green-bowl.webp", dishes: [
    { name: "Green bowl", detail: "Avocado, chickpeas, sweet potato, leaves", price: 13, tag: "Vegetarian", photo: "/gallery/photos/green-bowl.webp", alt: "Bowl of avocado, chickpeas and leaves" },
    { name: "Penne arrabbiata", detail: "Slow tomato, chilli, parmesan", price: 14, tag: "Vegetarian", photo: "/gallery/photos/penne.webp", alt: "Penne in tomato sauce" },
    { name: "Salmon bowl", detail: "Seared salmon, egg, corn, red cabbage", price: 17, photo: "/gallery/photos/salad.webp", alt: "Salmon bowl with egg and corn" },
  ] },
];

export default function FoodMenu() {
  const [course, setCourse] = useState(0);
  const [added, setAdded] = useState({}); // dish name -> how many
  return (
    <section id="menu" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <h2 className="text-balance text-3xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">What are you hungry for?</h2>
      <div role="group" aria-label="Courses" className="mt-8 grid grid-cols-4 gap-2 sm:gap-4">
        {COURSES.map(({ name, photo }, index) => (
          <button key={name} type="button" aria-pressed={course === index} onClick={() => setCourse(index)} className="group flex cursor-pointer flex-col items-center gap-3 rounded-3xl bg-muted p-2 pb-4 text-xs font-bold text-foreground transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:flex-row sm:p-3 sm:text-base">
            <img src={photo} alt="" width={160} height={160} className="aspect-square w-full max-w-16 rounded-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none" />
            {name}
          </button>
        ))}
      </div>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COURSES[course].dishes.map((dish) => (
          <li key={dish.name} className="group flex flex-col overflow-hidden rounded-3xl bg-muted">
            <div className="relative overflow-hidden">
              <img src={dish.photo} alt={dish.alt} width={800} height={600} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
              {dish.tag && <span className="absolute left-3 top-3 rounded-full bg-background px-3 py-1 text-xs font-bold text-foreground">{dish.tag}</span>}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-lg font-bold text-foreground">{dish.name}</h3>
              <p className="mb-5 mt-1 flex-1 text-sm leading-6 text-secondary">{dish.detail}</p>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xl font-extrabold text-foreground">${dish.price}</span>
                <Button size="md" className={`rounded-full font-semibold ${added[dish.name] ? "" : "bg-background text-foreground hover:bg-primary hover:text-primary-foreground"}`} aria-label={`Add ${dish.name}${added[dish.name] ? `, ${added[dish.name]} added` : ""}`} onClick={() => setAdded({ ...added, [dish.name]: (added[dish.name] ?? 0) + 1 })} iconBefore={added[dish.name] ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}>{added[dish.name] ? `${added[dish.name]} added` : "Add"}</Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
