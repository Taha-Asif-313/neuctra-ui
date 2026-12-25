"use client";

import Link from "next/link";
import { Download, MailCheck, MessageSquareText, Sparkles, Wand2 } from "lucide-react";
import Site from "@/components/studio/site/Site";
import SiteGallery from "@/components/studio/SiteGallery";
import { hasStudio } from "@/lib/limits";

// A finished example so free users can scroll a real Studio site before upgrading.
const DEMO = {
  version: 1,
  business: { name: "Harbour Bakery", tagline: "Sourdough baked before sunrise", phone: "+1 555 0100", email: "hello@harbour.test", address: "12 Quay Street", hours: "Tue–Sun, 7am–3pm" },
  style: { accent: "amber", heroLayout: "split", servicesLayout: "grid" },
  hero: { eyebrow: "Neighbourhood bakery", headline: "Bread worth getting up early for", subheadline: "Slow-fermented sourdough, pastries and coffee, baked every morning on Quay Street.", primaryCta: "Order for pickup", secondaryCta: "See the menu" },
  services: {
    heading: "What we bake",
    intro: "A short menu, made properly.",
    items: [
      { title: "Sourdough loaves", description: "48-hour ferment, crackly crust.", icon: "Leaf" },
      { title: "Coffee", description: "Espresso from a roaster down the road.", icon: "Utensils" },
      { title: "Celebration cakes", description: "Order three days ahead.", icon: "Sparkles" },
    ],
  },
  about: { heading: "Small batches, every day", body: "We bake what we can sell fresh and give the rest to the shelter next door.", points: ["Organic flour", "Nothing frozen"] },
  process: { heading: "Ordering for pickup", steps: [{ title: "Order", description: "Call or email by 6pm." }, { title: "We bake", description: "Fresh the next morning." }, { title: "Collect", description: "Ready from 7am." }] },
  faq: { heading: "Questions", items: [{ question: "Do you have gluten-free bread?", answer: "Not yet: our kitchen uses wheat flour all day." }] },
  contact: { heading: "Visit us", body: "Come by or order ahead.", ctaLabel: "" },
};

const STEPS = [
  { icon: MessageSquareText, title: "Describe the business", body: "A few sentences: what you offer, who for, how to reach you." },
  { icon: Wand2, title: "Studio writes and designs it", body: "A complete, fast, accessible site in about 20 seconds." },
  { icon: Sparkles, title: "Change anything by asking", body: "“Make it warmer.” “Add an FAQ about parking.” Colours and layouts are free." },
  { icon: Download, title: "Download the code", body: "A Vite + React project built on Neuctra UI. Host it anywhere." },
];

function BrowserFrame({ label, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <div className="flex items-center gap-2 border-b border-border bg-foreground/5 px-4 py-2.5" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-foreground/20" />
        <span className="size-2.5 rounded-full bg-foreground/20" />
        <span className="size-2.5 rounded-full bg-foreground/20" />
        <span className="ml-3 truncate rounded-md bg-background px-3 py-0.5 text-xs text-secondary">{label}</span>
      </div>
      {children}
    </div>
  );
}

export default function StudioTab({ account, credits, sites, reloadSites }) {
  const { user, plan } = account;

  if (!user.isVerified) {
    return (
      <div className="rounded-2xl border border-border p-10 text-center">
        <MailCheck size={28} aria-hidden="true" className="mx-auto text-primary" />
        <h2 className="mt-4 text-xl font-semibold tracking-tight">Verify your email to use Studio</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-secondary">Studio saves sites to your account, which needs a verified email.</p>
        <Link href="/dashboard" className="mt-6 inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Verify now</Link>
      </div>
    );
  }

  if (!hasStudio(plan)) {
    return (
      <div className="grid gap-10 xl:grid-cols-[1fr_1.3fr] xl:items-start">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-primary">Studio · Pro</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">A website for any business, from a few sentences</h2>
          <ol className="mt-8 space-y-5">
            {STEPS.map(({ icon: Icon, title, body }, index) => (
              <li key={title} className="flex gap-4">
                <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon size={18} aria-hidden="true" />
                  <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-background text-[10px] font-semibold ring-1 ring-border">{index + 1}</span>
                </span>
                <span>
                  <span className="block font-medium">{title}</span>
                  <span className="mt-0.5 block text-sm leading-6 text-secondary">{body}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link href="/dashboard/plan" className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            <Sparkles size={16} aria-hidden="true" /> Unlock Studio with Pro
          </Link>
        </div>
        <div>
          <p className="mb-3 text-xs text-secondary">A real Studio site. Scroll it.</p>
          <BrowserFrame label="harbour-bakery.example">
            <div className="max-h-[32rem] overflow-y-auto" tabIndex={0} aria-label="Example site made with Studio">
              {/* zoom lays the site out at desktop width, then shrinks it to fit the frame. */}
              <div style={{ zoom: 0.6 }}>
                <Site spec={DEMO} />
              </div>
            </div>
          </BrowserFrame>
        </div>
      </div>
    );
  }

  return <SiteGallery credits={credits} sites={sites} reloadSites={reloadSites} />;
}
