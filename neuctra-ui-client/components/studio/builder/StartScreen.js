"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button, Callout, Spinner, ToggleGroup } from "@neuctra/ui";
import { ArrowRight, Globe, Smartphone } from "lucide-react";
import { useMotionStill } from "@/components/patterns/MotionPreference";
import { useLoopingStages } from "@/components/patterns/useLoopingStages";
import DropDemo from "@/components/studio/builder/DropDemo";
import Sketch from "@/components/studio/Sketch";
import { BorderTrace } from "@/components/ui/border-trace";
import { Starfield } from "@/components/ui/starfield";
import { TextFlip } from "@/components/ui/text-flip";
import { SOLID_TOGGLE } from "@/lib/studio/theme";
import { useLiteEffects } from "@/lib/use-lite-effects";

const card = "group relative flex w-full flex-col rounded-2xl border border-border bg-card text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
// The heading names each way to start in turn, and that way is marked on the page.
const WAYS = ["a conversation", "a blank page", "a finished page"];
// The three kinds of project the chat can make, each from one sentence.
const ASKS = [
  { kind: "site", text: "A bakery that makes celebration cakes to order" },
  { kind: "app", text: "An app to book a place in a gym class" },
  { kind: "architecture", text: "A delivery service with live tracking" },
];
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

/** First step of a new project: talk to the AI, build by hand, or open a ready-made start. */
export default function StartScreen({ library, retry, onAI, onBuild, onStarter }) {
  const [kind, setKind] = useState("site");
  const [over, setOver] = useState(false);
  const still = useMotionStill();
  const lite = useLiteEffects();
  const { stage: way, select } = useLoopingStages({ count: WAYS.length, durationMs: 3400, inView: !over });
  const buildRef = useRef(null);
  const ready = library && library !== "error";
  // Pointing at a way to start holds the heading on it.
  const point = (index) => ({ onPointerEnter: () => { setOver(true); select(index); }, onPointerLeave: () => setOver(false) });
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
            <span aria-hidden="true" className="flex flex-wrap gap-x-[0.25em]">Start with <TextFlip text={WAYS[way]} className="text-primary" /></span>
          </h1>
          <p className="mt-1 text-xs leading-5 text-secondary">You can switch at any time. A page you build by hand can be changed by the AI, and the other way round.</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <motion.div {...rise(0)} {...point(0)} className="flex">
              <button type="button" onClick={onAI} className={`${card} xl:flex-row xl:items-center [view-transition-name:studio-chat]`}>
                {way === 0 && !still && <BorderTrace />}
                <ChatDemo />
                <span className="flex flex-1 flex-col p-6 xl:px-5 xl:py-4">
                  <span className="text-sm font-semibold">Chat with AI</span>
                  <span className="mt-2 flex-1 text-xs leading-5 text-secondary">Answer a few questions about your website, app or system. The AI plans it and writes it for you.</span>
                  <span className="mt-5 flex h-10 items-center xl:mt-3 gap-2 text-xs font-medium text-primary">Start the chat <ArrowRight size={14} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1.5" /></span>
                </span>
              </button>
            </motion.div>
            <motion.div {...rise(1)} {...point(1)} className="flex">
              <div ref={buildRef} className={`${card} xl:flex-row xl:items-center [view-transition-name:studio-canvas]`}>
                {way === 1 && !still && <BorderTrace />}
                <div className="h-52 border-b border-border p-5 xl:h-auto xl:w-[44%] xl:shrink-0 xl:self-stretch xl:border-b-0 xl:border-r"><DropDemo className="h-full" /></div>
                <div className="flex flex-1 flex-col p-6 xl:px-5 xl:py-4">
                  <h2 className="text-sm font-semibold">Drag and drop</h2>
                  <p className="mt-2 flex-1 text-xs leading-5 text-secondary">Put ready-made sections and components on the page, then change the words, photos and colours. Uses no AI credits.</p>
                  <div className="mt-5 flex flex-wrap gap-2 xl:mt-3">
                    <Button size="sm" className="text-xs" onClick={() => onBuild("site")} iconBefore={<Globe size={14} aria-hidden="true" />}>Blank website</Button>
                    <Button size="sm" className="text-xs" variant="outline" onClick={() => onBuild("app")} iconBefore={<Smartphone size={14} aria-hidden="true" />}>Blank app</Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div {...point(2)}>
            <motion.div {...rise(2)} className="mt-10 flex flex-wrap xl:mt-7 items-center justify-between gap-3">
              <h2 className="relative pb-1 text-sm font-semibold tracking-tight">
                Or begin with a finished page
                <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary transition-transform duration-500 ease-out motion-reduce:transition-none ${way === 2 ? "scale-x-100" : "scale-x-0"}`} />
              </h2>
              <ToggleGroup itemClassName={SOLID_TOGGLE} aria-label="Kind of project" size="sm" value={kind} onChange={(value) => value && setKind(value)} options={[{ value: "site", label: "Websites" }, { value: "app", label: "Apps" }]} />
            </motion.div>
            {!library && <Spinner label="Loading starters" className="mt-6" />}
            {library === "error" && <Callout type="error" title="The starters did not load" action={{ label: "Try again", onClick: retry }} className="mt-6">Check your connection, then try again.</Callout>}
            {ready && (
              <AnimatePresence mode="wait">
                <motion.ul key={kind} exit={{ opacity: 0, y: -12, transition: { duration: 0.15 } }} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {library.starters.filter((starter) => starter.kind === kind && !starter.photos).map((starter, index) => (
                    <motion.li key={starter.id} {...rise(index + 1)} className="flex">
                      <button type="button" onClick={(event) => openStarter(event, starter)} className={`${card} overflow-hidden`}>
                        <Collage starter={starter} />
                        <span className="p-4">
                          <span className="flex items-center gap-2 text-sm font-semibold">
                            {/* The starter's own brand colour, so the literal value is the point. */}
                            <span aria-hidden="true" className="size-3 rounded-full" style={{ background: starter.style.color }} />
                            {starter.title}
                            <ArrowRight size={14} aria-hidden="true" className="ml-auto -translate-x-2 text-primary opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" />
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-secondary">{starter.text}</span>
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </motion.ul>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A starter's sections, stacked like the page they make. Pointing at it scrolls through the page. */
function Collage({ starter }) {
  const shots = starter.items.filter((id) => !id.startsWith("element-") && id !== "nav-mega-menu").slice(0, 4);
  return (
    <span aria-hidden="true" className="block h-44 overflow-hidden border-b border-border bg-muted">
      <span className="block transition-transform duration-[2.5s] ease-in-out group-hover:translate-y-[calc(11rem-100%)] group-focus-visible:translate-y-[calc(11rem-100%)] motion-reduce:transform-none">
        {shots.map((id) => ["light", "dark"].map((theme) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={id + theme} src={`/gallery/${id}-${theme}.webp`} alt="" width={1040} height={650} loading="lazy" className={`w-full ${theme === "light" ? "dark:hidden" : "hidden dark:block"}`} />
        )))}
      </span>
    </span>
  );
}
