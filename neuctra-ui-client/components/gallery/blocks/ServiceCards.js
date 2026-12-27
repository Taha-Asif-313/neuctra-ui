import { ArrowRight } from "lucide-react";

const SERVICES = [
  { title: "Delivery", text: "Within 5 km, every open evening. Free over $40.", action: "Order delivery", href: "#menu", photo: "/gallery/photos/pizza-party.webp", alt: "Pizza with olives and dips on an orange table" },
  { title: "Pickup", text: "Ready at the side door in 20 minutes. No fee.", action: "Order pickup", href: "#menu", photo: "/gallery/photos/counter.webp", alt: "A customer paying by phone at the counter" },
  { title: "Dine in", text: "Thirty seats around the hearth, open late at weekends.", action: "Book a table", href: "#book", photo: "/gallery/photos/room.webp", alt: "Dining room at dusk with low lamps" },
  { title: "Catering", text: "Office lunches and garden parties, from 10 to 80 people.", action: "Plan a big order", href: "#plan", photo: "/gallery/photos/buffet.webp", alt: "Warm dishes set out for a large party" },
];

export default function ServiceCards() {
  return (
    <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <h2 className="text-balance text-3xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">Four ways to eat with us</h2>
      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {SERVICES.map((service) => (
          <li key={service.title} className="group grid grid-cols-[2fr_3fr] overflow-hidden rounded-3xl bg-muted">
            <div className="overflow-hidden"><img src={service.photo} alt={service.alt} width={900} height={600} loading="lazy" className="h-full min-h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" /></div>
            <div className="flex flex-col p-5 sm:p-7">
              <h3 className="text-xl font-extrabold text-foreground sm:text-2xl">{service.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-secondary sm:text-base">{service.text}</p>
              <a href={service.href} className="mt-5 inline-flex min-h-11 items-center gap-2 self-start rounded-full text-sm font-bold text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{service.action} <ArrowRight size={16} aria-hidden="true" className="text-primary transition-transform group-hover:translate-x-1 motion-reduce:transform-none" /></a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
