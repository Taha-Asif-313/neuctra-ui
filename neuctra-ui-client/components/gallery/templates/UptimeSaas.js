"use client";

import { useRef, useState } from "react";
import { Onest } from "next/font/google";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Accordion, Button, Drawer, IconButton, ToggleGroup } from "@neuctra/ui";
import { ArrowRight, Check, Menu, X } from "lucide-react";
import { MotionPreferenceProvider, useMotionStill } from "@/components/patterns/MotionPreference";
import UptimeHero from "./uptimeHero";
import { BreakLab, Checks, Cost, FirstSeconds, Rise, Rota, Routes, heading, wrap } from "./uptimeDiagrams";
import { FAQ, NAV, PLANS, PROMISES, SERVICES } from "./uptimeContent";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap", preload: false });

// Night blue, one brand blue, and red only when something is broken. All solid.
const THEME =
  `${onest.variable} font-[family-name:var(--font-onest)] [&_*]:font-[family-name:inherit] ` +
  "[--night:#0b1433] [--brand:#2f4bff] [--signal:#9db0ff] [--alarm:#ff7a6b] [--tint:#dfe5ff] [--primary:#2f4bff] [--color-primary:#2f4bff] [--color-primary-foreground:#fff] [--primary-foreground:#fff] [--color-background:#fff] [--background:#fff] [--color-card:#f1f3fb] [--card:#f1f3fb] [--color-border:#dbe0f2] [--border:#dbe0f2] " +
  "dark:[--night:#121d49] dark:[--tint:#1c2a63] dark:[--primary:#8fa4ff] dark:[--color-primary:#8fa4ff] dark:[--color-primary-foreground:#070b1a] dark:[--primary-foreground:#070b1a] dark:[--color-background:#070b1a] dark:[--background:#070b1a] dark:[--color-card:#10172f] dark:[--card:#10172f] dark:[--color-border:#263055] dark:[--border:#263055]";

const spring = { type: "spring", stiffness: 190, damping: 24 };
const section = `${wrap} scroll-mt-28 pt-24 sm:pt-36`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

function Header() {
  const [open, setOpen] = useState(false);
  const still = useMotionStill();
  return (
    <header className="sticky top-0 z-30 bg-background p-3 sm:px-4">
      <div className="mx-auto flex h-14 max-w-[88rem] items-center justify-between gap-4 rounded-full bg-card pl-6 pr-2">
        <a href="#top" className={`flex items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight ${focus}`}><span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-primary"><span className="size-2 rounded-full bg-primary-foreground" /></span>Pingdeck</a>
        <nav aria-label="Main" className="hidden items-center text-sm font-semibold lg:flex">{NAV.map(([label, href]) => <a key={href} href={href} className={`rounded-full px-4 py-2 transition-colors hover:bg-background ${focus}`}>{label}</a>)}</nav>
        <div className="flex items-center gap-1 max-[359px]:-mr-1.5 max-[359px]:gap-0"><IconButton size="md" variant="ghost" className="rounded-full lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)} icon={<Menu size={20} aria-hidden="true" />} /><Button size="md" className="rounded-full font-semibold">Start free</Button></div>
      </div>
      <Drawer isOpen={open} onClose={() => setOpen(false)} ariaLabel="Site menu" panelClassName={`${THEME} bg-background text-foreground`}>
        <nav aria-label="Phone" className="flex flex-col gap-1 p-5 text-xl font-bold">
          <IconButton size="md" variant="ghost" className="self-end rounded-full" aria-label="Close menu" onClick={() => setOpen(false)} icon={<X size={20} aria-hidden="true" />} />
          {NAV.map(([label, href]) => (
            // Close first: the open drawer locks scrolling.
            <a key={href} href={href} onClick={(event) => { event.preventDefault(); setOpen(false); setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: still ? "auto" : "smooth" }), 300); }} className={`rounded-2xl px-4 py-3 hover:bg-card ${focus}`}>{label}</a>
          ))}
        </nav>
      </Drawer>
    </header>
  );
}

// ---------- What it is, in one sentence ----------

const INTRO = ["Pingdeck", "is", "a", "night", "watch", "for", "websites.", "It", "looks", "at", "yours", "shop-till", "every", "ten", "seconds,", "from", "five", "places,", "and", "lets", "you", "sleep", "sleeping-cat", "until", "something", "is", "really", "wrong."];
const PICTURES = { "shop-till": "object-[60%_40%]", "sleeping-cat": "object-center" };

function IntroWord({ progress, index, children }) {
  const start = index / INTRO.length;
  const opacity = useTransform(progress, [start, Math.min(1, start + 0.08)], [0.48, 1]);
  const clipPath = useTransform(progress, [start, Math.min(1, start + 0.12)], ["inset(0% 32% 0% 32% round 99px)", "inset(0% 0% 0% 0% round 99px)"]);
  if (PICTURES[children]) return <motion.img src={`/gallery/photos/${children}.webp`} alt="" width={300} height={150} loading="lazy" style={{ clipPath }} className={`ml-[0.04em] mr-[0.26em] inline-block h-[0.82em] w-[2.1em] object-cover align-[-0.08em] ${PICTURES[children]}`} />;
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

function Intro() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  return (
    <section className={section}>
      <p ref={ref} className="max-w-6xl text-[2.4rem] font-bold leading-[1.14] tracking-[-0.03em] sm:text-6xl lg:text-7xl">{INTRO.map((word, index) => <IntroWord key={index} progress={scrollYProgress} index={index}>{word}</IntroWord>)}</p>
    </section>
  );
}

