const LINKS = [["Try it", "#try"], ["What it checks", "#checks"], ["Status page", "#status"], ["Services", "#services"], ["Pricing", "#pricing"], ["Questions", "#questions"]];

export default function FooterSlim() {
  return (
    <footer className="mx-auto grid max-w-7xl gap-8 px-4 py-14 text-foreground sm:px-6 md:grid-cols-[1fr_auto] md:items-end">
      <div><p className="text-3xl font-bold tracking-tight">Pingdeck</p><p className="mt-2 text-secondary">Awake since the first deploy.</p></div>
      <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-6 gap-y-1 font-semibold">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block rounded-lg py-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary">{label}</a></li>)}</ul></nav>
    </footer>
  );
}
