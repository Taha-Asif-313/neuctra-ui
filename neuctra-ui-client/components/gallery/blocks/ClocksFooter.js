"use client";

import { useEffect, useState } from "react";

const OFFICES = [["Lahore", "Asia/Karachi", "+92 42 555 0114"], ["Lisbon", "Europe/Lisbon", "+351 21 555 0118"], ["Toronto", "America/Toronto", "+1 416 555 0121"]];
const LINKS = [["Work", "#work"], ["Services", "#services"], ["Team", "#team"], ["Notes", "#notes"], ["Careers", "#careers"]];

function timeIn(zone, now) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(now).map(({ type, value }) => [type, value]));
  const hour = Number(parts.hour);
  return { hour, minute: Number(parts.minute), text: `${parts.hour}:${parts.minute}`, awake: hour >= 9 && hour < 18 && !["Sat", "Sun"].includes(parts.weekday) };
}

/** Three offices with their real local time, and who is at work right now. */
export default function ClocksFooter() {
  const [now, setNow] = useState(null); // set in the browser, so the server's clock never shows
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = requestAnimationFrame(tick);
    const timer = setInterval(tick, 10_000);
    return () => { cancelAnimationFrame(first); clearInterval(timer); };
  }, []);
  return (
    <footer className="bg-background text-foreground">
      <div className="grid border-y border-foreground md:grid-cols-3 md:divide-x md:divide-foreground">
        {OFFICES.map(([city, zone, phone]) => {
          const time = now && timeIn(zone, now);
          return (
            <section key={city} className={`flex items-center justify-between gap-6 px-4 py-6 transition-colors duration-500 max-md:border-b max-md:border-foreground max-md:last:border-b-0 sm:px-8 md:flex-col md:items-start md:py-10 ${time?.awake ? "bg-primary text-primary-foreground" : ""}`}>
              <svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" className="size-24 shrink-0 md:size-44">
                <circle cx="50" cy="50" r="47" strokeWidth="2" />
                {Array.from({ length: 12 }, (_, index) => <path key={index} d="M50 7v5" strokeWidth="2" transform={`rotate(${index * 30} 50 50)`} />)}
                <g className="transition-transform duration-700 motion-reduce:transition-none" style={{ transformOrigin: "50px 50px", transform: `rotate(${time ? (time.hour % 12) * 30 + time.minute / 2 : 0}deg)` }}><path d="M50 50V28" strokeWidth="5" /></g>
                <g className="transition-transform duration-700 motion-reduce:transition-none" style={{ transformOrigin: "50px 50px", transform: `rotate(${time ? time.minute * 6 : 0}deg)` }}><path d="M50 50V16" strokeWidth="3" /></g>
              </svg>
              <div className="max-md:flex-1"><h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{city}</h2><p className="mt-1 min-h-7 text-lg tabular-nums">{time ? `${time.text}, ${time.awake ? "at work" : "away"}` : ""}</p><a href={`tel:${phone.replaceAll(" ", "")}`} className="inline-block py-1.5 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-current">{phone}</a></div>
            </section>
          );
        })}
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-2 px-4 py-6 sm:px-8"><p className="text-2xl font-bold tracking-tight">Meridian Works</p><nav aria-label="Footer"><ul className="flex flex-wrap gap-x-7 text-lg">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary">{label}</a></li>)}</ul></nav></div>
    </footer>
  );
}
