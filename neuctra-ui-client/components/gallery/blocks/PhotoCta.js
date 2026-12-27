export default function PhotoCta() {
  return (
    <section className="mx-auto max-w-7xl p-3 sm:p-6">
      <div className="grid items-center gap-3 rounded-[2rem] bg-primary p-3 text-primary-foreground md:grid-cols-[1.2fr_1fr]">
        <div className="p-5 sm:p-10">
          <h2 className="text-balance text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">The fire is lit. Dinner is the easy part.</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#menu" className="inline-flex min-h-12 items-center rounded-full bg-background px-6 font-bold text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground">Order for tonight</a>
            <a href="#plan" className="inline-flex min-h-12 items-center rounded-full bg-foreground px-6 font-bold text-background focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground">Plan another day</a>
          </div>
        </div>
        <img src="/gallery/photos/fried-chicken.webp" alt="Crisp fried chicken on a wooden board" width={800} height={533} loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover md:h-full" />
      </div>
    </section>
  );
}
