import { ArrowUpRight } from "lucide-react";

const POSTS = [
  { title: "What we learned from 40 kitchen tables", photo: "/gallery/photos/kitchen.webp", kind: "Field notes", date: "12 Dec", minutes: 6 },
  { title: "The case for fewer meetings in January", photo: "/gallery/photos/team.webp", kind: "Opinion", date: "4 Dec", minutes: 4 },
  { title: "Naming things: a short, honest guide", photo: "/gallery/photos/workshop.webp", kind: "Craft", date: "21 Nov", minutes: 9 },
];

export default function JournalList() {
  const [lead, ...rest] = POSTS;
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
      <h2 className="text-lg font-semibold text-foreground">From the journal</h2>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <a href="#lead" className="group relative flex min-h-96 flex-col justify-end isolate overflow-hidden rounded-2xl p-7 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:p-10">
          <img src={lead.photo} alt="" width={1200} height={800} loading="lazy" className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transform-none" />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <span className="relative text-sm">{lead.kind}, {lead.minutes} min</span>
          <span className="relative mt-3 max-w-md text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{lead.title}</span>
        </a>
        <ul className="flex flex-col justify-between divide-y divide-border border-y border-border">
          {rest.map((post) => (
            <li key={post.title} className="flex flex-1">
              <a href="#post" className="group grid flex-1 grid-cols-[1fr_7rem] items-center gap-6 py-7">
                <span className="flex flex-col gap-4">
                <span className="flex justify-between text-sm text-secondary">{post.kind}, {post.minutes} min <span>{post.date}</span></span>
                <span className="flex items-end justify-between gap-4 text-xl font-medium leading-snug tracking-tight text-foreground group-hover:text-primary">{post.title}<ArrowUpRight size={22} aria-hidden="true" className="shrink-0" /></span>
                </span>
                <img src={post.photo} alt="" width={1200} height={800} loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
