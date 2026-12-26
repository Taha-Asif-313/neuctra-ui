import Link from "next/link";
import SectionHeading from "@/components/landing/SectionHeading";
import LazyImage from "@/components/home/LazyImage";

const PARTS = [
  ["Sign-in", "A sign-in page and an account menu, connected to Neuctra Authix."],
  ["Your app", "Ask your AI for a section. It arrives in your theme, with the setup steps."],
  ["Invoices", "An invoices table that reads real records from Neuctra Finance."],
];

export default function ConnectedSections() {
  return (
    <section aria-labelledby="home-connected-heading" className="mx-auto max-w-6xl px-4 md:px-8 xl:px-0 py-20 sm:py-28">
      <SectionHeading
        id="home-connected-heading"
        eyebrow="Ready to connect"
        title="Sign-in and invoices, already wired"
        text="Some sections do more than look finished. They come connected to a real backend."
      />
      <LazyImage
        src="/assets/connected-sections.webp"
        alt="A sign-in card and a billing card, both plugged into an app dashboard with orange cables."
        width={1280}
        height={480}
        className="mt-12 w-full"
      />
      <dl className="mt-8 grid gap-6 sm:grid-cols-3">
        {PARTS.map(([term, text]) => (
          <div key={term} className="border-t-2 border-border pt-4">
            <dt className="font-semibold text-foreground">{term}</dt>
            <dd className="mt-1 text-sm leading-6 text-secondary">{text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-center text-sm text-secondary">
        The account menu is free. The sign-in page and invoices table come with{" "}
        <Link href="/pricing" className="text-primary underline underline-offset-4">Pro and Team</Link>.
      </p>
    </section>
  );
}
