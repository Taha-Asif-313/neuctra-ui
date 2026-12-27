const LINKS = [["Work", "#work"], ["How", "#how"], ["Contact", "#contact"]];

export default function TextHeader() {
  return (
    <header className="flex items-center justify-between bg-background px-5 py-5 text-foreground sm:px-8">
      <a href="#top" className="font-semibold">Northfold</a>
      <nav aria-label="Main" className="flex gap-6 text-sm">{LINKS.map(([label, href]) => <a key={href} href={href} className="hover:text-primary">{label}</a>)}</nav>
    </header>
  );
}
