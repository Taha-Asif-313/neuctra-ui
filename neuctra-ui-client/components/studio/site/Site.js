import { Accordion, Card } from "@neuctra/ui";
import { ArrowRight, Check, Clock, Mail, MapPin, Phone } from "lucide-react";
import { ACCENTS, ICONS } from "./options";

// A service business website rendered from a Neuctra Studio site plan.
// Portable on purpose: plain React, @neuctra/ui and theme tokens, no framework APIs,
// so the same file runs in the Studio preview and in the downloaded project.

const contactHref = (business) => (business.phone ? `tel:${business.phone.replace(/[^\d+]/g, "")}` : business.email ? `mailto:${business.email}` : "#contact");
const wrap = "mx-auto w-full max-w-6xl px-5 @2xl:px-8";
const ctaClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90";
const ghostClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted";

function SectionHeading({ id, eyebrow, title, intro }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="text-sm font-semibold text-primary">{eyebrow}</p>}
      <h2 id={id} className="mt-2 text-3xl font-semibold tracking-tight text-foreground @2xl:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-base leading-7 text-secondary">{intro}</p>}
    </div>
  );
}

function Header({ spec }) {
  const { business, services, about, faq } = spec;
  const links = [
    services.items.length && { href: "#services", label: "Services" },
    about.body && { href: "#about", label: "About" },
    faq.items.length && { href: "#faq", label: "FAQ" },
    { href: "#contact", label: "Contact" },
  ].filter(Boolean);
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
      <div className={`${wrap} flex h-16 items-center gap-6`}>
        <a href="#top" className="flex min-h-11 items-center text-lg font-semibold tracking-tight text-foreground">{business.name}</a>
        <nav aria-label="Main" className="ml-auto hidden @3xl:block">
          <ul className="flex gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="flex min-h-11 items-center rounded-md px-3 text-sm text-secondary hover:text-foreground">{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a href={contactHref(business)} className={`${ctaClass} ml-auto @3xl:ml-0`}>{spec.hero.primaryCta}</a>
      </div>
    </header>
  );
}

