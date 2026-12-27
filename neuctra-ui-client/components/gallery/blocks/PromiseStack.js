const PROMISES = [
  { title: "Ring your own phone", text: "Break a test page during the trial and time the call. You will know if it works before you pay." },
  { title: "Miss one, pay nothing", text: "If your site was down and we did not alert you, that month is free." },
  { title: "Every check is yours", text: "Download all raw results as a CSV file, whenever you want, on both plans." },
];
const LOOKS = ["bg-muted text-foreground", "bg-primary text-primary-foreground", "bg-foreground text-background"];

export default function PromiseStack() {
  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1.7fr]">
      <h2 className="text-balance text-4xl font-bold leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:sticky lg:top-28 lg:self-start">Do not take our word for it</h2>
      <ol className="grid gap-3">
        {PROMISES.map(({ title, text }, index) => (
          <li key={title} className={`rounded-3xl p-7 transition-transform duration-500 ease-out hover:-translate-x-2 motion-reduce:transform-none sm:p-10 ${LOOKS[index % LOOKS.length]}`}>
            <h3 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h3>
            <p className="mt-3 max-w-xl text-2xl font-medium leading-9">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