// ---------- The page customers see ----------

const PARTS = ["Website", "Checkout", "Emails"];

function StatusPage() {
  const [trouble, setTrouble] = useState("no");
  const bad = trouble === "yes";
  return (
    <section id="status" className={section}>
      <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_1.3fr]">
        <div className="relative min-h-[26rem] overflow-hidden rounded-[2rem]">
          <img src="/gallery/photos/shop-till.webp" alt="A shop owner smiling at the till while a customer pays by card" width={1000} height={667} loading="lazy" className="absolute inset-0 size-full object-cover object-[60%_center]" />
        </div>
        <div className="rounded-[2rem] bg-primary p-5 text-primary-foreground sm:p-10">
          <h2 className={heading}>Say it before they ask</h2>
          <p className="mt-4 max-w-lg leading-7">A status page on your own domain. It updates itself when a check fails, in words your customers understand.</p>
          <ToggleGroup aria-label="Show the page when" value={trouble} onChange={(value) => value && setTrouble(value)} options={[{ value: "no", label: "A normal day" }, { value: "yes", label: "A bad night" }]} className="mt-7 w-fit rounded-full border-0 bg-black/15 p-1" itemClassName="rounded-full border-0 px-5 font-semibold text-primary-foreground! hover:bg-black/10 aria-pressed:bg-background! aria-pressed:text-foreground!" />
          <div className="mt-4 rounded-3xl bg-background p-5 text-foreground sm:p-7">
            <div aria-live="polite" className={`overflow-hidden rounded-2xl p-4 transition-colors duration-500 ${bad ? "bg-(--alarm) text-[#2a0503]" : "bg-(--tint)"}`}>
              <AnimatePresence mode="wait" initial={false}><motion.p key={trouble} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.2 }} className="font-bold">{bad ? "Paying does not work right now. We are fixing it." : "Everything works"}</motion.p></AnimatePresence>
            </div>
            <ul className="mt-6 space-y-6">
              {PARTS.map((part, row) => {
                const broken = bad && row === 1;
                return (
                  <li key={part}>
                    <p className="flex justify-between text-sm font-bold"><span>{part}</span><span>{broken ? "Not working" : "Working"}</span></p>
                    <span aria-hidden="true" className="mt-2.5 flex h-9 gap-[3px]">{Array.from({ length: 45 }, (_, day) => <motion.span key={day} initial={{ scaleY: 0.2 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ ...spring, delay: day * 0.012 }} className={`flex-1 rounded-full transition-colors duration-500 ${day < 20 ? "max-sm:hidden" : ""} ${broken && day === 44 ? "bg-(--alarm)" : "bg-primary"}`} />)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-sm text-secondary">Sample data for the last 45 days</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- Services ----------

function Services() {
  const [open, setOpen] = useState(0);
  return (
    <section id="services" className={section}>
      <h2 className={`${heading} max-w-3xl`}>There are people behind it</h2>
      <ul className="mt-10 flex flex-col gap-4 lg:h-[32rem] lg:flex-row">
        {SERVICES.map((service, index) => (
          <li key={service.title} className={`relative min-h-80 overflow-hidden rounded-[2rem] transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none lg:min-h-0 lg:basis-0 ${open === index ? "lg:grow-[3.2]" : "lg:grow"}`}>
            <img src={service.photo} alt={service.alt} width={1000} height={667} loading="lazy" className="absolute inset-0 size-full object-cover" />
            <button type="button" aria-expanded={open === index} onClick={() => setOpen(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(index)} onFocus={() => setOpen(index)} className="absolute inset-0 hidden cursor-pointer rounded-[2rem] focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary lg:block"><span className="sr-only">{service.title}</span></button>
            <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-3xl bg-background p-5">
              <h3 className="text-xl font-bold leading-tight tracking-tight">{service.title}</h3>
              <div className={`grid transition-[grid-template-rows] duration-500 motion-reduce:transition-none ${open === index ? "lg:grid-rows-[1fr]" : "lg:grid-rows-[0fr]"}`}><p className="min-h-0 overflow-hidden leading-7 text-secondary lg:min-w-[19rem]"><span className="block max-w-md pt-2">{service.text}</span></p></div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Promises() {
  return (
    <section className={section}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.7fr]">
        <h2 className={`${heading} lg:sticky lg:top-28 lg:self-start`}>Do not take our word for it</h2>
        <ol className="grid gap-4">
          {PROMISES.map((promise, index) => <li key={promise.title}><Rise className={`rounded-[2rem] p-7 sm:p-10 ${["bg-(--tint)", "bg-primary text-primary-foreground", "bg-(--night) text-white"][index]}`}><h3 className="text-3xl font-bold tracking-tight sm:text-4xl">{promise.title}</h3><p className="mt-3 max-w-xl text-lg leading-8">{promise.text}</p></Rise></li>)}
        </ol>
      </div>
    </section>
  );
}

function Pricing() {
  const [billing, setBilling] = useState("month");
  return (
    <section id="pricing" className={section}>
      <div className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${heading} max-w-2xl`}>Two plans. Both keep watch.</h2><ToggleGroup aria-label="Billing" value={billing} onChange={(value) => value && setBilling(value)} options={[{ value: "month", label: "Monthly" }, { value: "year", label: "Yearly" }]} className="rounded-full border-0 bg-card p-1" itemClassName="rounded-full border-0 px-5 font-semibold aria-pressed:bg-primary! aria-pressed:text-primary-foreground!" /></div>
      <div className="mt-10 grid gap-4 md:grid-cols-[1fr_1.5fr]">
        {PLANS.map((plan) => {
          const paid = plan.id === "team";
          return (
            <Rise key={plan.id} delay={paid ? 0.08 : 0} className={`flex flex-col gap-8 rounded-[2rem] p-7 sm:p-10 ${paid ? "bg-(--night) text-white" : "bg-card"}`}>
              <div><h3 className="text-2xl font-bold tracking-tight">{plan.name}</h3><p className="mt-2 max-w-sm leading-7">{plan.text}</p></div>
              <p className="flex items-end gap-3 overflow-hidden"><AnimatePresence mode="popLayout" initial={false}><motion.span key={plan[billing]} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={spring} className="block text-7xl font-bold leading-none tracking-[-0.04em] tabular-nums sm:text-8xl">${plan[billing]}</motion.span></AnimatePresence><span className="pb-2 font-medium leading-5">{paid ? <>a month<br />{billing === "year" ? "paid yearly" : "paid monthly"}</> : "for good"}</span></p>
              <ul className={`grid flex-1 content-start gap-3 ${paid ? "sm:grid-cols-2" : ""}`}>{plan.items.map((item) => <li key={item} className="flex gap-3 font-medium"><Check size={20} aria-hidden="true" className={`mt-0.5 shrink-0 ${paid ? "text-(--signal)" : "text-primary"}`} />{item}</li>)}</ul>
              <Button size="lg" fullWidth className={`rounded-full font-semibold ${paid ? "bg-white text-[#0b1433] hover:bg-white/90" : ""}`}>{plan.action}</Button>
            </Rise>
          );
        })}
      </div>
    </section>
  );
}

function Closing() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.25, 1]);
  return (
    <section ref={ref} className="px-3 pt-24 sm:px-4 sm:pt-36">
      <div className="relative mx-auto flex max-w-[88rem] flex-col overflow-hidden rounded-[2rem] bg-(--night) lg:min-h-[44rem] lg:items-end lg:justify-end sm:rounded-[2.75rem]">
        <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto"><motion.img src="/gallery/photos/sleeping-cat.webp" alt="A cat asleep under a white duvet" width={1200} height={810} loading="lazy" style={{ scale }} className="absolute inset-0 size-full object-cover" /></div>
        <div className="relative w-full rounded-[1.75rem] bg-(--night) p-7 text-white sm:p-12 lg:m-6 lg:max-w-md">
          <h2 className="text-balance text-5xl font-bold leading-[0.98] tracking-[-0.035em] sm:text-6xl">Good night. We have got this.</h2>
          <a href="#top" className="mt-8 inline-flex min-h-13 items-center gap-2 rounded-full bg-white px-7 font-bold text-[#0b1433] transition-colors hover:bg-(--signal) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white">Watch my site <ArrowRight size={18} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}

export default function UptimeSaas() {
  return (
    <div className={`${THEME} bg-background text-foreground`}>
      <MotionPreferenceProvider>
        <Header />
        <main id="top">
          <UptimeHero />
          <Intro />
          <BreakLab />
          <Checks />
          <FirstSeconds />
          <Routes />
          <Rota />
          <StatusPage />
          <Cost />
          <Services />
          <Promises />
          <Pricing />
          <section id="faq" className={`${section} grid gap-10 lg:grid-cols-[1fr_1.7fr]`}>
            <h2 className={heading}>Before you ask</h2>
            <Accordion items={FAQ} defaultOpen={[0]} className="space-y-3" itemClassName="rounded-3xl! bg-card!" headerClassName="min-h-16 px-6" titleClassName="text-lg font-bold" contentClassName="border-0 bg-card px-6 pb-6 pt-0 text-base leading-7 text-secondary" />
          </section>
          <Closing />
        </main>
        <footer className={`${wrap} grid gap-8 py-14 sm:grid-cols-[1fr_auto] sm:items-end`}>
          <div><p className="text-3xl font-bold tracking-tight">Pingdeck</p><p className="mt-2 text-secondary">Awake since the first deploy.</p></div>
          <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-6 gap-y-1 font-semibold">{NAV.map(([label, href]) => <li key={href}><a href={href} className={`inline-block rounded-lg py-2 hover:text-primary ${focus}`}>{label}</a></li>)}</ul></nav>
        </footer>
      </MotionPreferenceProvider>
    </div>
  );
}
