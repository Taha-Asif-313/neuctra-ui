"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, animate, motion, useReducedMotion } from "framer-motion";
import { Button, Drawer, IconButton, Input, Textarea } from "@neuctra/ui";
import { Check, Menu as MenuIcon, Plus, X } from "lucide-react";

// Behaviour the service sites share. Layout, colours and drawings belong to each site.
export const EASE = [0.22, 1, 0.36, 1];
export const SPRING = { type: "spring", stiffness: 320, damping: 32 };
export const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";
export const press = "transition duration-200 active:scale-[0.97] motion-reduce:transform-none";
export const wrap = "mx-auto w-full max-w-7xl px-4 sm:px-6";
export const euro = (value) => value.toLocaleString("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

const CSS = `
html { scroll-padding-top: 6.5rem; }
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) { .site-photo > img { animation: site-photo linear both; animation-timeline: view(); } } }
@keyframes site-photo { from { transform: scale(1.18); } to { transform: scale(1); } }`;

/** Font and colours for the whole page, also for menus that open outside it.
 * Order: primary, text on primary (always white), background, foreground, secondary, muted, card, border,
 * and for dark a lighter brand colour for text on the page, because the primary is too deep to read there. */
export function Site({ font, light, dark, offset = "6.5rem", className = "", children }) {
  const vars = ([primary, on, background, foreground, secondary, muted, card, border]) => `--primary:${primary};--primary-foreground:${on};--background:${background};--foreground:${foreground};--secondary:${secondary};--muted-foreground:${secondary};--muted:${muted};--accent:${muted};--accent-foreground:${foreground};--card:${card};--card-foreground:${foreground};--border:${border};`;
  return (
    <MotionConfig reducedMotion="user">
      <style>{`html:root{${vars(light)}}html.dark:root{${vars(dark)}}html.dark .text-primary:not(.bg-primary-foreground){color:${dark[8]};}html body{font-family:${font.style.fontFamily};}${CSS}html{scroll-padding-top:${offset};}`}</style>
      <div id="top" className={`overflow-x-clip bg-background text-foreground selection:bg-primary selection:text-primary-foreground ${className}`}>{children}</div>
    </MotionConfig>
  );
}

const FROM = { up: { opacity: 0, y: 36 }, left: { opacity: 0, x: -48 }, right: { opacity: 0, x: 48 }, grow: { opacity: 0, scale: 0.92 }, open: { clipPath: "inset(12% 12% 12% 12% round 3rem)" } };
const TO = { up: { opacity: 1, y: 0 }, left: { opacity: 1, x: 0 }, right: { opacity: 1, x: 0 }, grow: { opacity: 1, scale: 1 }, open: { clipPath: "inset(0% 0% 0% 0% round 2rem)" } };

/** Comes in once when you scroll to it. */
export function Reveal({ as = "div", from = "up", order = 0, ...rest }) {
  const Tag = motion[as];
  return <Tag initial={FROM[from]} whileInView={TO[from]} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.7, delay: order * 0.08, ease: EASE }} {...rest} />;
}

/** A photo that settles while it passes. Give the box its size and corners with className. */
export function Photo({ name, alt = "", tall = false, eager = false, className = "" }) {
  return <span className={`site-photo block overflow-hidden bg-muted ${className}`}><img src={`/gallery/photos/${name}.webp`} alt={alt} width={tall ? 800 : 1280} height={tall ? 1200 : 853} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} className="size-full object-cover" /></span>;
}

/** One photo at a time. The next one wipes over the last as soon as it has loaded. */
export function Swap({ name, alt = "", eager = false, className = "" }) {
  const [first] = useState(name);
  return <span className={`relative block overflow-hidden bg-muted ${className}`}><AnimatePresence initial={false}><Sheet key={name} name={name} alt={alt} eager={eager} shown={name === first} /></AnimatePresence></span>;
}

