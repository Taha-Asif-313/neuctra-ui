"use client";

import { useState } from "react";
import { Button, ToggleGroup } from "@neuctra/ui";
import { CalendarClock, CreditCard, PackageCheck } from "lucide-react";

const START = [
  { id: 1, group: "Today", photo: "/gallery/photos/person-6.webp", name: "Sofia Brandt", text: "invited you to Garden supper, Friday at 19:00", time: "12 min", unread: true, invite: true },
  { id: 2, group: "Today", icon: "parcel", name: "Parcel delivered", text: "Left with your neighbour at number 9", time: "2 h", unread: true },
  { id: 3, group: "Today", photo: "/gallery/photos/person-5.webp", name: "Rob Haines", text: "answered your question about parking", time: "5 h" },
  { id: 4, group: "Earlier", icon: "date", name: "Class moved", text: "Life drawing now starts at 14:30 on Sunday", time: "Tue", unread: true },
  { id: 5, group: "Earlier", icon: "card", name: "Payment received", text: "$48 for two places, receipt 3310", time: "Mon" },
  { id: 6, group: "Earlier", photo: "/gallery/photos/person-1.webp", name: "Clara Moss", text: "shared 14 photos from the workshop", time: "Sun" },
];
const ICONS = { parcel: PackageCheck, date: CalendarClock, card: CreditCard };

export default function MobileAlerts() {
  const [items, setItems] = useState(START);
  const [show, setShow] = useState("all");
  const [answer, setAnswer] = useState("");
  const unread = items.filter((item) => item.unread).length;
  const read = (id) => setItems((now) => now.map((item) => (!id || item.id === id ? { ...item, unread: false } : item)));
  const shown = items.filter((item) => show === "all" || item.unread);
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-background text-foreground">
      <header className="px-5 pt-7">
        <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold tracking-tight">Notifications</h1><Button variant="link" className="px-0" disabled={!unread} onClick={() => read()}>Mark all read</Button></div>
        <ToggleGroup aria-label="Show" className="mt-4" size="sm" fullWidth value={show} onChange={(value) => value && setShow(value)} options={[{ value: "all", label: "All" }, { value: "new", label: `Unread (${unread})` }]} />
      </header>
      {["Today", "Earlier"].map((group) => shown.some((item) => item.group === group) && (
        <section key={group} aria-label={group} className="pt-6">
          <h2 className="px-5 text-sm font-semibold">{group}</h2>
          <ul className="mt-2">
            {shown.filter((item) => item.group === group).map((item) => {
              const Icon = ICONS[item.icon];
              return (
                <li key={item.id} className={`border-b border-border px-5 py-4 ${item.unread ? "bg-muted" : ""}`}>
                  <button type="button" onClick={() => read(item.id)} className="flex w-full gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                    {item.photo ? <img src={item.photo} alt="" className="size-11 shrink-0 rounded-full object-cover" /> : <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Icon size={20} aria-hidden="true" /></span>}
                    <span className="min-w-0 flex-1 text-sm leading-5"><span className="block font-semibold">{item.name}</span><span className="text-secondary">{item.text}</span></span>
                    <span className="flex shrink-0 flex-col items-end gap-2 text-sm text-secondary">{item.time}{item.unread && <span role="img" aria-label="Unread" className="size-2.5 rounded-full bg-primary" />}</span>
                  </button>
                  {item.invite && <div className="mt-3 flex items-center gap-2 pl-14">{answer ? <p role="status" className="text-sm font-medium text-primary">{answer}</p> : <><Button onClick={() => { setAnswer("You are going"); read(item.id); }}>Accept</Button><Button variant="outline" onClick={() => { setAnswer("You said no"); read(item.id); }}>Decline</Button></>}</div>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {!shown.length && <p className="m-auto px-5 py-10 text-secondary">You have read everything.</p>}
    </div>
  );
}
