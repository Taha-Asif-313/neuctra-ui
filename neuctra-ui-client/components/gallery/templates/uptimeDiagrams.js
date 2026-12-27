"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { Button, Slider, Switch } from "@neuctra/ui";
import { Check, MessageCircle, Mail, MessageSquareText, Newspaper, PanelsTopLeft, PhoneCall } from "lucide-react";
import { useMotionStill } from "@/components/patterns/MotionPreference";
import World from "./uptimeWorld";
import { CHANNELS, MOMENTS, NIGHTS, PEOPLE, PROBLEMS, REGIONS } from "./uptimeContent";

const spring = { type: "spring", stiffness: 190, damping: 24 };
const once = { once: true, amount: 0.4 };
export const heading = "text-balance text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl";
export const wrap = "mx-auto max-w-7xl px-4 sm:px-6";
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Lifts into place once. Text is never hidden, so it reads without JavaScript too. */
export function Rise({ delay = 0, className, children }) {
  return <motion.div initial={{ y: 48 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "0px 0px -60px" }} transition={{ ...spring, delay }} className={className}>{children}</motion.div>;
}

// ---------- Break it yourself ----------

export function BreakLab() {
  const [failed, setFailed] = useState([]);
  const toggle = (id) => setFailed(failed.includes(id) ? failed.filter((item) => item !== id) : [...failed, id]);
  const down = failed.length > 1;
  const verdict = down
    ? ["Down. Calling Eli now.", `${failed.length} regions agree, so this is real.`]
    : failed.length
      ? ["Still up. Nobody is woken.", `Only ${REGIONS.find(({ id }) => id === failed[0]).name} has trouble. We ask the others first.`]
      : ["Up in all five regions", "Press a region to cut it off, and see when we call."];
  return (
    <section id="try" className={`${wrap} scroll-mt-28 pt-24 sm:pt-36`}>
      <div className="flex flex-wrap items-end justify-between gap-6"><h2 className={`${heading} max-w-3xl`}>Go on, break it</h2><p className="max-w-sm leading-7 text-secondary">One region with a bad connection is not an outage. See how many it takes before the phone rings.</p></div>
      <Rise className="mt-10 overflow-hidden rounded-[2rem] bg-(--night) p-4 text-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-5 p-2">
          <div aria-live="polite"><p className="text-2xl font-bold tracking-tight sm:text-3xl">{verdict[0]}</p><p className="mt-1.5 text-white/85">{verdict[1]}</p></div>
          <Switch label="Break the whole site" switchClassName={failed.length === REGIONS.length ? "bg-(--alarm)!" : "bg-white/30!"} thumbClassName="bg-white!" textClassName="mr-3 text-white font-semibold" checked={failed.length === REGIONS.length} onCheckedChange={(on) => setFailed(on ? REGIONS.map(({ id }) => id) : [])} />
        </div>
        <World failed={failed} label={down ? "The site is down" : "The site is up"} className="my-8" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {REGIONS.map(({ id, name, ms }) => {
            const bad = failed.includes(id);
            return (
              <button key={id} type="button" aria-pressed={bad} onClick={() => toggle(id)} className={`cursor-pointer rounded-3xl p-4 text-left transition-colors duration-300 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white max-sm:last:col-span-2 ${bad ? "bg-(--alarm) text-[#2a0503]" : "bg-white/8 hover:bg-white/16"}`}>
                <span className="flex items-baseline justify-between gap-1 whitespace-nowrap font-bold max-sm:text-sm"><span><span className="sr-only">Cut off </span>{name}</span><span className="text-xs font-semibold tabular-nums">{bad ? "Failed" : `${ms} ms`}</span></span>
                <span aria-hidden="true" className="mt-4 flex h-8 items-end gap-[3px]">
                  {Array.from({ length: 18 }, (_, bar) => <motion.span key={bar} initial={false} animate={{ scaleY: bad ? (bar > 10 ? 1 : 0.3) : 0.35 + ((bar * 7 + ms) % 40) / 80 }} transition={{ ...spring, delay: bad ? (bar - 8) * 0.03 : 0 }} className="h-full flex-1 origin-bottom rounded-full bg-current" />)}
                </span>
              </button>
            );
          })}
        </div>
      </Rise>
    </section>
  );
}

// ---------- What it checks ----------

const tile = "group flex flex-col justify-between gap-8 overflow-hidden rounded-[2rem] p-6 sm:p-8";
function TileText({ title, children }) {
  return <div><h3 className="text-2xl font-bold tracking-tight">{title}</h3><p className="mt-2 max-w-sm leading-7">{children}</p></div>;
}

