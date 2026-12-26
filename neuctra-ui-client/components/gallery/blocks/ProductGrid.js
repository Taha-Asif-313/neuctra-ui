"use client";

import { useState } from "react";
import { Button, IconButton, Price, ToggleGroup } from "@neuctra/ui";
import { Heart } from "lucide-react";

const PRODUCTS = [
  { id: 1, name: "Reading lamp", photo: "/gallery/photos/lamp.webp", kind: "Light", price: 89 },
  { id: 2, name: "Oak stool", photo: "/gallery/photos/stool.webp", kind: "Seat", price: 120 },
  { id: 3, name: "Two-seat sofa", photo: "/gallery/photos/sofa.webp", kind: "Seat", price: 740, was: 890 },
  { id: 4, name: "Lounge chair", photo: "/gallery/photos/chair.webp", kind: "Seat", price: 390 },
];

export default function ProductGrid() {
  const [kind, setKind] = useState("All");
  const [saved, setSaved] = useState([2]);
  const [bag, setBag] = useState(0);
  const shown = PRODUCTS.filter((product) => kind === "All" || product.kind === kind);
  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Made for small rooms</h2>
        <div className="flex items-center gap-4">
          <p aria-live="polite" className="text-sm text-secondary">Bag: {bag}</p>
          <ToggleGroup value={kind} onChange={(value) => value && setKind(value)} options={["All", "Light", "Seat"].map((value) => ({ value, label: value }))} />
        </div>
      </div>
      <ul className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((product) => (
          <li key={product.id} className="group">
            <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-xl bg-muted">
              <img src={product.photo} alt="" width={800} height={1200} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
              <IconButton
                variant="secondary"
                aria-label={`${saved.includes(product.id) ? "Remove" : "Save"} ${product.name}`}
                aria-pressed={saved.includes(product.id)}
                icon={<Heart size={18} className={saved.includes(product.id) ? "fill-primary text-primary" : ""} />}
                onClick={() => setSaved((list) => (list.includes(product.id) ? list.filter((id) => id !== product.id) : [...list, product.id]))}
                className="absolute right-3 top-3"
              />
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
              <h3 className="font-medium text-foreground">{product.name}</h3>
              <Price value={product.price} compareAt={product.was} fractionDigits={0} size="sm" />
            </div>
            <Button variant="outline" fullWidth className="mt-4" onClick={() => setBag(bag + 1)}>Add to bag</Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
