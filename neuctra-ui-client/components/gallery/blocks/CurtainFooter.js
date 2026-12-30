const LINKS = [["Collections", "#collections"], ["The dye house", "#dye"], ["Samples", "#samples"], ["Trade", "#trade"], ["Care", "#care"]];

/** Lies still under the page. The last section lifts like a curtain and shows it. Keep it directly after an opaque <main>. */
export default function CurtainFooter() {
  return (
    <footer className="relative h-[max(38rem,90svh)] [clip-path:inset(0)]">
      <div className="fixed inset-x-0 bottom-0 flex h-[max(38rem,90svh)] flex-col justify-between bg-primary p-4 text-primary-foreground sm:p-8">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap justify-between gap-8">
          <nav aria-label="Footer" className="text-3xl font-medium tracking-tight sm:text-5xl"><ul>{LINKS.map(([label, href]) => <li key={href}><a href={href} className="group inline-flex py-1 focus-visible:outline-2 focus-visible:outline-current sm:py-1.5"><span className="transition-transform duration-500 ease-[cubic-bezier(.3,1,.3,1)] group-hover:translate-x-5 motion-reduce:transform-none">{label}</span></a></li>)}</ul></nav>
          <address className="text-lg not-italic leading-8"><p className="font-semibold">Showroom</p><p>8 Vat Street, Leiden</p><p>Tuesday to Saturday, 10 to 6</p><a href="mailto:cloth@example.com" className="inline-block py-1 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-current">cloth@example.com</a></address>
        </div>
        <p className="text-center text-[25vw] font-semibold leading-[0.78] tracking-[-0.07em]">Madder</p>
      </div>
    </footer>
  );
}
