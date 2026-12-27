"use client";

import { Accordion } from "@neuctra/ui";

const QUESTIONS = [
  { title: "Do I install anything?", content: "No. Paste a web address and the first check runs within a minute. Only private servers need the small agent." },
  { title: "What counts as down?", content: "Two regions must fail the same check. A slow network in one place never wakes you." },
  { title: "What if the person on duty sleeps through it?", content: "We call twice, two minutes apart. Then we call the next person on the rota." },
  { title: "Can customers see the status page?", content: "Yes, on your own domain. You choose which services are listed, and you can edit every message." },
  { title: "Will the checks slow my site down?", content: "No. One check is one small page request, and five regions take turns." },
  { title: "Can I stop at any time?", content: "Yes, from the billing page. Paid plans run to the end of the month you paid for." },
];

export default function FaqRows() {
  return (
    <section id="questions" className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1.7fr]">
      <h2 className="text-balance text-4xl font-bold leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:sticky lg:top-28 lg:self-start">Before you ask</h2>
      <Accordion items={QUESTIONS} defaultOpen={[0]} className="space-y-3" itemClassName="rounded-3xl! bg-muted!" headerClassName="min-h-16 px-6" titleClassName="text-lg font-bold" contentClassName="border-0 bg-muted px-6 pb-6 pt-0 text-base leading-7 text-secondary" />
    </section>
  );
}
