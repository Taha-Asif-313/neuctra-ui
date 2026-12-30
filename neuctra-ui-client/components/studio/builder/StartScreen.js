"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Callout, Spinner } from "@neuctra/ui";
import { ArrowRight, Globe, Smartphone } from "lucide-react";
import { useMotionStill } from "@/components/patterns/MotionPreference";
import { useLoopingStages } from "@/components/patterns/useLoopingStages";
import DropDemo from "@/components/studio/builder/DropDemo";
import Sketch from "@/components/studio/Sketch";
import { BorderTrace } from "@/components/ui/border-trace";
import { Starfield } from "@/components/ui/starfield";
import { TextFlip } from "@/components/ui/text-flip";
import gallery from "@/lib/gallery/items";
import { AI_CHAT, STUDIOS } from "@/lib/studio/builder";
import { FROM_BLOCKS } from "@/lib/studio/library-items";
import { useLiteEffects } from "@/lib/use-lite-effects";

const card = "group relative flex w-full flex-col rounded-2xl border border-border bg-card text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
// The heading names each way to start in turn, and that way is marked on the page.
const WAYS = [...(AI_CHAT ? ["a conversation"] : []), "a blank", "a finished"];
const BLANK = WAYS.indexOf("a blank");
const FINISHED = WAYS.indexOf("a finished");
const NOUN = { site: "page", app: "app", web: "web app" };
const WHAT = {
  site: "Put ready-made sections and components on the page, then change the words, photos and colours.",
  app: "Add ready-made screens and components, then change the words, photos and colours.",
  web: "Add ready-made pages and components, name them in the side menu, then change the words and colours.",
};
// The three kinds of project the chat can make, each from one sentence.
const ASKS = [
  { kind: "site", text: "A bakery that makes celebration cakes to order" },
  { kind: "app", text: "An app to book a place in a gym class" },
  { kind: "architecture", text: "A delivery service with live tracking" },
];
// The finished pages come from the gallery, so a new template shows up here by itself.
const tabsOf = (groups) => [{ name: "Latest" }, { name: "Best" }, ...groups.map((name) => ({ name, count: gallery.starts(name).length }))];
const rise = (index) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { type: "spring", stiffness: 160, damping: 22, delay: index * 0.07 } });

function ChatDemo() {
  const { stage } = useLoopingStages({ count: ASKS.length, durationMs: 3400 });
  const { kind, text } = ASKS[stage];
  return (
    <span aria-hidden="true" className="flex h-52 items-center gap-4 border-b border-border p-5 xl:h-auto xl:w-[44%] xl:shrink-0 xl:self-stretch xl:border-b-0 xl:border-r">
      <span className="flex min-w-0 flex-1 justify-end">
        <motion.span key={text} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 220, damping: 22 }} className="rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-xs leading-5 text-primary-foreground">
          {text}
        </motion.span>
      </span>
      <Sketch kind={kind} className="w-[56%] max-w-56 shrink-0" />
    </span>
  );
}

