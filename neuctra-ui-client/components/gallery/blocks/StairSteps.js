const STEPS = [
  { title: "Listen", text: "One week. We talk to the people who will use it." },
  { title: "Draw", text: "Two weeks. Three routes on paper, one chosen together." },
  { title: "Make", text: "As long as it needs. You see it every Friday." },
];

export default function StairSteps() {
  return (
    <section id="how" className="scroll-mt-4 bg-background px-5 py-24 text-foreground sm:px-8 lg:py-36">
      <h2 className="text-4xl font-semibold tracking-tight sm:text-6xl">How a year goes</h2>
      {/* Each step starts further to the right. Two thirds is the most, so the last one keeps room for its text. */}
      <ol className="mt-14">{STEPS.map(({ title, text }, index) => <li key={title} style={{ "--indent": `${index * Math.min(22, 66 / (STEPS.length - 1 || 1))}%` }} className="border-t border-border py-7 lg:ml-(--indent)"><h3 className="text-2xl font-medium">{title}</h3><p className="mt-2 max-w-sm leading-7 text-secondary">{text}</p></li>)}</ol>
    </section>
  );
}