function SpeedLine() {
  return (
    <svg viewBox="0 0 560 190" aria-hidden="true" className="w-full overflow-visible">
      {[30, 90, 150].map((y) => <path key={y} d={`M0 ${y}H560`} stroke="currentColor" strokeOpacity=".2" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />)}
      <motion.path d="M0 140C50 132 70 150 115 138S180 118 225 132 290 142 330 128 380 28 420 34 470 128 505 134 540 126 560 130" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={once} transition={{ duration: 2, ease: "easeInOut" }} />
      <motion.g initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={once} transition={{ ...spring, delay: 1.35 }} style={{ transformOrigin: "418px 32px" }}><circle cx="418" cy="32" r="13" fill="var(--alarm)" /><rect x="272" y="6" width="126" height="46" rx="23" fill="#fff" /><text x="335" y="36" textAnchor="middle" className="fill-[#0b1433] text-[21px] font-bold">1.9 s slow</text></motion.g>
    </svg>
  );
}

function CertificateRing() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className="mx-auto w-44">
      <circle cx="80" cy="80" r="66" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="16" />
      <motion.circle cx="80" cy="80" r="66" fill="none" className="stroke-primary" strokeWidth="16" strokeLinecap="round" transform="rotate(-90 80 80)" initial={{ pathLength: 1 }} whileInView={{ pathLength: 0.23 }} viewport={once} transition={{ duration: 1.6, ease: "easeInOut" }} />
      <text x="80" y="86" textAnchor="middle" className="fill-foreground text-[44px] font-bold">21</text><text x="80" y="108" textAnchor="middle" className="fill-foreground text-[14px] font-semibold">days left</text>
    </svg>
  );
}

const BUY = ["Shop", "Bag", "Pay", "Thanks"];
function BuyerWalk() {
  const ref = useRef(null);
  const still = useMotionStill();
  const moving = useInView(ref) && !still;
  return (
    <div ref={ref} aria-hidden="true" className="relative flex justify-between">
      <span className="absolute inset-x-6 top-6 h-1 rounded-full bg-current opacity-25" />
      <motion.span className="absolute left-6 right-6 top-6 h-1 origin-left rounded-full bg-current" initial={{ scaleX: 1 }} animate={moving ? { scaleX: [0, 0.33, 0.33, 0.66, 0.66, 1, 1] } : { scaleX: 1 }} transition={moving ? { duration: 4.5, times: [0, 0.18, 0.3, 0.48, 0.6, 0.78, 1], repeat: Infinity, repeatDelay: 0.5 } : { duration: 0 }} />
      {BUY.map((step, index) => <span key={step} className="relative z-10 flex w-12 flex-col items-center gap-2 text-sm font-semibold"><span className="grid size-12 place-items-center rounded-full bg-background text-foreground">{index === 3 ? <Check size={20} /> : index + 1}</span>{step}</span>)}
    </div>
  );
}

function NightJobs() {
  return (
    <div aria-hidden="true" className="grid grid-cols-7 gap-2">
      {Array.from({ length: 21 }, (_, night) => <motion.span key={night} initial={{ scale: 0.4 }} whileInView={{ scale: 1 }} viewport={once} transition={{ ...spring, delay: night * 0.03 }} className={`grid aspect-square place-items-center rounded-full ${night === 17 ? "bg-(--alarm) text-lg font-bold text-[#2a0503]" : "bg-primary"}`}>{night === 17 ? "!" : ""}</motion.span>)}
    </div>
  );
}

export function Checks() {
  return (
    <section id="checks" className={`${wrap} scroll-mt-28 pt-24 sm:pt-36`}>
      <h2 className={`${heading} max-w-3xl`}>A site can break in quiet ways</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-6">
        <Rise className={`${tile} bg-primary text-primary-foreground md:col-span-4`}><TileText title="It is up, but slow">We time every answer and tell you when a page gets slower than its own normal.</TileText><SpeedLine /></Rise>
        <Rise delay={0.08} className={`${tile} bg-card md:col-span-2`}><CertificateRing /><TileText title="The certificate runs out">A reminder at 21, 7 and 1 day.</TileText></Rise>
        <Rise className={`${tile} bg-card md:col-span-2`}><NightJobs /><TileText title="A nightly job did not run">Backups and imports report in. Silence is the alarm.</TileText></Rise>
        <Rise delay={0.08} className={`${tile} bg-(--tint) text-foreground md:col-span-4`}><TileText title="Nobody can pay">A test buyer walks through your shop every five minutes, all the way to the thank-you page.</TileText><BuyerWalk /></Rise>
        <Rise className="group relative min-h-80 overflow-hidden rounded-[2rem] md:col-span-6"><img src="/gallery/photos/network-cables.webp" alt="Blue and grey network cables in a numbered patch panel" width={1000} height={667} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-1000 group-hover:scale-105 motion-reduce:transform-none" /><div className="absolute bottom-4 left-4 right-4 max-w-md rounded-3xl bg-background p-6 text-foreground"><TileText title="Everything behind the page">Ports, mail servers, DNS records and domains that are about to expire.</TileText></div></Rise>
      </div>
    </section>
  );
}

