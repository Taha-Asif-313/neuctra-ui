import { MapPin, Phone } from "lucide-react";

const HOURS = [["Monday", "Closed"], ["Tue to Thu", "17:00 to 22:00"], ["Fri and Sat", "17:00 to 23:30"], ["Sunday", "12:00 to 21:00"]];
const LINKS = [["Menu", "#menu"], ["Deals", "#deals"], ["Plan ahead", "#plan"], ["Services", "#services"], ["About", "#about"], ["FAQs", "#faqs"]];

export default function FooterHours() {
  return (
    <footer className="mx-auto max-w-7xl p-3 sm:p-6">
      <div className="grid gap-12 rounded-[2rem] bg-foreground p-7 text-background sm:p-12 md:grid-cols-2 lg:grid-cols-[1.3fr_1.2fr_0.8fr]">
        <div>
          <p className="text-3xl font-extrabold tracking-tight">Olive & Ember</p>
          <address className="mt-5 grid gap-3 not-italic leading-6">
            <span className="flex gap-3"><MapPin size={18} aria-hidden="true" className="mt-0.5 shrink-0" />12 Mill Lane, behind the old bakery</span>
            <a href="tel:+15550142" className="flex gap-3 underline-offset-4 hover:underline"><Phone size={18} aria-hidden="true" className="mt-0.5 shrink-0" />555 0142</a>
          </address>
        </div>
        <div>
          <h2 className="font-bold">Opening hours</h2>
          <dl className="mt-4 grid gap-2.5">{HOURS.map(([day, time]) => <div key={day} className="flex justify-between gap-6"><dt>{day}</dt><dd className="whitespace-nowrap tabular-nums">{time}</dd></div>)}</dl>
        </div>
        <nav aria-label="Footer" className="md:max-lg:col-span-2">
          <h2 className="font-bold">On this page</h2>
          <ul className="mt-3 grid grid-cols-2">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-1.5 underline-offset-4 hover:underline">{label}</a></li>)}</ul>
        </nav>
      </div>
    </footer>
  );
}
