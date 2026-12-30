"use client";

import Link from "next/link";
import { MailCheck, Plug, LayoutTemplate, MousePointer2, Sparkles } from "lucide-react";
import Site from "@/components/studio/site/Site";
import { PageHeader, useDashboard } from "@/components/dashboard/DashboardShell";
import SiteGallery from "@/components/studio/SiteGallery";
import { hasStudio } from "@/lib/limits";
import { STUDIOS } from "@/lib/studio/builder";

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
  { icon: LayoutTemplate, title: "Start blank or from a template", body: "A website or a mobile app." },
  { icon: MousePointer2, title: "Drag in the sections", body: "Headers, heroes, prices, questions, footers and more." },
  { icon: Sparkles, title: "Make it yours", body: "Change the words, photos, colours, corners and font." },
  { icon: Plug, title: "Connect to AI", body: "Give the link to Claude and it turns your page into React code." },
];

function BrowserFrame({ label, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <div className="flex items-center gap-2 border-b border-border bg-muted px-4 py-2.5" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="ml-3 truncate rounded-md bg-background px-3 py-0.5 text-xs text-secondary">{label}</span>
      </div>
      {children}
    </div>
  );
}

/** The dashboard page of one Studio. */
export default function StudioTab({ studio, description }) {
  return (
    <>
      <PageHeader title={STUDIOS[studio].title} description={description} />
      <Projects studio={studio} />
    </>
  );
}

function Projects({ studio }) {
  const { account, credits, sites, reloadSites } = useDashboard();
  const { user, plan } = account;

  if (!user.isVerified) {
    return (
      <div className="rounded-2xl border border-border p-6 text-center sm:p-10">
        <MailCheck size={28} aria-hidden="true" className="mx-auto text-primary" />
        <h2 className="mt-4 text-sm font-semibold">Verify your email to use Studio</h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-secondary">Studio saves sites to your account, which needs a verified email.</p>
        <Link href="/dashboard" className="mt-6 inline-flex min-h-9 items-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90">Verify now</Link>
      </div>
    );
  }

  if (!hasStudio(plan)) {
    return (
      <div className="dash-enter grid gap-8 xl:grid-cols-[1fr_1.3fr] xl:items-start">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Design the page yourself, let your AI write the code</h2>
          <ol className="mt-6 space-y-4">
            {STEPS.map(({ icon: Icon, title, body }, index) => (
              <li key={title} className="flex gap-3">
                <span className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Icon size={16} aria-hidden="true" />
                  <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-background text-[10px] font-semibold text-foreground ring-1 ring-border">{index + 1}</span>
                </span>
                <span>
                  <span className="block text-sm font-medium">{title}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-secondary">{body}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link href="/dashboard/plan" className="mt-6 inline-flex min-h-9 items-center gap-2 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
            <Sparkles size={14} aria-hidden="true" /> Unlock Studio with Pro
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

  return <SiteGallery studio={studio} credits={credits} sites={sites} reloadSites={reloadSites} />;
}
