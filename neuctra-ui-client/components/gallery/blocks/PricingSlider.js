"use client";

import { useState } from "react";
import { Button, Slider } from "@neuctra/ui";

const RATE = 0.004;
const FREE = 5000;

export default function PricingSlider() {
  const [events, setEvents] = useState(40000);
  const cost = Math.max(0, events - FREE) * RATE;
  return (
    <section className="mx-auto max-w-4xl px-5 py-20 text-center lg:py-28">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Slide to your price</h2>
      <p className="mt-4 text-secondary">The first 5,000 events are free every month. After that, $4 per thousand.</p>
      <p aria-live="polite" className="mt-14 text-7xl font-semibold tabular-nums tracking-tight text-foreground sm:text-8xl">
        ${cost.toFixed(0)}<span className="text-xl font-normal text-secondary"> / month</span>
      </p>
      <div className="mx-auto mt-12 max-w-2xl text-left">
        <Slider label="Events a month" min={0} max={200000} step={5000} value={events} onChange={setEvents} showValue formatValue={(value) => value.toLocaleString("en-US")} />
      </div>
      <Button size="lg" className="mt-12">{cost ? "Start with this plan" : "Start free"}</Button>
    </section>
  );
}