// ---------- The first thirty seconds ----------

export function FirstSeconds() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  const seconds = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75], MOMENTS.map(({ at }) => at));
  const digits = useTransform(seconds, (value) => String(Math.round(value)).padStart(2, "0"));
  const ring = useTransform(seconds, [0, 30], [0, 1]);
  useMotionValueEvent(scrollYProgress, "change", (value) => setActive(Math.min(MOMENTS.length - 1, Math.floor(value * MOMENTS.length))));
  return (
    <section className={`${wrap} pt-24 sm:pt-36`}>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-20">
        <div className="z-10 self-start max-lg:contents lg:sticky lg:top-28">
          <h2 className={heading}>The first thirty seconds</h2>
          <div className="sticky top-24 z-10 mt-8 flex items-center gap-6 rounded-[2rem] bg-primary p-5 text-primary-foreground lg:static lg:mt-10 lg:block lg:p-10">
            <div className="relative w-24 shrink-0 lg:mx-auto lg:w-72">
              <svg viewBox="0 0 200 200" aria-hidden="true" className="-rotate-90">
                {Array.from({ length: 30 }, (_, tick) => <path key={tick} d="M100 8V18" transform={`rotate(${tick * 12} 100 100)`} stroke="currentColor" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />)}
                <circle cx="100" cy="100" r="74" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="14" />
                <motion.circle cx="100" cy="100" r="74" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" style={{ pathLength: ring }} />
              </svg>
              <motion.span aria-hidden="true" className="absolute inset-0 grid place-items-center text-3xl font-bold tabular-nums tracking-tight lg:text-8xl">{digits}</motion.span>
            </div>
            <p className="text-lg font-bold lg:mt-8 lg:text-center lg:text-2xl">{MOMENTS[active].title}</p>
          </div>
        </div>
        <ol ref={ref} className="space-y-4 lg:space-y-6 lg:py-24">
          {MOMENTS.map((moment, index) => (
            <li key={moment.title} className={`flex min-h-56 flex-col justify-between gap-6 rounded-[2rem] p-7 transition-colors duration-500 sm:p-9 lg:min-h-80 ${index === active ? "bg-(--tint)" : "bg-card"}`}>
              <span className="text-xl font-bold tabular-nums text-primary">{moment.at} s</span>
              <div><h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{moment.title}</h3><p className="mt-3 max-w-md leading-7 text-secondary">{moment.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ---------- Which problem goes where ----------

const ICONS = { call: PhoneCall, text: MessageSquareText, page: PanelsTopLeft, chat: MessageCircle, email: Mail, summary: Newspaper };
const ROW = 76; // one channel row with its gap, in px
const HEIGHT = CHANNELS.length * ROW - 12;
const channelY = (id) => CHANNELS.findIndex((channel) => channel.id === id) * ROW + 32;
const problemY = (index) => (HEIGHT / PROBLEMS.length) * (index + 0.5);

export function Routes() {
  const [chosen, setChosen] = useState(0);
  const { id, to } = PROBLEMS[chosen];
  return (
    <section className={`${wrap} pt-24 sm:pt-36`}>
      <div className="rounded-[2rem] bg-card p-5 sm:p-12">
        <h2 className={`${heading} max-w-3xl`}>Loud when it matters, quiet when it can wait</h2>
        <div className="mt-10 grid grid-rows-1 grid-cols-[1fr_2.5rem_1fr] sm:mt-14 sm:grid-cols-[1fr_1.1fr_1fr]" style={{ height: HEIGHT }}>
          <div role="group" aria-label="Problem" className="flex flex-col justify-around">
            {PROBLEMS.map((problem, index) => <button key={problem.id} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)} className={`min-h-16 cursor-pointer rounded-3xl px-3 py-3 text-left text-sm font-bold leading-5 transition-colors duration-300 sm:px-6 sm:text-lg ${focus} ${index === chosen ? "bg-primary text-primary-foreground" : "bg-background hover:bg-(--tint)"}`}>{problem.label}</button>)}
          </div>
          <motion.svg key={id} initial={{ clipPath: "inset(-4px 100% -4px 0%)" }} animate={{ clipPath: "inset(-4px 0% -4px 0%)" }} transition={{ duration: 0.6, ease: "easeInOut" }} viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true" className="h-full w-full overflow-visible text-primary">
            {to.map((channel) => {
              const y = channelY(channel);
              return <path key={channel} d={`M0 ${problemY(chosen)}C50 ${problemY(chosen)} 50 ${y} 100 ${y}`} fill="none" stroke="currentColor" strokeWidth="4" vectorEffect="non-scaling-stroke" />;
            })}
          </motion.svg>
          <ul aria-live="polite" className="flex flex-col gap-3">
            {CHANNELS.map((channel) => {
              const Icon = ICONS[channel.id];
              const on = to.includes(channel.id);
              return <motion.li key={channel.id} animate={{ scale: on ? 1 : 0.95 }} transition={{ ...spring, delay: on ? 0.35 : 0 }} className={`flex h-16 items-center gap-2 rounded-3xl px-3 text-sm font-bold leading-4 transition-colors duration-500 sm:gap-4 sm:px-6 sm:text-base ${on ? "bg-primary text-primary-foreground delay-300" : "bg-background text-secondary"}`}><Icon size={19} aria-hidden="true" className="shrink-0" />{channel.label}{on && <span className="sr-only">, used</span>}</motion.li>;
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

// ---------- The rota ----------

export function Rota() {
  const [away, setAway] = useState(null);
  const group = useId();
  const cover = PEOPLE.filter((person) => person.id !== away);
  const week = NIGHTS.map(([day, id], index) => [day, PEOPLE.find((person) => person.id === (id === away ? cover[index % cover.length].id : id))]);
  return (
    <section className={`${wrap} pt-24 sm:pt-36`}>
      <div className="grid items-end gap-6 lg:grid-cols-2"><h2 className={heading}>One person on duty. The rest off it.</h2><p className="max-w-md leading-7 text-secondary lg:justify-self-end">Someone goes on holiday? Mark them as away and their nights move to the others by themselves.</p></div>
      <div className="mt-10 rounded-[2rem] bg-(--tint) p-4 sm:p-8">
        <div role="group" aria-label="Who is away" className="flex flex-wrap gap-2">
          {PEOPLE.map(({ id, name }) => <Button key={id} size="md" aria-pressed={away === id} className={`rounded-full font-semibold ${away === id ? "" : "bg-background text-foreground hover:bg-background/80"}`} onClick={() => setAway(away === id ? null : id)}>{away === id ? `${name} is back` : `${name} is away`}</Button>)}
        </div>
        <ol aria-live="polite" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {week.map(([day, person]) => (
            <li key={day} className="overflow-hidden rounded-3xl bg-background p-4 max-sm:last:col-span-2">
              <span className="text-sm font-semibold text-secondary">{day}</span>
              <div className="relative mt-3 aspect-square overflow-hidden rounded-2xl max-sm:in-[li:last-child]:aspect-[2/1]">
                <AnimatePresence initial={false}><motion.img key={group + day + person.id} src={person.photo} alt="" width={300} height={300} loading="lazy" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={spring} className="absolute inset-0 size-full object-cover" /></AnimatePresence>
              </div>
              <p className="mt-3 text-lg font-bold">{person.name}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ---------- What a slow check costs ----------

const money = (value) => `$${Math.round(value).toLocaleString("en-US")}`;

export function Cost() {
  const [sales, setSales] = useState(600);
  const [minutes, setMinutes] = useState(40);
  const rows = [
    { name: "A customer writes to you", seconds: minutes * 60, note: `${minutes} minutes` },
    { name: "A check every five minutes", seconds: 300, note: "5 minutes" },
    { name: "Pingdeck", seconds: 30, note: "30 seconds", ours: true },
  ];
  const most = Math.max(...rows.map((row) => row.seconds));
  return (
    <section className={`${wrap} pt-24 sm:pt-36`}>
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col justify-between gap-10 rounded-[2rem] bg-card p-7 sm:p-10">
          <div><h2 className="text-balance text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl">Do the sums with your own numbers</h2><p className="mt-4 leading-7 text-secondary">Sales lost before anybody on your team knows, in the worst case.</p></div>
          <div className="space-y-8">
            <Slider label="Your sales in one hour" min={50} max={5000} step={50} value={sales} onChange={setSales} showValue formatValue={money} />
            <Slider label="Minutes until a customer tells you" min={5} max={120} step={5} value={minutes} onChange={setMinutes} showValue />
          </div>
        </div>
        <ul className="flex flex-col justify-between gap-8 rounded-[2rem] bg-(--night) p-7 text-white sm:p-10">
          {rows.map(({ name, seconds, note, ours }) => (
            <li key={name}>
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1"><p className="font-bold">{name}<span className="block text-sm font-medium text-white/80">{note}</span></p><p className={`font-bold tabular-nums tracking-tight ${ours ? "text-5xl sm:text-6xl" : "text-3xl"}`}>{money((sales / 3600) * seconds)}</p></div>
              <div className="mt-4 h-9 overflow-hidden rounded-full bg-white/10"><motion.div initial={{ width: "3%" }} whileInView={{ width: `${Math.max(3, (seconds / most) * 100)}%` }} transition={spring} className={`h-full rounded-full ${ours ? "bg-(--signal)" : "bg-(--alarm)"}`} /></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
