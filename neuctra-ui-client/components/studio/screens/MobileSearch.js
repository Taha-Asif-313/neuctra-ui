"use client";

import { useState } from "react";
import { Button, IconButton, Input, Slider, ToggleGroup } from "@neuctra/ui";
import { Search, SlidersHorizontal, Star } from "lucide-react";

const PLACES = [
  { name: "Ivy House", area: "Ludlow", type: "House", price: 142, score: 4.9, photo: "/gallery/photos/home-cottage.webp" },
  { name: "Boat Shed Cabin", area: "Braies", type: "Cabin", price: 118, score: 4.8, photo: "/gallery/photos/lakecabin.webp" },
  { name: "Beam Loft", area: "Leeds", type: "Flat", price: 96, score: 4.6, photo: "/gallery/photos/home-loft.webp" },
  { name: "Bay View Room", area: "Whitby", type: "Flat", price: 84, score: 4.7, photo: "/gallery/photos/hotel-bay.webp" },
  { name: "Cliff House", area: "Tenby", type: "House", price: 175, score: 4.5, photo: "/gallery/photos/hotel-cliff.webp" },
];
const TYPES = ["All", "House", "Cabin", "Flat"];

export default function MobileSearch() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [max, setMax] = useState(180);
  const [open, setOpen] = useState(true);
  const found = PLACES.filter((place) => `${place.name} ${place.area}`.toLowerCase().includes(query.trim().toLowerCase()) && (type === "All" || place.type === type) && place.price <= max);
  const reset = () => { setQuery(""); setType("All"); setMax(180); };
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <div className="sticky top-0 z-10 border-b border-border bg-background px-5 pb-4 pt-6">
        <h1 className="text-2xl font-semibold tracking-tight">Find a place to stay</h1>
        <div className="mt-4 flex items-center gap-2">
          <div className="min-w-0 flex-1"><Input type="search" label="Search by name or town" wrapperClassName="space-y-0!" labelClassName="sr-only" placeholder="Name or town" prefixIcon={Search} value={query} onChange={(event) => setQuery(event.target.value)} /></div>
          <IconButton size="lg" variant={open ? "default" : "outline"} aria-label="Filters" aria-expanded={open} onClick={() => setOpen(!open)} icon={<SlidersHorizontal size={19} className={open ? "text-primary-foreground" : ""} aria-hidden="true" />} />
        </div>
        {open && (
          <div className="mt-4 space-y-4">
            <ToggleGroup aria-label="Type of place" fullWidth size="sm" value={type} onChange={(value) => value && setType(value)} options={TYPES.map((value) => ({ value, label: value }))} />
            <Slider label="Most per night" showValue formatValue={(value) => `$${value}`} min={60} max={180} step={2} value={max} onChange={setMax} />
          </div>
        )}
      </div>
      <p role="status" className="px-5 pt-4 text-sm text-secondary">{found.length === 1 ? "1 place" : `${found.length} places`}</p>
      <ul className="divide-y divide-border px-5 pb-6">
        {found.map((place) => (
          <li key={place.name} className="flex gap-4 py-4">
            <img src={place.photo} alt="" className="size-24 shrink-0 rounded-xl object-cover" />
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2"><h2 className="font-semibold">{place.name}</h2><span className="flex items-center gap-1 text-sm tabular-nums"><Star size={14} className="fill-current text-primary" aria-hidden="true" />{place.score}</span></div>
              <p className="text-sm text-secondary">{place.type} in {place.area}</p>
              <p className="mt-auto"><span className="text-lg font-semibold tabular-nums">${place.price}</span> <span className="text-sm text-secondary">a night</span></p>
            </div>
          </li>
        ))}
      </ul>
      {!found.length && <div className="px-5 text-center"><p className="font-medium">Nothing fits those filters</p><p className="mt-1 text-sm text-secondary">Raise the price or choose another type.</p><Button variant="outline" className="mt-4" onClick={reset}>Clear filters</Button></div>}
    </div>
  );
}
