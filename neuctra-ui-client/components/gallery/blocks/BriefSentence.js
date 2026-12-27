"use client";

import { useState } from "react";
import { Button, Input } from "@neuctra/ui";

const BLANKS = [
  { before: "We are", options: ["a shop", "a club", "a food maker", "a city", "something else"] },
  { before: "and we need", options: ["a new look", "a box", "signs", "a website", "all of it"] },
  { before: "by", options: ["spring", "summer", "autumn", "whenever it is right"] },
];

export default function BriefSentence() {
  const [picks, setPicks] = useState(BLANKS.map(() => 0));
  const [sent, setSent] = useState(false);
  const next = (blank) => { setPicks(picks.map((pick, index) => (index === blank ? (pick + 1) % BLANKS[blank].options.length : pick))); setSent(false); };
  const sentence = BLANKS.map(({ before, options }, index) => `${before} ${options[picks[index]]}`).join(" ");
  return (
    <section id="contact" className="mx-auto max-w-7xl scroll-mt-20 px-3 py-16 text-foreground sm:px-6 sm:py-24">
      <div className="grid gap-3 lg:grid-cols-[1.7fr_1fr]">
        <div className="flex flex-col justify-between gap-10 rounded-3xl bg-muted p-6 sm:p-10">
          <h2 className="text-xl font-semibold">Press the coloured words until it is true</h2>
          <p className="text-5xl font-semibold leading-[1.22] tracking-[-0.045em] sm:text-7xl sm:leading-[1.2]">
            {BLANKS.map(({ before, options }, index) => <span key={before}><span>{before}</span> <button type="button" aria-label={`${options[picks[index]]}. Press for the next choice`} onClick={() => next(index)} className="inline-block cursor-pointer rounded-3xl bg-primary px-4 pb-1.5 text-left tracking-[-0.045em] text-primary-foreground transition-transform duration-300 hover:-rotate-1 active:scale-95 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transform-none sm:px-6 sm:pb-3">{options[picks[index]]}</button> </span>)}
          </p>
          <p aria-live="polite" className="text-lg leading-7 text-secondary">{sent ? `Ready to send: “${sentence}.” This is a demo, so nothing was sent.` : "Two people read every message. You get an answer within two working days, also when it is no."}</p>
        </div>
        <form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="flex flex-col gap-5 rounded-3xl bg-foreground p-6 text-background sm:p-8">
          <img src="/gallery/photos/studio-build.webp" alt="Two men fold paper at a wooden table" width={733} height={1100} loading="lazy" className="min-h-40 w-full flex-1 basis-40 rounded-2xl object-cover object-[50%_40%]" />
          <Input label="Your name" name="name" autoComplete="name" required labelClassName="text-background!" inputClassName="h-12 rounded-xl! bg-background! text-foreground!" />
          <Input label="Email" name="email" type="email" autoComplete="email" required labelClassName="text-background!" inputClassName="h-12 rounded-xl! bg-background! text-foreground!" />
          <Button type="submit" size="lg" className="h-13 rounded-full font-semibold">{sent ? "Send it again" : "Send it"}</Button>
        </form>
      </div>
    </section>
  );
}
