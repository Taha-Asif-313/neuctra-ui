const COLUMNS = [
  { title: "Your visit", links: [["What brings you in?", "#visit"], ["The first visit", "#first-visit"], ["Book a time", "#book"]] },
  { title: "The clinic", links: [["Treatments", "#treatments"], ["Team", "#team"], ["Find us", "#find"]] },
  { title: "Good to know", links: [["Fees", "#fees"], ["Questions", "#questions"], ["Two-minute timer", "#brush"]] },
];

export default function ClinicFooter() {
  return (
    <footer className="mx-auto max-w-7xl p-3">
      <div className="rounded-3xl bg-foreground p-6 text-background sm:p-12">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_2fr]">
          <div><p className="text-xl font-semibold">Pain at night?</p><a href="tel:+15550123" className="mt-1 inline-block rounded-lg text-5xl font-semibold tracking-tight underline-offset-8 hover:underline focus-visible:outline-3 focus-visible:outline-background">555 0123</a><p className="mt-3 max-w-xs leading-7">One of the dentists picks up, every night of the year.</p></div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-8 sm:grid-cols-3">{COLUMNS.map(({ title, links }) => <nav key={title} aria-label={title} className="max-sm:last:col-span-2"><h2 className="font-semibold">{title}</h2><ul className="mt-1 max-sm:flex max-sm:flex-wrap max-sm:gap-x-4 sm:mt-2">{links.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-1.5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-background">{label}</a></li>)}</ul></nav>)}</div>
        </div>
        <div className="mt-8 flex sm:mt-14 flex-wrap items-end justify-between gap-6"><p className="text-5xl font-semibold leading-none tracking-tight sm:text-8xl">Brightside</p><p className="max-sm:hidden">40 Park Row, next to the library</p></div>
      </div>
    </footer>
  );
}
