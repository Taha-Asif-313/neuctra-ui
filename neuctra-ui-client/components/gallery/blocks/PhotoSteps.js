const STEPS = [
  { title: "You order", text: "Choose dishes now, or plan a day and time up to a month ahead.", photo: "/gallery/photos/burger-lift.webp", alt: "Burger layers floating between two hands", drop: "" },
  { title: "We cook", text: "Nothing goes on the fire until your slot is close, so it leaves hot.", photo: "/gallery/photos/chef-plating.webp", alt: "A chef plating food under copper lamps", drop: "md:mt-12" },
  { title: "It travels well", text: "Our own riders, one order per bag, crisp food kept away from steam.", photo: "/gallery/photos/rider.webp", alt: "A courier cycling down a narrow street with a food box", drop: "md:mt-24" },
];

export default function PhotoSteps() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <h2 className="max-w-2xl text-balance text-3xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">From the hearth to your table</h2>
      <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className={step.drop}>
            <img src={step.photo} alt={step.alt} width={900} height={1100} loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover md:aspect-[4/5]" />
            <h3 className="mt-5 text-xl font-extrabold text-foreground">{index + 1}. {step.title}</h3>
            <p className="mt-2 max-w-sm leading-7 text-secondary">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
