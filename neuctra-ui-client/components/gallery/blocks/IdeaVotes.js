"use client";

import { useState } from "react";
import { Button, Input } from "@neuctra/ui";
import { Check, ChevronUp } from "lucide-react";

const STAGES = ["Thinking", "Planned", "Building", "Live"];
// stage: a place in STAGES.
const IDEAS = [
  { name: "Dark mode for the night shift", text: "Our kitchen closes at two in the morning and the screen is the brightest thing in the room.", votes: 214, stage: 2 },
  { name: "Two people in one document", text: "We keep replacing each other’s changes when we both work on the menu.", votes: 213, stage: 1 },
  { name: "Export everything as one file", text: "My accountant wants one file a month, not nine.", votes: 187, stage: 1 },
  { name: "Undo for deleted rows", text: "One wrong tap and a week of orders was gone.", votes: 186, stage: 3 },
];
const MOST = 6; // ideas that fit in the list
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export default function IdeaVotes() {
  const [added, setAdded] = useState([]);
  const [mine, setMine] = useState([]); // the ideas you voted for
  const [open, setOpen] = useState(0);
  const [draft, setDraft] = useState("");
  const ideas = [...IDEAS, ...added];
  const votes = ideas.map((idea, index) => idea.votes + (mine.includes(index) ? 1 : 0));
  // A vote you just gave wins a tie, so the row moves.
  const order = ideas.map((_, index) => index).sort((a, b) => votes[b] - votes[a] || mine.includes(b) - mine.includes(a) || a - b);
  const idea = ideas[open];
  const vote = (index) => setMine(mine.includes(index) ? mine.filter((item) => item !== index) : [...mine, index]);
  const add = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setAdded([...added, { name: draft.trim(), text: "You asked for this just now.", votes: 0, stage: 0 }]);
    setMine([...mine, ideas.length]);
    setOpen(ideas.length);
    setDraft("");
  };
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <h2 className="max-w-3xl text-balance text-4xl font-bold leading-[1.02] tracking-[-0.045em] sm:text-6xl">What should we build next?</h2>
      <div className="mt-10 grid gap-3 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-3xl bg-muted p-3 sm:p-5">
          <form onSubmit={add} className="flex items-end gap-2 pb-4"><div className="min-w-0 flex-1"><Input label="Your idea" placeholder="It would help if..." value={draft} maxLength={60} disabled={ideas.length >= MOST} onChange={(event) => setDraft(event.target.value)} /></div><Button type="submit" disabled={!draft.trim()} className="rounded-full">Add</Button></form>
          {/* Every row keeps its place in the page and slides to its rank. */}
          <ul style={{ height: `${ideas.length * 6}rem` }} className="relative transition-[height] duration-500 motion-reduce:transition-none">
            {ideas.map(({ name, stage }, index) => (
              <li key={index} style={{ transform: `translateY(${order.indexOf(index) * 100}%)` }} className="absolute inset-x-0 top-0 h-24 pb-2 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none">
                <div className={`flex h-full items-center gap-2 rounded-2xl p-2 transition-colors duration-300 ${open === index ? "bg-foreground text-background" : "bg-background"}`}>
                  <button type="button" aria-pressed={mine.includes(index)} aria-label={`Vote for ${name}, ${votes[index]} votes`} onClick={() => vote(index)} className={`grid h-full w-16 shrink-0 cursor-pointer place-content-center place-items-center rounded-xl font-bold tabular-nums transition-colors duration-300 ${focus} ${mine.includes(index) ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}><ChevronUp size={20} aria-hidden="true" />{votes[index]}</button>
                  <button type="button" aria-pressed={open === index} onClick={() => setOpen(index)} className={`h-full min-w-0 flex-1 cursor-pointer rounded-xl px-3 text-left ${focus}`}><b className="line-clamp-2 font-semibold leading-tight sm:text-xl">{name}</b><span className="text-sm">{STAGES[stage]}</span></button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div aria-live="polite" className="flex flex-col justify-between gap-10 rounded-3xl bg-foreground p-6 text-background sm:p-9">
          <div><h3 className="break-words text-3xl font-bold leading-tight tracking-tight">{idea.name}</h3><p className="mt-4 text-lg leading-8">{idea.text}</p></div>
          <ol className="grid gap-1">{STAGES.map((name, index) => <li key={name} className={`flex items-center gap-4 rounded-2xl p-2 text-lg font-semibold ${index === idea.stage ? "bg-background text-foreground" : ""}`}><span aria-hidden="true" className={`grid size-10 place-items-center rounded-full transition-colors duration-500 ${index <= idea.stage ? "bg-primary text-primary-foreground" : "bg-background/15"}`}>{index <= idea.stage ? <Check size={18} /> : index + 1}</span>{name}{index === idea.stage && <span className="ml-auto pr-3 text-sm">Now</span>}</li>)}</ol>
        </div>
      </div>
    </section>
  );
}