function Sheet({ name, alt, eager, shown }) {
  const [ready, setReady] = useState(shown);
  return <motion.img ref={(img) => { if (img?.complete) setReady(true); }} onLoad={() => setReady(true)} src={`/gallery/photos/${name}.webp`} alt={alt} loading={eager || !shown ? "eager" : "lazy"} initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: ready ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)" }} exit={{ zIndex: -1, transition: { duration: 0.9 } }} transition={{ duration: 0.8, ease: EASE }} className="absolute inset-0 size-full object-cover" />;
}

/** A round link that looks like a button. tone: "main", "plain" or "dark". */
export function Go({ href = "#contact", tone = "main", className = "", children }) {
  return <a href={href} className={`inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-7 text-base font-semibold ${press} ${focus} ${{ main: "bg-primary text-primary-foreground", plain: "bg-card text-foreground", dark: "bg-foreground text-background" }[tone]} ${className}`}>{children}</a>;
}

/** Open state for a menu, and a click handler that closes it before the page scrolls. */
export function useMenu() {
  const [open, setOpen] = useState(false);
  const still = useReducedMotion();
  // Scroll after the drawer is gone: closing it gives focus, and the page, back to the button.
  const go = (event) => {
    const href = event.currentTarget.getAttribute("href");
    event.preventDefault();
    setOpen(false);
    setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: still ? "auto" : "smooth" }), 350);
  };
  return { open, setOpen, go };
}

const PANEL = { top: "rounded-b-[2rem]", bottom: "rounded-t-[2rem]", left: "", right: "" };

/** Phones: the links in a sheet. side: the edge it comes from. */
export function Menu({ links, action, side = "top", className = "" }) {
  const { open, setOpen, go } = useMenu();
  return (
    <>
      <IconButton variant="ghost" className={`rounded-full lg:hidden ${className}`} aria-label="Open menu" onClick={() => setOpen(true)} icon={<MenuIcon size={22} aria-hidden="true" />} />
      <Drawer isOpen={open} onClose={() => setOpen(false)} position={side} size={side === "top" || side === "bottom" ? "auto" : "min(88vw, 24rem)"} ariaLabel="Menu" panelClassName={`${PANEL[side]} bg-card text-foreground`}>
        <div className="p-5"><div className="flex justify-end"><IconButton variant="secondary" className="rounded-full" aria-label="Close menu" onClick={() => setOpen(false)} icon={<X size={20} aria-hidden="true" />} /></div>
          <nav aria-label="Menu" className="grid gap-1">{links.map(([label, href]) => <a key={href} href={href} onClick={go} className={`rounded-2xl px-4 py-3 text-2xl font-semibold tracking-tight transition-colors hover:bg-muted ${focus}`}>{label}</a>)}<a href="#contact" onClick={go} className={`mt-3 grid min-h-14 place-items-center rounded-full bg-primary text-lg font-semibold text-primary-foreground ${focus}`}>{action}</a></nav></div>
      </Drawer>
    </>
  );
}

/** Links for the header, with a pill that follows the pointer. */
export function NavLinks({ links, className = "" }) {
  const [over, setOver] = useState(null);
  return <nav aria-label="Main" onPointerLeave={() => setOver(null)} className={`hidden items-center lg:flex ${className}`}>{links.map(([label, href]) => <a key={href} href={href} onPointerEnter={() => setOver(href)} className={`relative isolate rounded-full px-4 py-2 text-sm font-semibold ${focus}`}>{over === href && <motion.span layoutId="nav" aria-hidden="true" transition={SPRING} className="absolute inset-0 -z-10 rounded-full bg-foreground/10" />}{label}</a>)}</nav>;
}

