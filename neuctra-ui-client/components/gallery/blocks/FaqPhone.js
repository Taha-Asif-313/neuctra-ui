"use client";

import { Accordion } from "@neuctra/ui";
import { Phone } from "lucide-react";

const FAQS = [
  { title: "How far ahead can I plan an order?", content: "Up to 30 days. Pick the day and time in the planner, and we start cooking shortly before your slot." },
  { title: "How long does delivery take tonight?", content: "Usually 35 to 45 minutes inside 5 km. Fridays between 19:00 and 20:30 are slower, so plan ahead if you can." },
  { title: "Can I change my order after I send it?", content: "Yes. Planned orders can change until two hours before the slot. For tonight's orders, call us within five minutes." },
  { title: "Do you have vegetarian food?", content: "Yes, it is marked on the menu, and the planner can build an order with only vegetarian dishes." },
  { title: "What happens if something is missing?", content: "Send us a photo or call. We bring the missing dish, or refund it the same day. You choose." },
];

export default function FaqPhone() {
  return (
    <section id="faqs" className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1.6fr]">
      <div>
        <h2 className="text-balance text-3xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">Before you order</h2>
        <p className="mt-4 max-w-sm leading-7 text-secondary">Something else? Someone picks up the phone from 15:00 on every open day.</p>
        <a href="tel:+15550142" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 font-bold text-primary-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"><Phone size={17} aria-hidden="true" />555 0142</a>
      </div>
      <Accordion defaultOpen={[0]} items={FAQS} className="space-y-3" itemClassName="rounded-2xl! bg-muted!" headerClassName="min-h-14 px-6" titleClassName="text-base font-bold" contentClassName="border-0 bg-muted px-6 pb-6 pt-0 leading-7 text-secondary" />
    </section>
  );
}
