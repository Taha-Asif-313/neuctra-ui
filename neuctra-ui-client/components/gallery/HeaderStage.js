const PARTS = [
  ["river", "home-park", "Every header needs a page", "This page stands in for yours, so you can scroll and see how the header behaves."],
  ["mill", "workshop", "Scroll on", "Some headers shrink, some hide and some follow the part you are reading."],
  ["flood", "laptop-hands", "Then try a phone", "Use the phone button above the preview. Each header has its own phone menu."],
  ["today", "drawing-hands", "Open the code when you are ready", "Copy it, or paste its link to your AI assistant."],
];

/** A plain page under a header in the gallery, because a bar alone says little. */
export default function HeaderStage({ children, title, photo, inset = "" }) {
  return (
    <div className={inset}>
      {children}
      <main className="relative bg-background">
        <div className="relative flex h-[34rem] items-end overflow-hidden bg-black"><img src={`/gallery/photos/${photo}.webp`} alt="" width={1600} height={1000} fetchPriority="high" className="absolute inset-0 size-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/45" /><h1 className="relative mx-auto w-full max-w-7xl text-balance px-4 pb-20 text-4xl font-semibold tracking-tight text-white sm:px-6 sm:text-6xl">{title}</h1></div>
        {PARTS.map(([id, picture, heading, text]) => (
          <section key={id} id={id} className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center">
            <div><h2 className="text-3xl font-semibold tracking-tight">{heading}</h2><p className="mt-3 max-w-lg text-lg leading-8 text-secondary">{text}</p></div>
            <img src={`/gallery/photos/${picture}.webp`} alt="" width={900} height={600} loading="lazy" className="h-96 w-full rounded-xl object-cover" />
          </section>
        ))}
      </main>
    </div>
  );
}
