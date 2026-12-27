"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

const QUESTIONS = [
  { question: "Why only four a year?", answer: "Because the two of us do all of it. With a fifth project someone would get half of our attention, and it might be you." },
  { question: "What if we hate all three routes?", answer: "Then we draw three more, once, at no cost. If those miss too, you pay for the listening week and we shake hands." },
  { question: "Can you start next week?", answer: "Almost never. Most projects wait two or three months. We tell you the real date in the first email." },
  { question: "Do you work with small companies?", answer: "Mostly. Kettle had four people when we met. You need a fixed price and a person who can decide." },
  { question: "Can we see something before we pay?", answer: "Not drawings, no. You can see any past project at the table, with the parts that went wrong." },
];

export default function LargeQuestions() {
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <section id="questions" className="mx-auto max-w-7xl scroll-mt-20 px-3 py-16 text-foreground sm:px-6 sm:py-24">
      <h2 className="text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-7xl">Ask us anything</h2>
      <div className="mt-10 grid gap-2">
        {QUESTIONS.map(({ question, answer }, index) => {
          const on = open === index;
          return (
            <div key={question} className={`rounded-3xl transition-colors duration-500 motion-reduce:transition-none ${on ? "bg-primary text-primary-foreground" : "bg-muted hover:text-primary"}`}>
              <h3><button type="button" id={`${id}-q${index}`} aria-expanded={on} aria-controls={`${id}-a${index}`} onClick={() => setOpen(on ? -1 : index)} className="flex min-h-20 w-full cursor-pointer items-center justify-between gap-5 rounded-3xl px-6 py-5 text-left text-2xl font-semibold leading-tight tracking-[-0.03em] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-9 sm:text-4xl"><span>{question}</span><Plus size={32} aria-hidden="true" className={`shrink-0 transition-transform duration-500 motion-reduce:transition-none ${on ? "rotate-[135deg]" : ""}`} /></button></h3>
              <div id={`${id}-a${index}`} role="region" aria-labelledby={`${id}-q${index}`} inert={!on} className={`grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><div className="overflow-hidden"><p className="max-w-3xl px-6 pb-7 text-lg leading-8 sm:px-9 sm:pb-9 sm:text-xl">{answer}</p></div></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
