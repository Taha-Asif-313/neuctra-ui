"use client";

import { useState } from "react";
import { Avatar, Button, IconButton } from "@neuctra/ui";
import { Bike, Check, House, MessageCircle, Phone } from "lucide-react";

const STEPS = [
  { name: "Order confirmed", time: "18:04", away: 26, at: [40, 178] },
  { name: "Being cooked", time: "18:10", away: 20, at: [40, 178] },
  { name: "On the way", time: "18:24", away: 9, at: [196, 112] },
  { name: "At your door", time: "18:33", away: 0, at: [336, 48] },
];

export default function MobileTracking() {
  const [step, setStep] = useState(2);
  const now = STEPS[step];
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <svg viewBox="0 0 375 230" role="img" aria-label={`Map. The rider is ${now.away ? `${now.away} minutes away` : "at your door"}.`} className="w-full bg-muted">
        <path className="fill-primary/15" d="M0 0h118l-22 62L0 88z M250 150h125v80H226z" />
        <g className="stroke-background" fill="none" strokeWidth="11"><path d="M-10 178H196V48H390M96 -10V240M300 -10V240M-10 112H390" /></g>
        <g className="stroke-background" fill="none" strokeWidth="5"><path d="M148 -10V240M248 -10V240M-10 146H390M-10 20H390" /></g>
        <path className="stroke-primary" d="M40 178H196V48H336" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle className="fill-background stroke-primary" cx="40" cy="178" r="7" strokeWidth="4" />
        <g transform="translate(336 48)"><circle className="fill-foreground" r="16" /><House x="-8" y="-8" size={16} className="text-background" /></g>
        {step < 3 && <g style={{ transform: `translate(${now.at[0]}px, ${now.at[1]}px)`, transition: "transform .6s" }}><circle className="fill-primary stroke-background" r="19" strokeWidth="4" /><Bike x="-9" y="-9" size={18} className="text-primary-foreground" /></g>}
      </svg>

      <div className="px-5 pt-6">
        <h1 className="text-3xl font-semibold tracking-tight">{now.away ? `${now.away} minutes` : "It is here"}</h1>
        <p className="mt-1 text-secondary">{now.away ? "Until it reaches 6 Canal Row" : "Handed over at 6 Canal Row"}</p>
      </div>

      <div className="mx-5 mt-5 flex items-center gap-3 rounded-2xl border border-border p-3">
        <Avatar src="/gallery/photos/person-2.webp" alt="" size="lg" />
        <div className="min-w-0 flex-1"><h2 className="font-semibold">Marcus</h2><p className="text-sm text-secondary">Your rider, by bicycle</p></div>
        <IconButton variant="soft" size="lg" aria-label="Message Marcus" icon={<MessageCircle size={19} aria-hidden="true" />} />
        <IconButton size="lg" aria-label="Call Marcus" icon={<Phone size={19} className="text-primary-foreground" aria-hidden="true" />} />
      </div>

      <ol className="px-5 pt-6" aria-label="Order progress">
        {STEPS.map((item, index) => (
          <li key={item.name} aria-current={index === step ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
            {index < 3 && <span aria-hidden="true" className={`absolute left-[11px] top-6 h-full w-0.5 ${index < step ? "bg-primary" : "bg-border"}`} />}
            <span aria-hidden="true" className={`relative grid size-6 shrink-0 place-items-center rounded-full ${index <= step ? "bg-primary text-primary-foreground" : "border-2 border-border bg-background"}`}>{index < step || step === 3 ? <Check size={14} /> : index === step && <span className="size-2 rounded-full bg-current" />}</span>
            <span className={`flex-1 ${index === step ? "font-semibold" : index > step ? "text-secondary" : ""}`}>{item.name}</span>
            <span className="text-sm tabular-nums text-secondary">{index > step ? `About ${item.time}` : item.time}</span>
          </li>
        ))}
      </ol>
      <div className="mt-auto px-5 pb-6 pt-6"><Button size="lg" variant="outline" fullWidth onClick={() => setStep((step + 1) % STEPS.length)}>{step === 3 ? "Track it again" : "Refresh status"}</Button></div>
    </div>
  );
}
