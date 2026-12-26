"use client";

import CountUp from "@/components/patterns/CountUp";

// Sample figures: replace them with numbers you can prove.
const FACTS = [
  [48, "layout plans"],
  [83, "components"],
  [2, "themes"],
];

export default function CountUpProof() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <h2 className="sr-only">Library facts</h2>
      <dl className="grid divide-y divide-border border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {FACTS.map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse gap-2 px-2 py-10 sm:px-10">
            <dt className="text-secondary">{label}</dt>
            <dd className="text-6xl font-semibold tabular-nums tracking-tight text-foreground"><CountUp value={value} /></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
