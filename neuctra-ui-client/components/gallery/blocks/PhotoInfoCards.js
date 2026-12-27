import { ArrowUpRight } from "lucide-react";

const CARDS = [
  { title: "New here?", text: "Bring your old X-rays if you have them. If not, we take new ones.", link: "See the first visit", href: "#first-visit", photo: "/gallery/photos/dental-chairs.webp", alt: "Two dental chairs in a bright room" },
  { title: "Tooth knocked out?", text: "Keep it in milk, do not scrub it, and call us on the way.", link: "Call 555 0123", href: "tel:+15550123", photo: "/gallery/photos/dental-mirror.webp", alt: "A dental mirror and a probe" },
  { title: "Bringing children?", text: "Free until they turn six. Brothers and sisters can come together.", link: "Practise at home", href: "#brush", photo: "/gallery/photos/boy-sink.webp", alt: "A boy brushes his teeth at the sink" },
];

export default function PhotoInfoCards() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-3 text-foreground sm:px-6 sm:py-8 flex min-h-[clamp(36rem,calc(100svh-4.25rem),56rem)] flex-col">
      <ul className="flex flex-1 snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] max-md:-mx-4 max-md:px-4 sm:max-md:-mx-6 sm:max-md:px-6 md:grid md:grid-cols-3">
        {CARDS.map(({ title, text, link, href, photo, alt }) => (
          <li key={title} className="group relative flex flex-col max-md:w-[84%] max-md:shrink-0 max-md:snap-center overflow-hidden rounded-3xl bg-muted">
            <div className="relative m-2 mb-0 min-h-40 flex-1 overflow-hidden rounded-2xl"><img src={photo} alt={alt} width={1000} height={667} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none" /></div>
            <div className="flex flex-col p-6 pt-5">
              <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 leading-7 text-secondary md:min-h-14">{text}</p>
              {/* The link covers the whole card. */}
              <a href={href} className="mt-4 flex items-center justify-between rounded-2xl font-semibold after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-primary"><span>{link}</span><span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-background transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"><ArrowUpRight size={18} /></span></a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
