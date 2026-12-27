"use client";

import { useState } from "react";
import { Button, Drawer, EmptyState, IconButton, NumberInput } from "@neuctra/ui";
import { Menu, ShoppingBag, X } from "lucide-react";

const LINKS = [["Menu", "#menu"], ["Deals", "#deals"], ["Plan ahead", "#plan"], ["Services", "#services"], ["FAQs", "#faqs"]];
const BASKET = [
  { id: "burger", name: "Ember burger", price: 13, qty: 2, image: "/gallery/photos/burger.webp" },
  { id: "fries", name: "Parmesan fries", price: 6, qty: 1, image: "/gallery/photos/fries.webp" },
];

export default function OrderHeader() {
  const [open, setOpen] = useState(null); // "menu", "basket" or null
  const [basket, setBasket] = useState(BASKET);
  const count = basket.reduce((sum, item) => sum + item.qty, 0);
  const total = basket.reduce((sum, item) => sum + item.qty * item.price, 0);
  const setQty = (id, qty) => setBasket((items) => items.map((item) => (item.id === id ? { ...item, qty } : item)).filter((item) => item.qty > 0));

  return (
    <header className="sticky top-0 z-30 bg-background p-3">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 rounded-full bg-muted pl-6 pr-2.5">
        <a href="#top" className="rounded-lg text-lg font-extrabold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Olive <span className="text-primary">&</span> Ember</a>
        <nav aria-label="Main" className="hidden items-center gap-1 text-sm font-semibold text-foreground lg:flex">
          {LINKS.map(([label, href]) => <a key={href} href={href} className="rounded-full px-4 py-2.5 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}
        </nav>
        <div className="flex items-center gap-1">
          <IconButton size="md" variant="ghost" className="rounded-full lg:hidden" aria-label="Open menu" onClick={() => setOpen("menu")} icon={<Menu size={20} aria-hidden="true" />} />
          <Button size="md" className="rounded-full" iconBefore={<ShoppingBag size={17} aria-hidden="true" />} onClick={() => setOpen("basket")}>Order · {count}</Button>
        </div>
      </div>

      <Drawer isOpen={open === "menu"} onClose={() => setOpen(null)} ariaLabel="Site menu" panelClassName="bg-background text-foreground">
        <nav aria-label="Phone" className="flex flex-col gap-1 p-5 text-xl font-bold">
          <IconButton size="md" variant="ghost" className="self-end rounded-full" aria-label="Close menu" onClick={() => setOpen(null)} icon={<X size={20} aria-hidden="true" />} />
          {LINKS.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(null)} className="rounded-2xl px-4 py-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}
        </nav>
      </Drawer>

      <Drawer isOpen={open === "basket"} onClose={() => setOpen(null)} size="min(100vw, 25rem)" ariaLabel="Your order" panelClassName="bg-background text-foreground">
        <div className="flex h-full flex-col p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold tracking-tight">Your order</h2>
            <IconButton size="md" variant="ghost" className="rounded-full" aria-label="Close order" onClick={() => setOpen(null)} icon={<X size={20} aria-hidden="true" />} />
          </div>
          {basket.length ? (
            <>
              <ul className="mt-5 grid flex-1 content-start gap-2 overflow-y-auto">
                {basket.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 rounded-2xl bg-muted p-2 pr-4">
                    <img src={item.image} alt="" width={160} height={160} className="size-20 shrink-0 rounded-xl object-cover" />
                    <div className="flex-1">
                      <p className="flex justify-between gap-2 text-sm font-bold"><span>{item.name}</span><span className="tabular-nums">${item.price * item.qty}</span></p>
                      <NumberInput aria-label={`Quantity of ${item.name}`} size="sm" min={0} max={20} value={item.qty} onChange={(value) => setQty(item.id, value ?? 0)} wrapperClassName="mt-2 max-w-32" />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="flex justify-between py-5 text-xl font-extrabold"><span>Total</span><span className="tabular-nums">${total}</span></p>
              <Button size="lg" fullWidth className="rounded-full">Check out</Button>
            </>
          ) : <EmptyState title="Nothing here yet" description="Add a dish from the menu." />}
        </div>
      </Drawer>
    </header>
  );
}