/** First step of a new project: talk to the AI (when AI_CHAT is on), build by hand, or open a ready-made start. */
export default function StartScreen({ studio, library, retry, onAI, onBuild, onPage, onStarter }) {
  const [tab, setTab] = useState("Latest");
  const { groups } = STUDIOS[studio];
  const noun = NOUN[studio];
  const app = studio === "app";
  const [opening, setOpening] = useState(null); // the template being fetched
  const [failed, setFailed] = useState(null);
  const [over, setOver] = useState(false);
  const still = useMotionStill();
  const lite = useLiteEffects();
  const { stage: way, select } = useLoopingStages({ count: WAYS.length, durationMs: 3400, inView: !over });
  const buildRef = useRef(null);
  const ready = library && library !== "error";
  // Pointing at a way to start holds the heading on it.
  const point = (index) => ({ onPointerEnter: () => { setOver(true); select(index); }, onPointerLeave: () => setOver(false) });
  async function openPage(event, item) {
    const button = event.currentTarget;
    const starter = FROM_BLOCKS[item.id];
    if (starter) return openStarter({ currentTarget: button }, library.starters.find(({ id }) => id === starter));
    setFailed(null);
    setOpening(item.id);
    try {
      const res = await fetch(`/studio-pages/${item.id}.json`);
      if (!res.ok) throw new Error(String(res.status));
      const page = await res.json();
      buildRef.current.style.viewTransitionName = "none";
      if (button.isConnected) button.style.viewTransitionName = "studio-canvas";
      onPage(page, item);
    } catch {
      setFailed(item);
      setOpening(null);
    }
  }
  // The chosen thumbnail, not the drag and drop card, is what grows into the preview.
  const openStarter = (event, starter) => {
    buildRef.current.style.viewTransitionName = "none";
    event.currentTarget.style.viewTransitionName = "studio-canvas";
    onStarter(starter);
  };
  return (
    // The sky stays put while the page scrolls over it.
    <div className="relative isolate min-h-0 flex-1">
      <Starfield disabled={lite} />
      <div className="h-full overflow-y-auto">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 xl:py-6">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            <span className="sr-only">How do you want to start?</span>
            <span aria-hidden="true" className="flex flex-wrap gap-x-[0.25em]">Start with <TextFlip text={way === BLANK || way === FINISHED ? `${WAYS[way]} ${noun}` : WAYS[way]} className="text-primary" /></span>
          </h1>
          <p className="mt-1 text-xs leading-5 text-secondary">{AI_CHAT ? "You can switch at any time. A page you build by hand can be changed by the AI, and the other way round." : `Change anything you like. When the ${noun} is ready, press Connect to AI and your assistant turns it into code.`}</p>

          <div className={`mt-6 grid gap-4 ${AI_CHAT ? "md:grid-cols-2" : ""}`}>
            {AI_CHAT && <motion.div {...rise(0)} {...point(0)} className="flex">
              <button type="button" onClick={onAI} className={`${card} xl:flex-row xl:items-center [view-transition-name:studio-chat]`}>
                {way === 0 && !still && <BorderTrace />}
                <ChatDemo />
                <span className="flex flex-1 flex-col p-6 xl:px-5 xl:py-4">
                  <span className="text-sm font-semibold">Chat with AI</span>
                  <span className="mt-2 flex-1 text-xs leading-5 text-secondary">Answer a few questions about your website, app or system. The AI plans it and writes it for you.</span>
                  <span className="mt-5 flex h-10 items-center xl:mt-3 gap-2 text-xs font-medium text-primary">Start the chat <ArrowRight size={14} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1.5" /></span>
                </span>
              </button>
            </motion.div>}
            <motion.div {...rise(1)} {...point(BLANK)} className="flex">
              <div ref={buildRef} className={`${card} ${AI_CHAT ? "" : "md:flex-row md:items-center"} xl:flex-row xl:items-center [view-transition-name:studio-canvas]`}>
                {way === BLANK && !still && <BorderTrace />}
                <div className={`h-52 border-b border-border p-5 xl:w-[44%] xl:shrink-0 xl:border-b-0 xl:border-r ${AI_CHAT ? "xl:h-auto xl:self-stretch" : "md:w-[44%] md:shrink-0 md:border-b-0 md:border-r"}`}><DropDemo className="h-full" /></div>
                <div className="flex flex-1 flex-col p-6 xl:px-5 xl:py-4">
                  <h2 className="text-sm font-semibold">Drag and drop</h2>
                  <p className="mt-2 flex-1 text-xs leading-5 text-secondary">{WHAT[studio]}{AI_CHAT && " Uses no AI credits."}</p>
                  <div className="mt-5 flex flex-wrap gap-2 xl:mt-3">
                    <Button size="sm" className="text-xs" onClick={() => onBuild(studio)} iconBefore={app ? <Smartphone size={14} aria-hidden="true" /> : <Globe size={14} aria-hidden="true" />}>Blank {studio === "site" ? "website" : noun}</Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div {...point(FINISHED)}>
            <motion.div {...rise(2)} className="mt-10 xl:mt-7">
              <h2 className="relative w-fit pb-1 text-sm font-semibold tracking-tight">
                Or begin with a finished {noun}
                <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary transition-transform duration-500 ease-out motion-reduce:transition-none ${way === FINISHED ? "scale-x-100" : "scale-x-0"}`} />
              </h2>
              <div role="group" aria-label="Kind of page" className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {tabsOf(groups).map(({ name, count }) => (
                  <Button key={name} size="sm" variant={tab === name ? "default" : "outline"} aria-pressed={tab === name} onClick={() => setTab(name)} className="shrink-0 text-xs">
                    {name}{count && <span className="ml-1.5 tabular-nums">{count}</span>}
                  </Button>
                ))}
              </div>
              <p className="mt-2 text-xs leading-5 text-secondary">{app ? "Opens with all its screens: edit, rename, move or delete each one, and add your own." : studio === "web" ? "Opens as the first page of your app. Change its words and colours, then add more pages: they take its look." : "Opens as one complete page. Change its words, photos, colours and font, and add sections above or below it."}</p>
            </motion.div>
            {failed && <Callout type="error" title={`${failed.title} did not open`} action={{ label: "Try again", onClick: (event) => openPage(event, failed) }} className="mt-4">Check your connection, then try again.</Callout>}
            {library === "error" && <Callout type="error" title="The sections did not load" action={{ label: "Try again", onClick: retry }} className="mt-6">Check your connection, then try again.</Callout>}
            <AnimatePresence mode="wait">
              <motion.ul key={tab} exit={{ opacity: 0, y: -12, transition: { duration: 0.15 } }} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {gallery.starts(tab, groups).map((item, index) => (
                  <motion.li key={item.id} {...rise(Math.min(index, 8))} className="flex">
                    <button type="button" disabled={Boolean(opening) || (FROM_BLOCKS[item.id] && !ready)} aria-busy={opening === item.id} onClick={(event) => openPage(event, item)} className={`${card} cursor-pointer overflow-hidden disabled:cursor-wait`}>
                      <Cover item={item} />
                      <CardText title={item.title} text={item.description} tag={item.tag} busy={opening === item.id} />
                    </button>
                  </motion.li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function CardText({ title, text, tag, busy }) {
  return (
    <span className="p-4">
      <span className="flex items-center gap-2 text-sm font-semibold">
        <span className="truncate">{title}</span>
        <span className="ml-auto shrink-0 text-xs font-medium text-primary" role={busy ? "status" : undefined}>{busy ? "Opening\u2026" : tag}</span>
      </span>
      <span className="mt-1 line-clamp-2 text-xs leading-5 text-secondary">{text}</span>
    </span>
  );
}

/** The template's own picture. Pointing at it scrolls through the page. A mobile app shows its phone screen. */
function Cover({ item }) {
  const app = item.group === "Mobile apps";
  const scroll = "transition-transform duration-[1200ms] ease-out group-hover:-translate-y-[calc(100%-100cqh)] group-hover:duration-[6s] group-hover:ease-linear group-focus-visible:-translate-y-[calc(100%-100cqh)] motion-reduce:transform-none!";
  return (
    <span aria-hidden="true" className="relative block h-52 w-full overflow-hidden border-b border-border bg-muted">
      <span className={`block overflow-hidden [container-type:size] ${app ? "mx-auto mt-5 h-full w-36 rounded-t-3xl border-4 border-b-0 border-foreground bg-background" : "size-full"}`}>
        {["light", "dark"].map((theme) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={theme} src={`/gallery/${item.id}-${app ? "phone" : "full"}-${theme}.webp`} alt="" loading="lazy" className={`w-full ${scroll} ${theme === "light" ? "dark:hidden" : "hidden dark:block"}`} />
        ))}
      </span>
    </span>
  );
}
