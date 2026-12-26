const COLUMNS = [
  ["Shop", ["New in", "Best sellers", "Gift cards", "Sale"]],
  ["Help", ["Delivery", "Returns", "Repairs", "Contact"]],
  ["Company", ["Our makers", "Journal", "Jobs", "Press"]],
];

export default function FooterColumns() {
  return (
    <footer className="overflow-hidden border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-5 pt-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_2fr]">
          <p className="max-w-xs text-2xl font-medium leading-snug tracking-tight text-foreground">Things made slowly, for homes that move fast.</p>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map(([title, links]) => (
              <div key={title}>
                <h2 className="text-sm font-semibold text-foreground">{title}</h2>
                <ul className="mt-4 space-y-3">
                  {links.map((label) => <li key={label}><a href={`#${label.toLowerCase().replaceAll(" ", "-")}`} className="text-sm text-secondary transition-colors hover:text-primary">{label}</a></li>)}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-16 flex flex-wrap justify-between gap-4 border-t border-border py-6 text-sm text-secondary">
          <p>© 2026 Hearth & Pine</p>
          <p className="flex gap-5"><a href="#privacy" className="hover:text-primary">Privacy</a><a href="#terms" className="hover:text-primary">Terms</a></p>
        </div>
      </div>
      <p aria-hidden="true" className="-mb-[0.24em] select-none text-center text-[15vw] font-bold leading-none tracking-tighter text-primary/15">Hearth&Pine</p>
    </footer>
  );
}
