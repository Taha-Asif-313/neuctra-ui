"use client";

import { useState } from "react";
import { Button, IconButton } from "@neuctra/ui";
import { ArrowLeft, Check, CreditCard, House, Wallet } from "lucide-react";

const ITEMS = [
  { name: "Green velvet sofa", detail: "Three seats", price: 890, photo: "/gallery/photos/sofa.webp" },
  { name: "Reading lamp", detail: "Graphite", price: 64, photo: "/gallery/photos/lamp.webp" },
];
const DELIVERY = [{ name: "Standard", when: "Tue 14 to Thu 16", price: 0 }, { name: "Chosen day", when: "Sat 11, 08:00 to 12:00", price: 35 }];
const PAY = [["Card ending 4021", CreditCard], ["Store credit", Wallet]];

export default function MobileCheckout() {
  const [delivery, setDelivery] = useState(0);
  const [pay, setPay] = useState(0);
  const [placed, setPlaced] = useState(false);
  const total = ITEMS.reduce((sum, item) => sum + item.price, DELIVERY[delivery].price);

  if (placed) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center bg-background px-6 py-8 text-foreground">
        <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={28} aria-hidden="true" /></span>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">Order placed</h1>
        <p className="mt-3 leading-6 text-secondary">Order 20418 arrives {DELIVERY[delivery].when}. The receipt is in your email.</p>
        <Button size="lg" fullWidth variant="outline" className="mt-8" onClick={() => setPlaced(false)}>Back to checkout</Button>
      </div>
    );
  }
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <header className="flex items-center gap-1 px-3 pt-4"><IconButton variant="ghost" size="lg" aria-label="Back to bag" icon={<ArrowLeft size={21} aria-hidden="true" />} /><h1 className="text-xl font-semibold">Checkout</h1></header>
      <div className="space-y-7 px-5 py-5">
        <section aria-label="Address" className="flex items-center gap-3 rounded-2xl bg-muted p-4">
          <House size={20} className="shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0 flex-1 text-sm"><h2 className="font-semibold">Jon Ellery</h2><p className="text-secondary">18 Mill Lane, York, YO1 7DE</p></div>
          <Button variant="link" className="px-0">Change</Button>
        </section>

        <Choices title="Delivery" value={delivery} onChange={setDelivery} options={DELIVERY.map((item) => ({ name: item.name, note: item.when, end: item.price ? `$${item.price}` : "Free" }))} />
        <Choices title="Pay with" value={pay} onChange={setPay} options={PAY.map(([name, Icon]) => ({ name, end: <Icon size={20} aria-hidden="true" /> }))} />

        <section aria-label="Your order">
          <h2 className="font-semibold">Your order</h2>
          <ul className="mt-3 space-y-3">
            {ITEMS.map((item) => <li key={item.name} className="flex items-center gap-3"><img src={item.photo} alt="" className="size-14 rounded-lg object-cover" /><div className="min-w-0 flex-1 text-sm"><p className="font-medium">{item.name}</p><p className="text-secondary">{item.detail}</p></div><span className="text-sm tabular-nums">${item.price}</span></li>)}
          </ul>
        </section>
      </div>
      <div className="sticky bottom-0 mt-auto border-t border-border bg-background px-5 py-4">
        <div className="mb-3 flex items-baseline justify-between"><span className="text-sm text-secondary">Total with tax</span><span aria-live="polite" className="text-2xl font-semibold tabular-nums">${total}</span></div>
        <Button size="lg" fullWidth onClick={() => setPlaced(true)}>Place order</Button>
      </div>
    </div>
  );
}

function Choices({ title, options, value, onChange }) {
  return (
    <section>
      <h2 className="font-semibold">{title}</h2>
      <div role="radiogroup" aria-label={title} className="mt-3 divide-y divide-border rounded-2xl border border-border">
        {options.map((item, index) => (
          <button key={item.name} type="button" role="radio" aria-checked={index === value} onClick={() => onChange(index)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-primary">
            <span className={`size-5 shrink-0 rounded-full ${index === value ? "border-[6px] border-primary" : "border-2 border-border"}`} />
            <span className="min-w-0 flex-1"><span className="block font-medium">{item.name}</span>{item.note && <span className="text-secondary">{item.note}</span>}</span>
            <span className="tabular-nums">{item.end}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
