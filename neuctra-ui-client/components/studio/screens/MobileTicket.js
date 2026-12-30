"use client";

import { useState } from "react";
import { Button, ToggleGroup } from "@neuctra/ui";
import { ArrowRight, Download } from "lucide-react";

const TRIPS = {
  out: { from: "York", to: "Bergen", day: "Friday 8 May", leaves: "09:12", arrives: "13:47", coach: "C", seat: "42", platform: "5", code: "NR 7741 02C" },
  back: { from: "Bergen", to: "York", day: "Monday 11 May", leaves: "15:30", arrives: "20:08", coach: "A", seat: "17", platform: "2", code: "NR 7758 11A" },
};

export default function MobileTicket() {
  const [way, setWay] = useState("out");
  const trip = TRIPS[way];
  // Bar widths from the ticket number, so each ticket looks different.
  const bars = [...trip.code.repeat(4)].map((letter) => 1 + (letter.charCodeAt(0) % 4));
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-muted px-5 pb-6 pt-7 text-foreground">
      <h1 className="text-2xl font-semibold tracking-tight">Your tickets</h1>
      <ToggleGroup aria-label="Journey" className="mt-4 bg-background" fullWidth value={way} onChange={(value) => value && setWay(value)} options={[{ value: "out", label: "Outbound" }, { value: "back", label: "Return" }]} />

      <article aria-label={`${trip.from} to ${trip.to}`} className="mt-5 flex flex-1 flex-col overflow-hidden rounded-3xl bg-background">
        <img src="/gallery/photos/coach-train.webp" alt="A blue and white express train at a platform" className="h-36 w-full object-cover" />
        <div className="px-6 pt-5">
          <p className="text-sm text-secondary">{trip.day}</p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <p><span className="block text-3xl font-semibold tabular-nums tracking-tight">{trip.leaves}</span>{trip.from}</p>
            <ArrowRight size={22} className="text-primary" aria-hidden="true" />
            <p className="text-right"><span className="block text-3xl font-semibold tabular-nums tracking-tight">{trip.arrives}</span>{trip.to}</p>
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-3 px-6">
          {[["Coach", trip.coach], ["Seat", trip.seat], ["Platform", trip.platform]].map(([name, value]) => <div key={name}><dt className="text-sm text-secondary">{name}</dt><dd className="text-2xl font-semibold tabular-nums">{value}</dd></div>)}
        </dl>
        <div aria-hidden="true" className="relative my-6"><span className="absolute -left-3 -top-3 size-6 rounded-full bg-muted" /><span className="absolute -right-3 -top-3 size-6 rounded-full bg-muted" /><div className="mx-6 border-t-2 border-dashed border-border" /></div>
        <div className="mt-auto px-6 pb-6">
          <div role="img" aria-label="Barcode for the gate" className="flex h-24 items-stretch justify-between rounded-lg bg-white p-3">{bars.map((width, index) => <span key={index} className="bg-black" style={{ width }} />)}</div>
          <p className="mt-3 flex justify-between text-sm"><span className="font-medium tabular-nums">{trip.code}</span><span className="text-secondary">Amal Reyes, adult</span></p>
        </div>
      </article>
      <Button size="lg" fullWidth className="mt-5" iconBefore={<Download size={19} aria-hidden="true" />}>Save to phone</Button>
    </div>
  );
}
