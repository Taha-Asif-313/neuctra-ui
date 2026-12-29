import Link from "next/link";
import { Check } from "lucide-react";
import { PLANS } from "@/lib/plans";


export default function PricingPage() {
  return (
    <main className="min-h-screen bg-background pb-20 pt-28 text-foreground">
      <div className="mx-auto max-w-6xl px-4 md:px-8 xl:px-0">
        <header className="max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wider text-primary">Pricing</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Free to build with. Pro when your AI needs more.</h1>
          <p className="mt-6 text-base leading-7 text-secondary sm:text-lg">
            The component library and CLI stay free and open source, and a free key connects the MCP. Pro adds premium sections your assistant can drop in, already connected to working login and billing.
          </p>
        </header>

        <ul className="mt-14 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <li key={plan.name} className={`flex flex-col rounded-2xl border p-8 ${plan.featured ? "border-primary" : "border-border"}`}>
              <h2 className="text-lg font-semibold">{plan.name}</h2>
              <p className="mt-4">
                <span className="text-4xl font-bold tracking-tight">{plan.price}</span>
                <span className="ml-2 text-sm text-secondary">{plan.period}</span>
              </p>
              <p className="mt-4 text-sm leading-6 text-secondary">{plan.summary}</p>
              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm">
                    <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.cta.href}
                className={`mt-8 inline-flex min-h-11 items-center justify-center rounded-md px-4 text-sm font-semibold ${plan.featured ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border hover:bg-foreground/5"}`}
              >
                {plan.cta.label}
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-sm text-secondary">
          Online payment is coming soon. Until then, email us to upgrade and we switch your account by hand.
        </p>
      </div>
    </main>
  );
}
