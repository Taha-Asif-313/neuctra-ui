"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

const LINKS = [["Issues", "#issues"], ["Writers", "#writers"], ["Pitch us", "#pitch"], ["Stockists", "#stockists"], ["Privacy", "#privacy"]];

/** The sign-up is the footer: one giant line to write on. */
export default function LetterFooter() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-16 sm:px-8 sm:pt-24">
        {/* In a real page, send the address to your mailing service here. */}
        <form onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
          <label htmlFor="letter-email" className="text-xl sm:text-2xl">A letter from the editors on the first Sunday of the month</label>
          <div className="mt-6 flex items-end gap-4 border-b-3 border-background pb-3 focus-within:border-primary sm:mt-10">
            <input id="letter-email" type="email" required autoComplete="email" placeholder="your@email" value={email} onChange={(event) => { setEmail(event.target.value); setSent(false); }} className="min-w-0 flex-1 bg-transparent text-[clamp(2rem,8.5vw,8rem)] font-medium leading-[1.1] tracking-[-0.05em] outline-none placeholder:text-background/60" />
            <button type="submit" aria-label="Sign up" className="group grid size-14 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-background sm:size-24">{sent ? <Check aria-hidden="true" className="size-6 sm:size-10" /> : <ArrowRight aria-hidden="true" className="size-6 transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transform-none sm:size-10" />}</button>
          </div>
          <p role="status" className="mt-4 min-h-7 text-lg">{sent ? `Thank you. We sent a link to ${email}, press it to confirm.` : ""}</p>
        </form>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 sm:mt-16"><p className="font-serif text-2xl italic">Marginal</p><nav aria-label="Footer"><ul className="flex flex-wrap gap-x-7">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-2.5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-background">{label}</a></li>)}</ul></nav></div>
      </div>
    </footer>
  );
}
