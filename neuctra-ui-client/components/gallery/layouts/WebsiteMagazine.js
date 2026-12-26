const STORIES = [
  { photo: "/gallery/photos/lakecabin.webp", title: "The last boat keeper on the green lake", section: "People", span: "md:col-span-4 md:row-span-2", lead: true },
  { photo: "/gallery/photos/bread.webp", title: "A bakery that opens at 3 am", section: "Food", span: "md:col-span-2" },
  { photo: "/gallery/photos/parking.webp", title: "Why cities are digging up car parks", section: "Places", span: "md:col-span-2" },
  { photo: "/gallery/photos/chair.webp", title: "Twelve chairs, ranked by a dancer", section: "Objects", span: "md:col-span-2" },
  { photo: "/gallery/photos/train.webp", title: "The quiet return of the night train", section: "Travel", span: "md:col-span-4" },
];
const SECTIONS = ["People", "Food", "Places", "Objects", "Travel"];

export default function WebsiteMagazine() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="mx-auto max-w-6xl px-5">
        <p className="flex justify-between border-b border-border py-3 text-sm text-secondary"><span>Issue 14</span><span>Spring 2026</span></p>
        <h1 className="py-6 text-center font-serif text-[19vw] leading-none tracking-tighter text-foreground lg:text-[13rem]">Longway</h1>
        <nav aria-label="Sections" className="flex gap-6 overflow-x-auto border-y border-foreground py-3 text-sm sm:justify-center">{SECTIONS.map((name) => <a key={name} href={`#${name}`} className="shrink-0 text-foreground hover:text-primary">{name}</a>)}</nav>
      </header>
      <main className="mx-auto grid max-w-6xl gap-x-8 gap-y-10 px-5 py-10 md:grid-cols-6">
        {STORIES.map((story) => (
          <article key={story.title} className={`group relative flex flex-col ${story.span}`}>
            <img src={story.photo} alt="" width={1200} height={800} loading={story.lead ? "eager" : "lazy"} className={`w-full object-cover ${story.lead ? "aspect-[3/2] md:aspect-auto md:h-0 md:min-h-72 md:flex-1" : "h-44"}`} />
            <p className="mt-4 text-sm text-primary">{story.section}</p>
            <h2 className={`mt-1 font-serif leading-tight text-foreground ${story.lead ? "text-4xl sm:text-5xl" : "text-2xl"}`}><a href="#story" className="after:absolute after:inset-0 group-hover:underline">{story.title}</a></h2>
          </article>
        ))}
      </main>
    </div>
  );
}
