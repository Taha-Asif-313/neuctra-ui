const STOPS = [["Programme", "#programme"], ["Line-up", "#lineup"], ["Camping", "#camping"], ["Getting there", "#route"], ["Access", "#access"], ["Questions", "#questions"]];
const FACTS = [["Gate", "North field"], ["Doors", "12:00"], ["Last bus", "01:30"]];
const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 1, 1, 2];

/** A ticket with a stub to tear. Pointing at the stub pulls it away. */
export default function TicketFooter() {
  return (
    <footer className="overflow-hidden bg-muted px-3 py-10 text-foreground sm:px-6 sm:py-16">
      <div className="group/ticket mx-auto flex max-w-7xl flex-col lg:flex-row">
        <div className="relative flex-1 rounded-2xl bg-foreground p-6 text-background sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-6"><p className="text-[clamp(2.75rem,8vw,7rem)] font-black uppercase leading-[0.82] tracking-[-0.05em]">Long<br />Meadow</p><p className="text-xl font-semibold leading-7">10 to 12 July 2027<br />Brennock Farm</p></div>
          <dl className="mt-10 grid grid-cols-3 border-y border-background/40 py-4">{FACTS.map(([name, value]) => <div key={name}><dt className="text-sm">{name}</dt><dd className="mt-0.5 text-lg font-semibold sm:text-2xl">{value}</dd></div>)}</dl>
          <nav aria-label="Footer" className="mt-5"><ul className="grid grid-cols-2 gap-x-8 text-lg sm:grid-cols-3">{STOPS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-2 decoration-primary decoration-2 underline-offset-6 hover:underline focus-visible:outline-2 focus-visible:outline-background">{label}</a></li>)}</ul></nav>
        </div>
        <a href="#tickets" className="group relative flex items-center justify-between gap-6 rounded-2xl bg-primary p-6 text-primary-foreground transition-transform duration-500 ease-[cubic-bezier(.3,1.4,.5,1)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none max-lg:mt-0 lg:w-72 lg:origin-bottom-left lg:flex-col lg:items-start lg:p-8 lg:hover:translate-x-2 lg:hover:rotate-3 lg:focus-visible:translate-x-2">
          {/* The holes along the tear line. */}
          <span aria-hidden="true" className="absolute border-muted max-lg:inset-x-6 max-lg:-top-[3px] max-lg:border-t-6 max-lg:border-dotted lg:inset-y-6 lg:-left-[3px] lg:border-l-6 lg:border-dotted" />
          <span className="text-3xl font-black leading-none tracking-tight lg:text-5xl">Get a ticket</span>
          <span className="text-lg font-semibold max-lg:hidden">Weekend $145<br />Day $60<br />Under 12 free</span>
          <svg viewBox="0 0 70 24" preserveAspectRatio="none" aria-hidden="true" className="h-14 w-28 shrink-0 fill-current lg:h-20 lg:w-full">{BARS.map((width, index) => <rect key={index} x={BARS.slice(0, index).reduce((sum, bar) => sum + bar + 0.9, 0)} width={width * 0.8} height="24" />)}</svg>
        </a>
      </div>
      <p className="mx-auto mt-5 max-w-7xl px-2">Long Meadow is run by 40 neighbours and 600 volunteers.</p>
    </footer>
  );
}
