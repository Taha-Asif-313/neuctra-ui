const FACTS = [
  { title: "Allergens", text: "Call us before you order. We will tell you exactly what is in a dish and what we can leave out." },
  { title: "Delivery area", text: "5 km around Mill Lane for $4, or free over $40. Pickup never has a fee." },
  { title: "Packaging", text: "Card and paper only. Put it in with your household paper once it is empty." },
  { title: "Changes", text: "Edit or cancel a planned order for free until two hours before its slot." },
];

export default function StoryOverlap() {
  return (
    <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid lg:grid-cols-12 lg:items-end">
        <img src="/gallery/photos/chef-fire.webp" alt="A chef in whites holding a pan as flames rise from the stove" width={1200} height={800} loading="lazy" className="aspect-[3/2] w-full rounded-[2rem] object-cover lg:col-span-9 lg:col-start-1 lg:row-start-1" />
        <div className="relative z-10 mx-3 -mt-10 rounded-[2rem] bg-primary p-7 text-primary-foreground sm:p-10 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:mx-0 lg:mb-10 lg:mt-0">
          <h2 className="text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">One hearth does all the work</h2>
          <p className="mt-4 leading-7">Everything hot on this menu passes over the same olive wood fire. It is slower than gas and it needs watching, so the menu stays short and somebody is always standing next to it.</p>
          <a href="#book" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-background px-5 text-sm font-bold text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground">Sit beside it</a>
        </div>
      </div>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FACTS.map((fact) => <div key={fact.title} className="rounded-3xl bg-muted p-6"><dt className="text-lg font-extrabold text-foreground">{fact.title}</dt><dd className="mt-2 text-sm leading-6 text-secondary">{fact.text}</dd></div>)}
      </dl>
    </section>
  );
}
