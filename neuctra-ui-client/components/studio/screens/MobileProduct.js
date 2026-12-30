"use client";

import { useState } from "react";
import { Button, IconButton } from "@neuctra/ui";
import { ArrowLeft, Heart, Minus, Plus, Truck } from "lucide-react";

const PHOTOS = [
  ["/gallery/photos/ceramics.webp", "Four stoneware cups, glazed cream over bare clay"],
  ["/gallery/photos/clay-bowl.webp", "A cup being thrown on the wheel"],
  ["/gallery/photos/studio-hands.webp", "The potter trimming a cup"],
];
const SIZES = [{ name: "Espresso", holds: "90 ml", price: 16 }, { name: "Flat white", holds: "180 ml", price: 21 }, { name: "Mug", holds: "320 ml", price: 26 }];

export default function MobileProduct() {
  const [photo, setPhoto] = useState(0);
  const [size, setSize] = useState(1);
  const [count, setCount] = useState(2);
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState(false);
  const change = (set, value) => { set(value); setAdded(false); };
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <div className="relative">
        <img src={PHOTOS[photo][0]} alt={PHOTOS[photo][1]} className="aspect-square max-h-96 w-full object-cover" />
        <IconButton variant="secondary" size="md" aria-label="Back" className="absolute! left-4 top-4 rounded-full bg-background text-foreground" icon={<ArrowLeft size={19} aria-hidden="true" />} />
        <IconButton variant="secondary" size="md" aria-label="Save" aria-pressed={saved} onClick={() => setSaved(!saved)} className="absolute! right-4 top-4 rounded-full bg-background text-foreground" icon={<Heart size={19} className={saved ? "fill-current" : ""} aria-hidden="true" />} />
      </div>
      <div className="flex gap-2 px-5 pt-3">
        {PHOTOS.map(([src, alt], index) => <button key={src} type="button" aria-label={`Photo ${index + 1}: ${alt}`} aria-pressed={index === photo} onClick={() => setPhoto(index)} className="size-14 overflow-hidden rounded-lg border-2 border-transparent aria-pressed:border-primary focus-visible:outline-2 focus-visible:outline-primary"><img src={src} alt="" className="size-full object-cover" /></button>)}
      </div>
      <div className="px-5 pb-6 pt-5">
        <h1 className="text-2xl font-semibold tracking-tight">Harbour cup</h1>
        <p className="mt-2 text-sm leading-6 text-secondary">Stoneware, glazed inside and left bare at the base. Safe in the dishwasher.</p>
        <div role="radiogroup" aria-label="Size" className="mt-5 grid grid-cols-3 gap-2">
          {SIZES.map((item, index) => <button key={item.name} type="button" role="radio" aria-checked={index === size} onClick={() => change(setSize, index)} className="rounded-xl border-2 border-border px-3 py-3 text-left aria-checked:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><span className="block text-sm font-semibold">{item.name}</span><span className="text-sm text-secondary">{item.holds}</span></button>)}
        </div>
        <p className="mt-5 flex items-center gap-2 text-sm text-secondary"><Truck size={18} aria-hidden="true" />Leaves our studio within 2 days</p>
      </div>
      <div className="sticky bottom-0 mt-auto flex items-center gap-3 border-t border-border bg-background px-5 py-4">
        <div role="group" aria-label="Quantity" className="flex items-center rounded-xl border border-border">
          <IconButton variant="ghost" size="lg" aria-label="One less" disabled={count === 1} onClick={() => change(setCount, count - 1)} icon={<Minus size={17} aria-hidden="true" />} />
          <span aria-live="polite" className="w-5 text-center font-semibold tabular-nums">{count}</span>
          <IconButton variant="ghost" size="lg" aria-label="One more" disabled={count === 9} onClick={() => change(setCount, count + 1)} icon={<Plus size={17} aria-hidden="true" />} />
        </div>
        <Button size="lg" className="flex-1 px-3" onClick={() => setAdded(true)}>{added ? "In your bag" : `Add · $${SIZES[size].price * count}`}</Button>
      </div>
    </div>
  );
}
