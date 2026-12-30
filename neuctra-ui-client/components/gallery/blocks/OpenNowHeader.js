"use client";

import { useEffect, useState } from "react";
import { Drawer, IconButton, Popover } from "@neuctra/ui";
import { ChevronDown, Menu, Phone, X } from "lucide-react";

const LINKS = [["Bread", "#bread"], ["Cakes to order", "#cakes"], ["Lunch", "#lunch"], ["Find us", "#route"]];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// Opening and closing hour for each day, Sunday first. null is a closed day.
const HOURS = [[8, 13], null, [7, 17], [7, 17], [7, 17], [7, 18], [7, 16]];
const clock = (hour) => `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`;

/** "Open until 17:00", worked out from the hours above and the visitor's clock. */
function stateAt(now) {
  const today = now.getDay();
  const hour = now.getHours() + now.getMinutes() / 60;
  const hours = HOURS[today];
  if (hours && hour >= hours[0] && hour < hours[1]) return { open: true, text: `Open until ${clock(hours[1])}` };
  if (hours && hour < hours[0]) return { open: false, text: `Opens at ${clock(hours[0])}` };
  for (let step = 1; step <= 7; step++) {
    const next = (today + step) % 7;
    if (HOURS[next]) return { open: false, text: `Opens ${step === 1 ? "tomorrow" : DAYS[next]} at ${clock(HOURS[next][0])}` };
  }
  return { open: false, text: "Closed" };
}

function Week({ today }) {
  return <dl>{DAYS.map((_, index) => (index + 1) % 7).map((day) => <div key={day} className={`flex justify-between gap-10 rounded-lg px-3 py-2 ${day === today ? "bg-foreground font-semibold text-background" : ""}`}><dt>{DAYS[day]}</dt><dd className="tabular-nums">{HOURS[day] ? `${clock(HOURS[day][0])} to ${clock(HOURS[day][1])}` : "Closed"}</dd></div>)}</dl>;
}

export default function OpenNowHeader() {
  const [now, setNow] = useState(null); // the server does not know the visitor's time
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = requestAnimationFrame(tick);
    const timer = setInterval(tick, 30_000);
    return () => { cancelAnimationFrame(first); clearInterval(timer); };
  }, []);
  const state = now ? stateAt(now) : { open: false, text: "Opening hours" };
  const lamp = <span aria-hidden="true" className={`size-3 rounded-full border-2 ${state.open ? "border-success bg-success" : "border-current"}`} />;

  return (
    <header className="sticky top-0 z-30 bg-background text-foreground">
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
        <a href="#top" className="justify-self-start text-2xl font-black tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Crumb & Son</a>
        <nav aria-label="Main" className="hidden gap-7 text-lg font-medium lg:flex">{LINKS.map(([label, href]) => <a key={href} href={href} className="py-2.5 decoration-primary decoration-3 underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{label}</a>)}</nav>
        <div className="flex items-center gap-1 justify-self-end">
          <Popover align="end" className="max-sm:hidden" triggerClassName="cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" contentClassName="w-80 rounded-2xl border-foreground bg-background p-3 text-base text-foreground shadow-none" trigger={<span className="flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full border-2 border-foreground px-4 font-semibold">{lamp}{state.text}<ChevronDown size={17} aria-hidden="true" /></span>}>
            <Week today={now?.getDay()} />
          </Popover>
          <IconButton size="lg" variant="ghost" className="rounded-full lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)} icon={<Menu size={24} aria-hidden="true" />} />
        </div>
      </div>
      <p className="flex items-center gap-2.5 bg-muted px-4 py-2.5 font-semibold sm:hidden">{lamp}{state.text}</p>
      <Drawer isOpen={menu} onClose={() => setMenu(false)} size="min(100vw, 26rem)" ariaLabel="Menu" panelClassName="overflow-y-auto border-0 bg-background text-foreground shadow-none">
        <div className="flex min-h-full flex-col p-4">
          <IconButton size="lg" variant="ghost" className="self-end rounded-full" aria-label="Close menu" onClick={() => setMenu(false)} icon={<X size={24} aria-hidden="true" />} />
          <nav aria-label="Phone" className="mb-6">{LINKS.map(([label, href]) => <a key={href} href={href} onClick={() => setMenu(false)} className="block px-3 py-2 text-3xl font-black tracking-tight focus-visible:outline-2 focus-visible:outline-primary">{label}</a>)}</nav>
          <Week today={now?.getDay()} />
          <a href="tel:+15550126" className="mt-6 flex h-14 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><Phone size={19} aria-hidden="true" />555 0126</a>
        </div>
      </Drawer>
    </header>
  );
}
