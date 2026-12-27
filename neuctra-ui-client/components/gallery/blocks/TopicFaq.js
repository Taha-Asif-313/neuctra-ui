"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

const TOPICS = {
  Delivery: [["When does it arrive?", "Order by 5pm on a weekday and it comes the next day. You get a one-hour window in the morning."], ["What if I am out?", "It goes to a neighbour you name, or back to us. We do not leave parcels on the step."], ["Do you deliver abroad?", "Not yet. The plugs are different and so are the repair rules."]],
  Returns: [["Can I open it first?", "Yes. Use it for up to 60 days. If it is not for you, bring it back as it is."], ["What about earbuds?", "Those too. We clean them, change the tips and sell them as used."], ["How fast is the money back?", "The same day in the shop, two days by post."]],
  Repairs: [["What does the five years cover?", "Anything that stops working by itself. Drops and water cost the prices on the repair list."], ["Do I get something meanwhile?", "For phones and headphones, yes. We lend you one."]],
  Payment: [["Which cards do you take?", "All the usual ones, and phone payments. Cash in the shop."], ["Can I pay in parts?", "Three equal parts, no interest, for anything over $150."]],
};

export default function TopicFaq() {
  const id = useId();
  const [topic, setTopic] = useState("Delivery");
  const [open, setOpen] = useState(0);
  const names = Object.keys(TOPICS);
  return (
    <section id="questions" className="@container scroll-mt-18 px-3 py-12 text-foreground sm:px-5 sm:py-20">
      <div className="grid gap-8 @4xl:grid-cols-[1fr_1.7fr] @4xl:gap-12">
        <div className="px-2">
          <h2 className="text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">Before you ask</h2>
          <div role="group" aria-label="Topic" className="relative mt-7 grid max-w-xs grid-cols-2 gap-1 @4xl:grid-cols-1">
            {names.map((name) => <button key={name} type="button" aria-pressed={topic === name} onClick={() => { setTopic(name); setOpen(0); }} className={`min-h-13 cursor-pointer rounded-2xl px-5 text-left text-xl font-medium transition-[background-color,padding] duration-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none ${topic === name ? "bg-primary text-primary-foreground @4xl:pl-8" : "hover:bg-muted"}`}>{name}</button>)}
          </div>
        </div>
        <div className="grid content-start gap-2">
          {TOPICS[topic].map(([question, answer], index) => {
            const on = open === index;
            return (
              <div key={question} className={`rounded-[2rem] transition-colors duration-500 motion-reduce:transition-none ${on ? "bg-foreground text-background" : "bg-muted"}`}>
                <h3><button type="button" id={`${id}q${index}`} aria-expanded={on} aria-controls={`${id}a${index}`} onClick={() => setOpen(on ? -1 : index)} className="flex min-h-20 w-full cursor-pointer items-center justify-between gap-4 rounded-[2rem] py-4 pl-7 pr-4 text-left text-xl font-semibold tracking-tight focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:text-2xl">{question}<span aria-hidden="true" className={`grid size-12 shrink-0 place-items-center rounded-full transition-transform duration-500 motion-reduce:transition-none ${on ? "rotate-45 bg-primary text-primary-foreground" : "bg-background"}`}><Plus size={20} /></span></button></h3>
                <div id={`${id}a${index}`} role="region" aria-labelledby={`${id}q${index}`} inert={!on} className={`grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><div className="overflow-hidden"><p className="max-w-2xl px-7 pb-7 text-lg leading-8">{answer}</p></div></div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