function Hero({ spec }) {
  const { hero, business, style, about } = spec;
  const centered = style.heroLayout === "centered";
  const facts = [business.address && { Icon: MapPin, text: business.address }, business.hours && { Icon: Clock, text: business.hours }].filter(Boolean);
  const copy = (
    <div className={centered ? "mx-auto max-w-3xl text-center" : "max-w-xl"}>
      {hero.eyebrow && <p className="text-sm font-semibold text-primary">{hero.eyebrow}</p>}
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground @2xl:text-5xl @5xl:text-6xl">{hero.headline}</h1>
      {hero.subheadline && <p className="mt-6 text-lg leading-8 text-secondary">{hero.subheadline}</p>}
      <div className={`mt-8 flex flex-wrap gap-3 ${centered ? "justify-center" : ""}`}>
        <a href={contactHref(business)} className={ctaClass}>{hero.primaryCta} <ArrowRight size={16} aria-hidden="true" /></a>
        {hero.secondaryCta && <a href="#services" className={ghostClass}>{hero.secondaryCta}</a>}
      </div>
      {facts.length > 0 && (
        <ul className={`mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-secondary ${centered ? "justify-center" : ""}`}>
          {facts.map(({ Icon, text }) => (
            <li key={text} className="flex items-center gap-2"><Icon size={16} aria-hidden="true" className="text-primary" />{text}</li>
          ))}
        </ul>
      )}
    </div>
  );
  if (centered) return <section className={`${wrap} py-20 @2xl:py-28`}>{copy}</section>;
  return (
    <section className={`${wrap} grid items-center gap-12 py-16 @2xl:py-24 @5xl:grid-cols-[1.2fr_1fr]`}>
      {copy}
      {/* A quiet panel of the business's own points instead of a stock photo. */}
      <div aria-hidden={!about.points.length} className="rounded-3xl border border-border bg-muted p-8">
        <p className="text-sm font-semibold text-foreground">{business.tagline || business.name}</p>
        <ul className="mt-6 space-y-4">
          {(about.points.length ? about.points : spec.services.items.slice(0, 3).map((item) => item.title)).map((point) => (
            <li key={point} className="flex gap-3 text-sm leading-6 text-secondary">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check size={12} aria-hidden="true" /></span>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Services({ spec }) {
  const { services, style } = spec;
  if (!services.items.length) return null;
  const grid = style.servicesLayout === "grid";
  return (
    <section id="services" aria-labelledby="services-heading" className="border-t border-border py-20 @2xl:py-24">
      <div className={wrap}>
        <SectionHeading id="services-heading" title={services.heading} intro={services.intro} />
        <ul className={grid ? "mt-12 grid gap-5 @2xl:grid-cols-2 @5xl:grid-cols-3" : "mt-12 divide-y divide-border border-y border-border"}>
          {services.items.map((item) => {
            const Icon = ICONS[item.icon] ?? ICONS.Sparkles;
            const icon = <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={20} aria-hidden="true" /></span>;
            return grid ? (
              <li key={item.title}>
                <Card variant="outline" padding="lg" className="h-full">
                  {icon}
                  <h3 className="mt-5 text-lg font-semibold text-foreground">{item.title}</h3>
                  {item.description && <p className="mt-2 text-sm leading-6 text-secondary">{item.description}</p>}
                </Card>
              </li>
            ) : (
              <li key={item.title} className="flex gap-5 py-6">
                {icon}
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  {item.description && <p className="mt-1 max-w-2xl text-sm leading-6 text-secondary">{item.description}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function About({ spec }) {
  const { about } = spec;
  if (!about.body) return null;
  return (
    <section id="about" aria-labelledby="about-heading" className="bg-muted py-20 @2xl:py-24">
      <div className={`${wrap} grid gap-10 @5xl:grid-cols-2`}>
        <h2 id="about-heading" className="text-3xl font-semibold tracking-tight text-foreground @2xl:text-4xl">{about.heading || "About us"}</h2>
        <div>
          <p className="text-base leading-8 text-secondary">{about.body}</p>
          {about.points.length > 0 && (
            <ul className="mt-6 grid gap-3 @2xl:grid-cols-2">
              {about.points.map((point) => (
                <li key={point} className="flex gap-2 text-sm text-foreground"><Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />{point}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function Process({ spec }) {
  const { process } = spec;
  if (process.steps.length < 2) return null;
  return (
    <section aria-labelledby="process-heading" className="py-20 @2xl:py-24">
      <div className={wrap}>
        <SectionHeading id="process-heading" title={process.heading || "How it works"} />
        <ol className="mt-12 grid gap-8 @3xl:grid-cols-2 @5xl:grid-cols-4">
          {process.steps.map((step, index) => (
            <li key={step.title} className="border-t-2 border-primary pt-5">
              <p className="font-mono text-sm text-primary">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-lg font-semibold text-foreground">{step.title}</h3>
              {step.description && <p className="mt-2 text-sm leading-6 text-secondary">{step.description}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Faq({ spec }) {
  const { faq } = spec;
  if (!faq.items.length) return null;
  return (
    <section id="faq" aria-labelledby="faq-heading" className="border-t border-border py-20 @2xl:py-24">
      <div className={`${wrap} grid gap-10 @5xl:grid-cols-[1fr_2fr]`}>
        <SectionHeading id="faq-heading" title={faq.heading} />
        <Accordion items={faq.items.map((item) => ({ title: item.question, content: item.answer }))} />
      </div>
    </section>
  );
}

function Contact({ spec }) {
  const { contact, business } = spec;
  const channels = [
    business.phone && { Icon: Phone, label: business.phone, href: contactHref({ phone: business.phone }) },
    business.email && { Icon: Mail, label: business.email, href: `mailto:${business.email}` },
    business.address && { Icon: MapPin, label: business.address },
    business.hours && { Icon: Clock, label: business.hours },
  ].filter(Boolean);
  return (
    <section id="contact" aria-labelledby="contact-heading" className="py-20 @2xl:py-24">
      <div className={wrap}>
        <div className="rounded-3xl bg-primary px-6 py-14 text-primary-foreground @2xl:px-12">
          <h2 id="contact-heading" className="max-w-2xl text-3xl font-semibold tracking-tight @2xl:text-4xl">{contact.heading}</h2>
          {contact.body && <p className="mt-4 max-w-2xl text-base leading-7 opacity-90">{contact.body}</p>}
          {channels.length > 0 && (
            <ul className="mt-8 grid gap-4 @2xl:grid-cols-2">
              {channels.map(({ Icon, label, href }) => (
                <li key={label} className="flex items-center gap-3">
                  <Icon size={18} aria-hidden="true" />
                  {href ? <a href={href} className="font-medium underline-offset-4 hover:underline">{label}</a> : <span>{label}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Site({ spec, className = "" }) {
  const accent = ACCENTS[spec.style.accent] ?? ACCENTS.green;
  return (
    // @container: breakpoints follow the site's own width, so the Studio phone/tablet preview is real.
    // .light keeps the site in its light theme even inside a dark page (the Studio preview).
    // @theme resolves --color-* at :root, so the accent must override them here too.
    <div id="top" className={`light @container bg-background text-foreground ${className}`} style={{ "--primary": accent, "--primary-foreground": "#ffffff", "--ring": accent, "--color-primary": accent, "--color-primary-foreground": "#ffffff", "--color-ring": accent }}>
      <Header spec={spec} />
      <main>
        <Hero spec={spec} />
        <Services spec={spec} />
        <About spec={spec} />
        <Process spec={spec} />
        <Faq spec={spec} />
        <Contact spec={spec} />
      </main>
      <footer className="border-t border-border py-8">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-4 text-sm text-secondary`}>
          <p>© {new Date().getFullYear()} {spec.business.name}</p>
          <a href="#top" className="flex min-h-11 items-center hover:text-foreground">Back to top</a>
        </div>
      </footer>
    </div>
  );
}
