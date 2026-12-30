"use client";

import { useState } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";

// Replace the waiting times with your own figures.
const WAYS = [
  { name: "Chat", icon: MessageCircle, wait: "2 minutes", share: 8, text: "Good for order numbers, sizes and quick questions.", action: "Start a chat", href: "#chat" },
  { name: "Call", icon: Phone, wait: "6 minutes", share: 24, text: "Best when something broke or a parcel is lost. 9 to 18, Monday to Saturday.", action: "Call 555 0157", href: "tel:+15550157" },
  { name: "Write", icon: Mail, wait: "4 hours", share: 100, text: "For photos, invoices and longer stories. You get the name of the person who answers.", action: "Write an email", href: "mailto:help@example.com" },
];
const LINKS = [["Track a parcel", "#track"], ["Send it back", "#returns"], ["Sizes", "#sizes"], ["Washing", "#washing"], ["Shops", "#shops"], ["Terms", "#terms"]];

/** Help before links: three ways to reach a person, with the usual wait for each. */
export default function HelpFooter() {
  const [on, setOn] = useState(0);
  const way = WAYS[on];
  return (
    <footer className="bg-muted text-foreground">
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-14 sm:px-6">
        <div className="grid overflow-hidden rounded-3xl bg-background lg:grid-cols-[1fr_1.2fr]">
          <div className="p-6 sm:p-10">
            <h2 className="text-4xl font-bold tracking-tight">Need a person?</h2>
            <div role="group" aria-label="Ways to reach us" className="mt-6 grid gap-1.5">
              {WAYS.map(({ name, icon: Icon, wait }, index) => <button key={name} type="button" aria-pressed={on === index} onClick={() => setOn(index)} className={`flex h-16 cursor-pointer items-center gap-4 rounded-2xl px-5 text-left text-xl font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${on === index ? "bg-foreground text-background" : "hover:bg-muted"}`}><Icon size={22} aria-hidden="true" />{name}<span className="ml-auto text-base font-normal">{wait}</span></button>)}
            </div>
          </div>
          <div aria-live="polite" className="flex flex-col justify-between gap-10 bg-primary p-6 text-primary-foreground sm:p-10">
            <div><p className="text-lg">Usual wait</p><p className="text-6xl font-bold tracking-[-0.05em] sm:text-7xl">{way.wait}</p><div aria-hidden="true" className="mt-5 h-3 rounded-full bg-primary-foreground/30"><span style={{ width: `${way.share}%` }} className="block h-full rounded-full bg-primary-foreground transition-[width] duration-700 ease-[cubic-bezier(.3,1,.3,1)] motion-reduce:transition-none" /></div></div>
            <div><p className="max-w-md text-lg font-medium leading-7">{way.text}</p><a href={way.href} className="mt-5 inline-flex h-14 items-center rounded-full bg-primary-foreground px-7 text-lg font-semibold text-primary transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">{way.action}</a></div>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-3"><p className="text-xl font-bold tracking-tight">Woolpack</p><nav aria-label="Footer"><ul className="flex flex-wrap gap-x-6">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-2.5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary">{label}</a></li>)}</ul></nav></div>
      </div>
    </footer>
  );
}
