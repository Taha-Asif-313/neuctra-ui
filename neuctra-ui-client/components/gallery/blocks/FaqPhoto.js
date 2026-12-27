"use client";

import { Accordion } from "@neuctra/ui";

const QUESTIONS = [
  { title: "Will it hurt?", content: "A check-up and clean should not. For anything more we numb the area first, wait, and test it with you before we start." },
  { title: "Do I have to come every six months?", content: "Not always. If your teeth and gums are healthy we may say once a year. We tell you why." },
  { title: "Are X-rays safe?", content: "The dose is very small. We take them only when they answer a question we have. Tell us if you are pregnant." },
  { title: "What if I cannot pay it all at once?", content: "Split any bill over $200 into 2 to 12 months. There is no interest." },
  { title: "Can I move my visit?", content: "Yes, by text, up to the day before. After that we ask for $25, because the time was kept for you." },
  { title: "Do you treat people in wheelchairs?", content: "Yes. The door is level with the street and the garden room has a lift from your chair." },
];

export default function FaqPhoto() {
  return (
    <section id="questions" className="mx-auto grid min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] max-w-7xl scroll-mt-17 grid-rows-[auto_1fr] gap-2 px-4 py-3 text-foreground sm:gap-8 sm:px-6 sm:py-8 lg:grid-cols-[1.4fr_1fr] lg:grid-rows-1">
      <div>
        <h2 className="text-balance text-3xl font-semibold leading-[1.04] tracking-tight sm:text-5xl">Things people ask in the chair</h2>
        <Accordion items={QUESTIONS} defaultOpen={[0]} className="mt-3 space-y-1 sm:mt-7 sm:space-y-2" itemClassName="rounded-2xl! bg-muted!" headerClassName="min-h-12 px-4 py-2 sm:px-6" titleClassName="text-base sm:text-lg font-semibold" contentClassName="border-0 bg-muted px-4 pb-4 pt-0 text-base leading-6 sm:px-6 text-secondary" />
      </div>
      <div className="relative overflow-hidden rounded-3xl bg-muted max-sm:self-start sm:min-h-72">
        <img src="/gallery/photos/dentist-light.webp" alt="A dentist sets the lamp for his patient" width={667} height={1000} loading="lazy" className="absolute inset-0 size-full object-cover max-sm:hidden" />
        <div className="rounded-2xl p-3 pl-4 max-sm:flex max-sm:items-center max-sm:justify-between sm:absolute sm:inset-x-3 sm:bottom-3 sm:bg-background sm:p-6"><p className="font-semibold tracking-tight sm:text-xl">Something else?</p><p className="mt-1 leading-7 text-secondary max-sm:hidden">A person answers, not a menu.</p><a href="tel:+15550123" className="inline-flex min-h-12 sm:mt-4 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary">Call 555 0123</a></div>
      </div>
    </section>
  );
}
