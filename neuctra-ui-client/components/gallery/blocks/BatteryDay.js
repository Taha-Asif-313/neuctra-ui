const DAYS = [
  { time: "Day 1", left: 100, title: "Out for a run", text: "GPS on, music from the watch, phone at home. It is full and so are you." },
  { time: "Day 3", left: 77, title: "Meetings", text: "It taps your wrist once for a call and stays dark for everything else." },
  { time: "Day 6", left: 44, title: "Shopping, cooking", text: "Two timers and one bus pass. You have stopped thinking about it." },
  { time: "Day 9", left: 11, title: "Back to the drawer", text: "It asks for the charger on a Tuesday evening. An hour later it is full again." },
];
const END = DAYS[DAYS.length - 1].left;
// The battery beside the photo drains while the days scroll past. Without scroll timelines it shows the last one.
const CSS = `
@property --charge { syntax: "<integer>"; inherits: true; initial-value: ${END}; }
.battery-day { --charge: ${END}; }
.battery-fill { transform: scaleX(calc(var(--charge) / 100)); transform-origin: left; }
.battery-number::after { counter-reset: charge var(--charge); content: counter(charge) "%"; }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .battery-day { view-timeline: --battery-day; }
  .battery-meter { animation: battery-day linear both; animation-timeline: --battery-day; animation-range: contain 0% contain 100%; }
  .battery-hour { animation: battery-hour linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; }
} }
@keyframes battery-day { from { --charge: 100; } to { --charge: ${END}; } }
@keyframes battery-hour { from { transform: translateY(2.5rem) scale(.94); } }`;

export default function BatteryDay() {
  return (
    <section id="battery" className="@container scroll-mt-18 px-3 py-12 text-foreground sm:px-5 sm:py-20">
      <style>{CSS}</style>
      <h2 className="max-w-4xl px-2 text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">Nine days on your wrist, one charge</h2>
      <div className="battery-day mt-8 grid items-start gap-3 @4xl:grid-cols-[1.25fr_1fr]">
        <div className="sticky top-20 z-10 @4xl:top-22">
          <div className="relative h-[17rem] overflow-hidden rounded-[2.5rem] @4xl:h-[clamp(26rem,calc(100svh-7.5rem),44rem)]">
            <img src="/gallery/photos/store-run.webp" alt="A runner's wrist with a round watch on a yellow strap" width={1200} height={960} loading="lazy" className="absolute inset-0 size-full object-cover" />
            <div className="battery-meter absolute inset-x-3 bottom-3 flex items-center gap-4 rounded-[1.9rem] bg-background p-3 pr-6 @4xl:inset-x-5 @4xl:bottom-5 @4xl:p-4 @4xl:pr-8">
              <div aria-hidden="true" className="flex flex-1 items-center gap-1"><div className="h-12 flex-1 overflow-hidden rounded-2xl bg-muted p-1.5 @4xl:h-18"><div className="size-full overflow-hidden rounded-xl"><div className="battery-fill size-full bg-primary" /></div></div><span className="h-5 w-1.5 rounded-full bg-muted" /></div>
              <p className="battery-number text-3xl font-semibold tabular-nums tracking-tight @4xl:text-5xl"><span className="sr-only">Left on day nine: </span></p>
            </div>
          </div>
        </div>
        <ol className="grid gap-3">
          {DAYS.map(({ time, left, title, text }) => (
            <li key={time} className="battery-hour flex min-h-64 flex-col justify-between rounded-[2.5rem] bg-muted p-6 @4xl:min-h-96 @4xl:p-9">
              <p className="flex items-baseline justify-between gap-4 font-semibold tabular-nums tracking-tight"><span className="text-5xl @4xl:text-7xl">{time}</span><span className="text-xl">{left}%</span></p>
              <div><h3 className="text-3xl font-semibold tracking-tight">{title}</h3><p className="mt-2 max-w-md text-lg leading-7 text-secondary">{text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
