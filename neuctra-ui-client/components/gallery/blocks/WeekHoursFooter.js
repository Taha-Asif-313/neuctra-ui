"use client";

import { useEffect, useState } from "react";

const LINKS = [["Climbing", "#climbing"], ["Courses", "#courses"], ["Children", "#children"], ["Prices", "#prices"], ["Shoe hire", "#shoes"]];
// Monday first: [opens, closes] in hours.
const WEEK = [["Mon", 14, 23], ["Tue", 10, 23], ["Wed", 10, 23], ["Thu", 10, 23], ["Fri", 10, 22], ["Sat", 9, 21], ["Sun", 9, 20]];
const START = 8;
const SPAN = 16;
const place = (hour) => `${((hour - START) / SPAN) * 100}%`;

/** The whole week as bars on one scale, with a line at this very minute. */
export default function WeekHoursFooter() {
  const [now, setNow] = useState(null); // the visitor's clock, unknown to the server
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = requestAnimationFrame(tick);
    const timer = setInterval(tick, 60_000);
    return () => { cancelAnimationFrame(first); clearInterval(timer); };
  }, []);
  const today = now ? (now.getDay() + 6) % 7 : -1;
  const hour = now ? now.getHours() + now.getMinutes() / 60 : 0;
  const open = today >= 0 && hour >= WEEK[today][1] && hour < WEEK[today][2];

  return (
    <footer className="bg-background text-foreground">
      <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 border-t-2 border-foreground px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.7fr]">
        <div className="flex flex-col justify-between gap-8">
          <div><p className="text-5xl font-extrabold uppercase leading-[0.9] tracking-[-0.04em] sm:text-6xl">Granite<br />Hall</p><p aria-live="polite" className="mt-5 min-h-7 text-xl font-semibold">{now ? (open ? `Open now, until ${WEEK[today][2]}:00` : "Closed right now") : ""}</p></div>
          <nav aria-label="Footer"><ul className="grid grid-cols-2 text-lg">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-1.5 decoration-primary decoration-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary">{label}</a></li>)}</ul></nav>
          <p>Quarry Road 2, bus 14 to the last stop</p>
        </div>
        <div>
          <h2 className="sr-only">Opening hours</h2>
          <div aria-hidden="true" className="relative ml-14 h-7 text-sm tabular-nums">{[8, 12, 16, 20].map((mark) => <span key={mark} style={{ left: place(mark) }} className={`absolute ${mark === 20 ? "max-sm:hidden" : ""}`}>{mark}:00</span>)}<span className="absolute right-0">24:00</span></div>
          <dl className="grid gap-1.5">
            {WEEK.map(([day, from, to], index) => (
              <div key={day} className="grid grid-cols-[3.5rem_1fr] items-center">
                <dt className={index === today ? "font-bold" : ""}>{day}</dt>
                <dd className="relative h-11 bg-muted">
                  <span style={{ left: place(from), width: `${((to - from) / SPAN) * 100}%` }} className={`absolute inset-y-0 flex items-center justify-between px-3 font-semibold tabular-nums ${index === today ? "bg-primary text-primary-foreground" : "bg-foreground text-background"}`}><span>{from}:00</span><span className="sr-only"> to </span><span>{to}:00</span></span>
                  {index === today && hour >= START && <span aria-hidden="true" style={{ left: place(hour) }} className="absolute -inset-y-1 w-1 bg-foreground outline-2 outline-background" />}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </footer>
  );
}
