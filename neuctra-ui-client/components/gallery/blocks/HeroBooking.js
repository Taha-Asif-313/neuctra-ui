"use client";

import { useState } from "react";
import { Button, DatePicker, Select } from "@neuctra/ui";
import { MapPin, Search } from "lucide-react";

const PLACES = [
  { value: "fjord", label: "Fjord cabins", nights: 118, note: "Wood stove, boat included", photo: "/gallery/photos/lakecabin.webp" },
  { value: "forest", label: "Forest lodges", nights: 94, note: "Trails from the door", photo: "/gallery/photos/cabin.webp" },
  { value: "coast", label: "Coast houses", nights: 142, note: "Ten steps to the water", photo: "/gallery/photos/beach.webp" },
];

export default function HeroBooking() {
  const [place, setPlace] = useState("fjord");
  const [from, setFrom] = useState();
  const [sent, setSent] = useState(false);
  const chosen = PLACES.find((item) => item.value === place);

  return (
    <section className="relative isolate overflow-hidden bg-black">
      {/* All three photos are stacked, so changing the place is a fade and not a reload. */}
      {PLACES.map((item) => (
        <img key={item.value} src={item.photo} alt="" width={1200} height={800} className={`absolute inset-0 -z-20 size-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${item.value === place ? "" : "opacity-0"}`} />
      ))}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/45 to-black/10" />
      <div className="mx-auto max-w-6xl px-5 pb-28 pt-20 sm:pt-28">
        <h1 className="max-w-3xl text-5xl font-semibold leading-none tracking-tight text-white sm:text-7xl">Go where the road gives up.</h1>
        <p className="mt-6 max-w-lg text-lg leading-8 text-white">Small places to stay at the far end of the map, booked straight from the people who own them.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSent(true);
          }}
          className="mt-12 grid items-end gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[1.2fr_1.2fr_auto]"
        >
          <Select label="Kind of place" prefixIcon={MapPin} options={PLACES.map(({ value, label }) => ({ value, label }))} value={place} onValueChange={(value) => { setPlace(value); setSent(false); }} />
          <DatePicker label="Arrive" value={from} onChange={setFrom} placeholder="Any date" />
          <Button type="submit" size="lg" iconBefore={<Search size={16} />} className="sm:col-span-2 lg:col-span-1">See places</Button>
        </form>
        <p aria-live="polite" className="mt-4 w-fit rounded-md bg-background/85 px-2 py-1 text-sm text-secondary">
          {sent ? `Showing ${chosen.label.toLowerCase()} from $${chosen.nights} a night.` : `${chosen.label}: ${chosen.note.toLowerCase()}, from $${chosen.nights} a night.`}
        </p>
      </div>
    </section>
  );
}
