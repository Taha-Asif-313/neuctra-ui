"use client";

import { useState } from "react";
import { Accordion, EmptyState, Input } from "@neuctra/ui";
import { Search } from "lucide-react";

const FAQS = [
  ["Can I change my delivery day?", "Yes, until 6 pm the day before. Open the order and pick a new day."],
  ["What if a plant arrives damaged?", "Send us a photo within three days and we post a replacement."],
  ["Do you deliver outside the city?", "We deliver within 40 km. Pots over 30 cm are city only."],
  ["Can I pause my subscription?", "Pause for up to eight weeks from your account page."],
  ["Which plants are safe for cats?", "Filter the shop by “Pet safe”. Calatheas and ferns are a good start."],
];

export default function FaqSearch() {
  const [query, setQuery] = useState("");
  const found = FAQS.filter((faq) => faq.join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[1fr_1.5fr] lg:py-28">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Ask before you order</h2>
        <p className="mt-4 text-secondary">Type a word, like “cats” or “pause”.</p>
        <Input type="search" aria-label="Search questions" placeholder="Search questions" prefixIcon={Search} value={query} onChange={(event) => setQuery(event.target.value)} wrapperClassName="mt-8" />
        <p aria-live="polite" className="mt-3 text-sm text-secondary">{found.length} of {FAQS.length} questions</p>
      </div>
      {found.length ? (
        <Accordion key={query} items={found.map(([title, content]) => ({ title, content }))} defaultOpen={[0]} />
      ) : (
        <EmptyState title="No question matches that" description="Write to help@example.com and we will answer today." />
      )}
    </section>
  );
}
