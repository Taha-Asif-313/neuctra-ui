import { Accordion } from "@neuctra/ui";
import { Download } from "lucide-react";

const LINKS = [["Savings", "#savings"], ["Mortgages", "#mortgages"], ["Rates", "#rates"], ["Branches", "#branches"], ["Lost card", "#lost"], ["Complaints", "#complaints"]];
// Replace every number and statement with your own registered details.
const NOTES = [
  { title: "Who regulates us", content: "Name your regulator here, with your reference number and a link to the public register where people can check it." },
  { title: "How your money is protected", content: "Say which protection scheme covers deposits, up to what amount for each person, and what is not covered." },
  { title: "Rates and risks", content: "Explain how the shown rates are worked out, when they change, and what someone could lose by borrowing." },
  { title: "Privacy and cookies", content: "Say what you keep, for how long, and how a person can ask for it or have it removed." },
];
const PAPERS = [["Price list", "#prices-pdf"], ["Annual report", "#report-pdf"], ["Terms", "#terms-pdf"]];

/** For regulated businesses: the small print in readable size, sorted into four plain questions. */
export default function LegalFooter() {
  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4 pb-8"><p className="text-3xl font-semibold tracking-tight">Commonside Bank</p><nav aria-label="Footer"><ul className="flex flex-wrap gap-x-6 font-medium">{LINKS.map(([label, href]) => <li key={href}><a href={href} className="inline-block py-2.5 decoration-primary decoration-2 underline-offset-6 hover:underline focus-visible:outline-2 focus-visible:outline-primary">{label}</a></li>)}</ul></nav></div>
        <div className="grid gap-10 border-t border-foreground pt-8 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <Accordion items={NOTES} defaultOpen={[0]} radius="0" borderColor="transparent" itemClassName="border-0 border-b border-border" titleClassName="text-lg font-semibold" contentClassName="text-base leading-7" />
          <div>
            <h2 className="text-lg font-semibold">Papers</h2>
            <ul className="mt-3 grid gap-2">{PAPERS.map(([label, href]) => <li key={href}><a href={href} className="group flex h-14 items-center justify-between rounded-lg bg-muted px-4 font-medium transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{label}<span className="flex items-center gap-2 text-sm font-normal">PDF<Download size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transform-none" /></span></a></li>)}</ul>
            <a href="tel:+15550199" className="mt-6 block border-l-4 border-primary py-1 pl-4 text-lg leading-7 focus-visible:outline-2 focus-visible:outline-primary"><span className="font-semibold">Lost your card? 555 0199</span><br />Answered day and night</a>
          </div>
        </div>
        <p className="mt-10 leading-7 text-secondary">Commonside Bank, 1 Commonside, Harwick. Company number: add yours. Tax number: add yours.</p>
      </div>
    </footer>
  );
}
