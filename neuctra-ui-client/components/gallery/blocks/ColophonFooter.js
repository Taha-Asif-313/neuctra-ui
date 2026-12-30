const CREDITS = [["Editor", "Mara Lindqvist"], ["Pictures", "Tom Adeyemi"], ["Design", "Studio Ferro"], ["Binding", "Sewn by hand"], ["Printed in", "Tartu, on uncoated paper"]];
const LINKS = [["This issue", "#issue"], ["Back issues", "#back"], ["Subscribe", "#subscribe"], ["Write for us", "#write"], ["Corrections", "#corrections"]];

/** The last page of a printed book: who made it, how, and where to write. */
export default function ColophonFooter() {
  return (
    <footer className="bg-card px-4 py-16 font-serif text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="border-y-4 border-double border-foreground py-3 text-center"><p className="text-[clamp(2.75rem,10vw,8.5rem)] leading-none tracking-[-0.05em]">The Tidewater</p></div>
        <div className="grid gap-10 pt-10 md:grid-cols-[1.2fr_1fr_1fr] md:gap-0 md:divide-x md:divide-foreground">
          <p className="text-xl leading-8 md:pr-10"><span aria-hidden="true" className="float-left mr-3 mt-1.5 text-7xl leading-[0.75] text-primary">T</span><span className="sr-only">T</span>his quarterly is made by three people in a former net loft. It carries no advertising. It lives from 2,400 readers who pay for it, and from the one who lends us the loft.</p>
          <dl className="text-lg md:px-10">{CREDITS.map(([role, name]) => <div key={role} className="pb-3"><dt className="italic">{role}</dt><dd>{name}</dd></div>)}</dl>
          <nav aria-label="Footer" className="md:pl-10"><ul className="text-2xl">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-1.5 decoration-primary decoration-1 underline-offset-6 hover:italic hover:underline focus-visible:outline-2 focus-visible:outline-primary">{label}</a></li>)}</ul></nav>
        </div>
        <p className="mt-12 text-center text-lg italic">The Net Loft, Quay Street. <a href="mailto:letters@example.com" className="inline-block py-1 underline underline-offset-4">letters@example.com</a></p>
      </div>
    </footer>
  );
}
