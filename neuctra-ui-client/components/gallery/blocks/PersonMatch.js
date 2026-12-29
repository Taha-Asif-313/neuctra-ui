"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";
import { Check } from "lucide-react";

const TOPICS = [{ name: "Worry" }, { name: "Low mood" }, { name: "Sleep" }, { name: "Grief" }, { name: "Work stress" }, { name: "Couples" }, { name: "Anger" }, { name: "New parents" }];
// helps: places in TOPICS.
const PEOPLE = [
  { name: "Peter Lindqvist", helps: [0, 4, 2], text: "Was an engineer for twenty years. Likes a clear plan.", photo: "/gallery/photos/calm-peter.webp", alt: "A man with glasses and a yellow jumper, smiling", times: ["Mon 9:00", "Tue 17:30", "Thu 12:00"] },
  { name: "Omar Haddad", helps: [1, 3, 6], text: "Often starts by walking. Talking is easier side by side.", photo: "/gallery/photos/calm-omar.webp", alt: "A smiling man with a beard and a wool hat", times: ["Tue 10:00", "Wed 16:00", "Fri 8:30"] },
  { name: "Ravi Menon", helps: [5, 7, 6], text: "Sees couples in the evening, when the children are asleep.", photo: "/gallery/photos/calm-ravi.webp", alt: "A man with grey hair and a blue roll-neck", times: ["Mon 18:00", "Wed 19:00", "Sat 10:00"] },
  { name: "Tom Wells", helps: [2, 1, 7], text: "Works early and late, for people with odd hours.", photo: "/gallery/photos/calm-tom.webp", alt: "A man with a dark beard laughing in the sun", times: ["Tue 7:30", "Thu 20:00", "Fri 13:00"] },
];
const CSS = `
@media (prefers-reduced-motion: no-preference) { .match-photo { animation: match-photo .8s cubic-bezier(.22,1,.36,1) both; } }
@keyframes match-photo { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** Say what it is about. Whoever fits best gets the large place. */
export default function PersonMatch() {
  const [topics, setTopics] = useState([2]);
  const [picked, setPicked] = useState(null); // someone chosen by hand
  const [slot, setSlot] = useState(null);
  const hits = PEOPLE.map(({ helps }) => helps.filter((topic) => topics.includes(topic)).length);
  const best = hits.indexOf(Math.max(...hits));
  const open = picked ?? best;
  const person = PEOPLE[open];
  const toggle = (topic) => { setTopics(topics.includes(topic) ? topics.filter((item) => item !== topic) : [...topics, topic]); setPicked(null); setSlot(null); };
  const show = (index) => { setPicked(index); setSlot(null); };
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <style>{CSS}</style>
      <h2 className="text-balance text-4xl font-semibold leading-none tracking-[-0.045em] sm:text-6xl">What is it about?</h2>
      <div role="group" aria-label="What is it about" className="mt-7 flex flex-wrap gap-2">{TOPICS.map(({ name }, index) => { const on = topics.includes(index); return <button key={name} type="button" aria-pressed={on} onClick={() => toggle(index)} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-5 text-lg font-medium transition-colors duration-300 ${focus} ${on ? "bg-primary text-primary-foreground" : "bg-muted hover:text-primary"}`}>{on && <Check size={18} aria-hidden="true" />}{name}</button>; })}</div>
      <div className="mt-8 grid gap-3 lg:grid-cols-[1.7fr_1fr]">
        <div className="grid overflow-hidden rounded-3xl bg-muted sm:grid-cols-2">
          <div className="h-80 overflow-hidden sm:h-full sm:min-h-[30rem]"><img key={open} src={person.photo} alt={person.alt} width={800} height={1000} loading="lazy" className="match-photo size-full object-cover object-top" /></div>
          <div className="flex flex-col justify-between gap-8 p-6 sm:p-8">
            <div aria-live="polite"><p className="font-semibold">{hits[open] ? `Fits ${hits[open]} of ${topics.length}` : "Also has time"}</p><h3 className="mt-2 text-4xl font-semibold leading-none tracking-[-0.04em]">{person.name}</h3><p className="mt-4 text-lg leading-7 text-secondary">{person.text}</p><p className="mt-4 font-medium">{person.helps.map((topic) => TOPICS[topic].name).join(", ")}</p></div>
            <div><p className="mb-2 font-semibold">Free this week</p><div role="group" aria-label="Free times" className="grid grid-cols-3 gap-2 sm:grid-cols-1">{person.times.map((time, index) => <button key={time} type="button" aria-pressed={slot === index} onClick={() => setSlot(index)} className={`min-h-12 cursor-pointer rounded-xl px-2 font-semibold tabular-nums transition-colors duration-300 ${focus} ${slot === index ? "bg-foreground text-background" : "bg-background hover:text-primary"}`}>{time}</button>)}</div><Button size="lg" fullWidth disabled={slot === null} className="mt-3 rounded-full">{slot === null ? "Pick a time" : `Meet on ${person.times[slot]}`}</Button></div>
          </div>
        </div>
        <ul className="grid gap-3">{PEOPLE.map(({ name, photo, helps }, index) => index !== open && <li key={name}><button type="button" onClick={() => show(index)} className={`flex size-full min-h-28 cursor-pointer items-center gap-4 rounded-3xl bg-muted p-3 text-left transition-colors duration-300 hover:text-primary ${focus}`}><img src={photo} alt="" width={240} height={240} loading="lazy" className="size-24 shrink-0 rounded-2xl object-cover object-top" /><span><b className="block text-xl font-semibold tracking-tight">{name}</b><span className="mt-1 block leading-6 text-secondary">{helps.map((topic) => TOPICS[topic].name).join(", ")}</span></span></button></li>)}</ul>
      </div>
    </section>
  );
}
