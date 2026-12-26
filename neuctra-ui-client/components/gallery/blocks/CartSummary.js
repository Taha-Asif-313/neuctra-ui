"use client";

import { useState } from "react";
import { Button, EmptyState, NumberInput, Price, Progress } from "@neuctra/ui";
import { ShoppingBag } from "lucide-react";

const START = [
  { id: "mug", name: "White mug", photo: "/gallery/photos/mug.webp", price: 32, qty: 1 },
  { id: "aloe", name: "Small aloe in a pot", photo: "/gallery/photos/plant.webp", price: 6, qty: 2 },
];
const FREE_OVER = 60;

export default function CartSummary() {
  const [items, setItems] = useState(START);
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = total >= FREE_OVER ? 0 : 5;
  const setQty = (id, qty) => setItems((list) => list.map((item) => (item.id === id ? { ...item, qty } : item)).filter((item) => item.qty > 0));

  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1.6fr_1fr]">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Your bag</h1>
        {items.length ? (
          <ul className="mt-8 divide-y divide-border border-y border-border">
            {items.map((item) => (
              <li key={item.id} className="grid grid-cols-[1fr_auto] items-center gap-4 py-5 sm:grid-cols-[1fr_9rem_5rem]">
                <p className="flex items-center gap-4 font-medium text-foreground"><img src={item.photo} alt="" width={1200} height={800} loading="lazy" className="size-20 rounded-lg object-cover" />{item.name}</p>
                <NumberInput aria-label={`Quantity of ${item.name}`} value={item.qty} min={0} max={12} onChange={(value) => setQty(item.id, value ?? 0)} size="sm" />
                <Price value={item.price * item.qty} size="sm" className="sm:justify-end" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={<ShoppingBag />} title="Your bag is empty" action={<Button onClick={() => setItems(START)}>Put things back</Button>} />
        )}
      </div>
      <aside aria-label="Order summary" className="h-fit rounded-2xl border border-border bg-card p-6">
        <p className="text-sm text-secondary">{shipping ? `$${FREE_OVER - total} more for free delivery` : "Delivery is free"}</p>
        <Progress value={Math.min(100, (total / FREE_OVER) * 100)} label="Progress to free delivery" className="mt-3" />
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-secondary">Items</dt><dd><Price value={total} size="sm" /></dd></div>
          <div className="flex justify-between"><dt className="text-secondary">Delivery</dt><dd><Price value={items.length ? shipping : 0} size="sm" /></dd></div>
          <div className="flex justify-between border-t border-border pt-4 text-base font-semibold"><dt className="text-foreground">Total</dt><dd><Price value={items.length ? total + shipping : 0} /></dd></div>
        </dl>
        <Button size="lg" fullWidth disabled={!items.length} className="mt-6">Check out</Button>
      </aside>
    </section>
  );
}