/** A number that runs to its new value. */
export function Num({ value, format = Math.round }) {
  const ref = useRef(null);
  const last = useRef(value);
  const write = useRef(format);
  const still = useReducedMotion();
  useEffect(() => {
    write.current = format;
  });
  useEffect(() => {
    const run = animate(last.current, value, { duration: still ? 0 : 0.6, ease: EASE, onUpdate: (now) => { last.current = now; if (ref.current) ref.current.textContent = write.current(now); } });
    return () => run.stop();
  }, [value, still]);
  // The text is written by hand above, so React only needs the first value.
  const [first] = useState(() => format(value));
  return <span ref={ref} className="tabular-nums">{first}</span>;
}

/** Questions that open one at a time. */
export function Faq({ items, className = "", item = "rounded-3xl bg-card", mark = "bg-primary text-primary-foreground" }) {
  const [open, setOpen] = useState(0);
  return (
    <ul className={`space-y-3 ${className}`}>
      {items.map(([question, answer], index) => {
        const on = open === index;
        return (
          <Reveal as="li" key={question} order={index % 5} className={item}>
            <h3><button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : index)} className={`flex w-full cursor-pointer items-center justify-between gap-5 rounded-3xl p-5 text-left text-lg font-semibold sm:px-7 ${focus}`}>{question}<motion.span aria-hidden="true" animate={{ rotate: on ? 135 : 0 }} transition={SPRING} className={`grid size-9 shrink-0 place-items-center rounded-full ${mark}`}><Plus size={18} /></motion.span></button></h3>
            <AnimatePresence initial={false}>{on && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden"><p className="max-w-2xl px-5 pb-6 leading-7 text-secondary sm:px-7">{answer}</p></motion.div>}</AnimatePresence>
          </Reveal>
        );
      })}
    </ul>
  );
}

/** Buttons where one is chosen. options: [value, label] or plain words. */
export function Picks({ label, value, onChange, options, className = "", chip = "min-h-11 rounded-full px-5 text-sm font-semibold", on = "bg-primary text-primary-foreground", off = "bg-card text-foreground" }) {
  return <div role="group" aria-label={label} className={`flex flex-wrap gap-2 ${className}`}>{options.map((option) => { const [key, text] = Array.isArray(option) ? option : [option, option]; return <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)} className={`cursor-pointer ${chip} ${press} ${focus} ${value === key ? on : off}`}>{text}</button>; })}</div>;
}

/** The contact form. Shows a thank-you when sent; connect `onSubmit` to your own mail or booking service. */
export function Ask({ button, done, text = "Anything we should know?", extra, className = "" }) {
  const [sent, setSent] = useState("");
  const field = "h-12 rounded-2xl!";
  return (
    <AnimatePresence mode="wait" initial={false}>
      {sent ? (
        <motion.div key="done" role="status" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: EASE }} className={`flex min-h-96 flex-col items-start justify-center ${className}`}>
          <motion.span aria-hidden="true" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ ...SPRING, delay: 0.15 }} className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={30} /></motion.span>
          <p className="mt-6 text-3xl font-semibold tracking-tight">Thank you, {sent}</p><p className="mt-2 max-w-md leading-7 text-secondary">{done}</p><Button variant="outline" className="mt-6 rounded-full" onClick={() => setSent("")}>Send another one</Button>
        </motion.div>
      ) : (
        <motion.form key="form" exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onSubmit={(event) => { event.preventDefault(); setSent(String(new FormData(event.currentTarget).get("name")).trim().split(" ")[0]); }} className={`grid gap-4 sm:grid-cols-2 ${className}`}>
          {extra}
          <Input label="Your name" name="name" autoComplete="name" required pattern=".*\S.*" inputClassName={field} /><Input label="Phone" name="phone" type="tel" autoComplete="tel" required inputClassName={field} />
          <div className="sm:col-span-2"><Input label="Email" name="email" type="email" autoComplete="email" required inputClassName={field} /></div>
          <div className="sm:col-span-2"><Textarea label={text} name="message" rows={3} className="rounded-2xl!" /></div>
          <Button type="submit" size="lg" className="h-13 rounded-full font-semibold sm:col-span-2">{button}</Button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
