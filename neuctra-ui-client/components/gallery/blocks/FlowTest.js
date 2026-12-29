"use client";

import { useState } from "react";
import { Button, Slider } from "@neuctra/ui";
import { Check, CreditCard, FileText, GitFork, Mail, MessageSquare, Play } from "lucide-react";

const LIMIT = 100;
// left and top: the middle of each step on the board, in percent. branch: which orders pass here.
const STEPS = [
  { title: "Order paid", text: "From the web shop", icon: CreditCard, left: 12, top: 50 },
  { title: "Check", text: "Is it over $100?", icon: GitFork, left: 38, top: 50 },
  { title: "Post in chat", text: "Tell the packing room", icon: MessageSquare, left: 64, top: 22, branch: "over" },
  { title: "Make a file", text: "Print the gift card", icon: FileText, left: 88, top: 22, branch: "over" },
  { title: "Send email", text: "Say thank you", icon: Mail, left: 64, top: 78, branch: "under" },
];
const WIRES = { all: "M12 50H38", over: "M38 50C52 50 50 22 64 22H88", under: "M38 50C52 50 50 78 64 78" };
const wire = { fill: "none", strokeWidth: 3, vectorEffect: "non-scaling-stroke" };
const SECONDS = 1.6; // how long the test takes to cross the board

export default function FlowTest() {
  const [total, setTotal] = useState(142);
  const [ran, setRan] = useState(false);
  const branch = total > LIMIT ? "over" : "under";
  const passes = (step) => !step.branch || step.branch === branch;
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-foreground sm:px-6 sm:py-20">
      <div className="grid items-end gap-6 lg:grid-cols-[1.4fr_1fr]">
        <h2 className="max-w-2xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl">Test it before your customers do</h2>
        <div className="flex items-end gap-5 rounded-2xl bg-muted p-5"><div className="min-w-0 flex-1"><Slider label="Sample order" min={20} max={300} step={1} value={total} onChange={(value) => { setTotal(value); setRan(false); }} showValue formatValue={(value) => `$${value}`} /></div><Button className="shrink-0 rounded-full" disabled={ran} onClick={() => setRan(true)} iconBefore={<Play size={16} aria-hidden="true" />}>Run</Button></div>
      </div>
      <div className="relative mt-6 rounded-3xl bg-muted p-4 md:h-[27rem]">
        {[false, true].map((lit) => (
          <svg key={String(lit)} aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style={lit ? { clipPath: `inset(0 ${ran ? 0 : 100}% 0 0)`, transitionDuration: ran ? `${SECONDS}s` : "0s" } : undefined} className={`absolute inset-0 size-full max-md:hidden ${lit ? "text-primary transition-[clip-path] ease-linear motion-reduce:transition-none" : "text-foreground/25"}`}>
            {Object.entries(WIRES).map(([key, d]) => (!lit || key === "all" || key === branch) && <path key={key} d={d} stroke="currentColor" {...wire} />)}
          </svg>
        ))}
        <ol className="grid gap-2 md:contents">
          {STEPS.map((step) => {
            const { title, text, icon: Icon, left, top } = step;
            const lit = ran && passes(step);
            return (
              <li key={title} style={{ "--left": `${left}%`, "--top": `${top}%`, transitionDelay: lit ? `${(left / 100) * SECONDS}s` : "0s" }} className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 transition-colors duration-300 motion-reduce:transition-none md:absolute md:left-(--left) md:top-(--top) md:w-[21%] md:-translate-x-1/2 md:-translate-y-1/2 lg:p-4 ${lit ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}>
                <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-xl md:max-lg:hidden ${lit ? "bg-primary-foreground text-primary" : "bg-muted"}`}>{lit ? <Check size={20} /> : <Icon size={20} />}</span>
                <span className="min-w-0"><b className="block font-semibold leading-tight">{title}</b><span className="block text-sm leading-snug">{text}</span></span>
                {step.branch && <span className="ml-auto text-sm font-semibold md:hidden">{step.branch === "over" ? "Yes" : "No"}</span>}
              </li>
            );
          })}
        </ol>
        <span aria-hidden="true" className="absolute left-[51%] top-[29%] -translate-x-1/2 rounded-full bg-foreground px-3 py-1 text-sm font-semibold text-background max-md:hidden">Yes</span>
        <span aria-hidden="true" className="absolute left-[51%] top-[71%] -translate-x-1/2 -translate-y-full rounded-full bg-foreground px-3 py-1 text-sm font-semibold text-background max-md:hidden">No</span>
      </div>
      <p role="status" className="mt-5 min-h-7 text-lg">{ran ? (branch === "over" ? `$${total} is over $100. The packing room knows and the gift card is printed.` : `$${total} is not over $100. The customer gets a thank-you email.`) : "Pick an amount, press run and watch which way the order goes."}</p>
    </section>
  );
}
