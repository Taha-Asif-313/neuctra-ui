"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button, ChatMessage, CodeBlock, MessageList, Skeleton, Textarea, ToggleGroup } from "@neuctra/ui";
import { ArrowUp, Braces, Check, Eye, ChevronDown, History, Lightbulb, Monitor, Smartphone, Tablet, Wand2, X } from "lucide-react";
import { AppScreen, AppTheme } from "@/components/studio/app/AppScreens";
import ArchDiagram from "@/components/studio/architecture/ArchDiagram";
import Site from "@/components/studio/site/Site";
import { ACCENTS } from "@/components/studio/site/options";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { isUsedUp } from "@/lib/limits";
import { buildHtml, loadThemes } from "@/lib/studio/html";
import { kindOf } from "@/lib/studio/download";

// What changes per project kind: wording, chat suggestions, build stages and the free design switches.
export const KIND_INFO = {
  site: {
    noun: "website",
    file: "site.json",
    suggestions: ["Make the headline shorter", "Make the tone warmer and more personal", "Rewrite the services so each says who it helps", "Add an FAQ about booking and payment"],
    stages: ["Reading your answers", "Finding what makes the business different", "Inventing a look that fits it", "Choosing the sections and layouts", "Writing the plan"],
    switches: [
      { key: "heroLayout", label: "Hero", options: [{ value: "split", label: "Split" }, { value: "centered", label: "Centered" }] },
      { key: "servicesLayout", label: "Services", options: [{ value: "grid", label: "Cards" }, { value: "list", label: "List" }] },
    ],
  },
  app: {
    noun: "app",
    file: "app.json",
    suggestions: ["Add a booking screen", "Make the home screen simpler", "Add a settings screen", "Use friendlier, shorter labels"],
    stages: ["Reading your answers", "Mapping the main user flow", "Inventing a look that fits it", "Choosing the screens and layouts", "Writing the plan"],
    switches: [
      { key: "theme", label: "Theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }] },
      { key: "corners", label: "Corners", options: [{ value: "soft", label: "Soft" }, { value: "sharp", label: "Sharp" }] },
    ],
  },
  architecture: {
    noun: "architecture",
    file: "architecture.json",
    suggestions: ["Add a cache in front of the database", "Make it simpler for a first version", "Add payments with Stripe", "Explain how it scales to a million users"],
    stages: ["Reading your brief", "Finding the main parts", "Choosing the technology", "Drawing the connections", "Writing the trade-offs"],
    switches: [],
  },
};
export const EDIT_STAGES = ["Reading your request", "Rewriting the plan", "Checking the result"];
// HTML-mode projects (websites and apps written as Neuctra UI code) switch only the theme for free.
const HTML_SWITCHES = [{ key: "theme", label: "Theme", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }] }];
// Real device widths: the site lays out at exactly this width (its breakpoints follow its own
// width), then the frame is scaled down to fit, like a browser's device mode.
// Viewport sizes in CSS px: a 1440×900 laptop, an 11" iPad in portrait, an iPhone 15.
const DEVICES = { desktop: { width: 1440, height: 900 }, tablet: { width: 834, height: 1194 }, mobile: { width: 390, height: 844 } };

/** Live size of an element, from a ResizeObserver. Use the returned callback as its ref. */
function useSize() {
  const [node, setNode] = useState(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);
  return [setNode, size];
}

/** Advances through a list of stage labels while `active`, so a wait reads as progress. */
export function useStage(active, count, every = 3500) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setStage((value) => Math.min(value + 1, count - 1)), every);
    return () => {
      clearInterval(timer);
      setStage(0); // the next wait starts from the first stage
    };
  }, [active, count, every]);
  return stage;
}

const AgentAvatar = () => (
  <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 text-primary-foreground shadow-lg shadow-primary/30">
    <Wand2 size={15} aria-hidden="true" />
  </span>
);

function StageList({ stages, stage }) {
  return (
    <ol className="space-y-2">
      {stages.map((label, index) => (
        <li key={label} className={`flex items-center gap-2.5 text-sm transition-opacity duration-500 ${index > stage ? "opacity-40" : ""}`}>
          <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${index < stage ? "border-primary bg-primary text-primary-foreground" : index === stage ? "border-primary" : "border-border"}`}>
            {index < stage ? <Check size={11} aria-hidden="true" /> : index === stage ? <span className="size-1.5 rounded-full bg-primary motion-safe:animate-pulse" /> : null}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}

/** The agent's progress, as a chat message (first build or an edit). */
export function WorkingMessage({ stages, stage, title }) {
  return (
    <div role="status" aria-live="polite">
      <ChatMessage role="assistant" author="Studio" avatar={<AgentAvatar />}>
        <p className="mb-3 text-sm font-medium text-foreground">{title}</p>
        <StageList stages={stages} stage={stage} />
      </ChatMessage>
    </div>
  );
}

/** The plan, as Studio shows it before building: the design direction, then each part and its layout. */
function PlanCard({ plan, kind }) {
  return (
    <>
    {plan.design && <p className="mt-3 rounded-xl border border-primary/30 bg-primary/5 p-3 text-xs leading-5 text-foreground"><span className="font-semibold">Design: </span>{plan.design}</p>}
    <ol className="mt-3 space-y-2">
      {plan.sections.map((item, index) => (
        <li key={item.id} className="rounded-xl border border-border bg-background p-3">
          <p className="flex items-center gap-2 text-sm font-medium text-foreground">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[11px] font-semibold text-primary tabular-nums">{index + 1}</span>
            {item.name}
            {kind === "app" && item.inNav && <span className="ml-auto text-[11px] font-normal text-secondary">tab</span>}
          </p>
          {item.goal && <p className="mt-1 text-xs leading-5 text-secondary">{item.goal}</p>}
          {item.layout && <p className="mt-1 text-xs leading-5 text-muted-foreground">Layout: {item.layout}</p>}
          {item.components?.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1" aria-label="Neuctra UI components">
              {item.components.map((name) => (
                <li key={name} className="rounded-md bg-foreground/5 px-1.5 py-0.5 font-mono text-[11px] text-foreground">{name}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
    </>
  );
}

/**
 * A question prompt that rises out of the input like a drawer: numbered options,
 * arrows to move, Enter or a number key to pick, Escape to close. With `multi`, picks
 * toggle and a Continue button confirms. Options are strings or { label, description, Icon }.
 */
export function OptionsDrawer({ id = "studio-options", title, options, multi = false, selected = [], onPick, onDone, onClose }) {
  const [active, setActive] = useState(0);
  const itemsRef = useRef([]);
  const items = options.map((option) => (typeof option === "string" ? { label: option } : option));

  useEffect(() => {
    itemsRef.current[active]?.focus();
  }, [active]);

  const onKeyDown = (event) => {
    const last = items.length - 1;
    const number = Number(event.key);
    if (event.key === "ArrowDown") setActive((i) => (i === last ? 0 : i + 1));
    else if (event.key === "ArrowUp") setActive((i) => (i === 0 ? last : i - 1));
    else if (event.key === "Home") setActive(0);
    else if (event.key === "End") setActive(last);
    else if (event.key === "Escape") onClose();
    else if (number >= 1 && number <= Math.min(9, items.length)) {
      setActive(number - 1);
      onPick(items[number - 1].label);
    } else return;
    event.preventDefault();
  };

  return (
    <motion.div
      id={id}
      role="group"
      aria-labelledby={`${id}-title`}
      onKeyDown={onKeyDown}
      initial={{ y: 24, opacity: 0, clipPath: "inset(100% 0 0 0)" }}
      animate={{ y: 0, opacity: 1, clipPath: "inset(-20% 0 0 0)" }}
      exit={{ y: 24, opacity: 0, clipPath: "inset(100% 0 0 0)" }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      className="absolute -inset-x-px bottom-full z-20 rounded-t-2xl border border-b-0 border-border bg-background shadow-[0_-12px_32px_-16px_rgb(0_0_0/0.35)]"
    >
      <span aria-hidden="true" className="mx-auto mt-2 block h-1 w-9 rounded-full bg-foreground/15" />
      <div className="flex items-center gap-2 px-4 pb-2 pt-2">
        <Lightbulb size={15} aria-hidden="true" className="shrink-0 text-primary" />
        <p id={`${id}-title`} className="flex-1 text-left text-sm font-medium">{title}</p>
        <button type="button" onClick={onClose} aria-label="Close options" className="flex size-7 items-center justify-center rounded-md text-secondary hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
          <X size={15} aria-hidden="true" />
        </button>
      </div>
      <ul className="max-h-[min(20rem,45dvh)] space-y-1 overflow-y-auto px-2">
        {items.map(({ label, description, Icon }, index) => {
          const on = index === active;
          const picked = multi && selected.includes(label);
          return (
            <motion.li key={label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + index * 0.03 }}>
              <button
                ref={(node) => (itemsRef.current[index] = node)}
                type="button"
                tabIndex={on ? 0 : -1}
                aria-pressed={multi ? picked : undefined}
                aria-keyshortcuts={index < 9 ? String(index + 1) : undefined}
                onMouseEnter={() => setActive(index)}
                onClick={() => onPick(label)}
                className={`group flex min-h-10 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm outline-none transition-colors ${on ? "border-primary/50 bg-primary/8 text-foreground" : "border-transparent text-secondary"}`}
              >
                <span className={`flex size-6 shrink-0 items-center justify-center rounded-md border text-xs font-medium tabular-nums transition-colors ${picked || on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                  {picked ? <Check size={13} aria-hidden="true" /> : index < 9 ? index + 1 : ""}
                </span>
                {Icon && <Icon size={15} aria-hidden="true" className="shrink-0 text-primary" />}
                <span className="min-w-0 flex-1">
                  <span className="block">{label}</span>
                  {description && <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{description}</span>}
                </span>
                {!multi && <ArrowUp size={14} aria-hidden="true" className={`shrink-0 rotate-90 transition-opacity ${on ? "opacity-100" : "opacity-0"}`} />}
              </button>
            </motion.li>
          );
        })}
      </ul>
      <div className="flex items-center gap-3 px-4 pb-2.5 pt-2">
        <p className="flex-1 text-left text-[11px] text-secondary">
          ↑↓ to move · {multi ? "Enter or 1–9 to toggle" : "Enter or 1–9 to pick"} · Esc to type your own
        </p>
        {multi && onDone && (
          <Button type="button" size="xs" onClick={onDone} disabled={!selected.length}>
            Continue{selected.length ? ` (${selected.length})` : ""}
          </Button>
        )}
      </div>
    </motion.div>
  );
}

/** Left panel, chat tab: the conversation and the composer. Each sent change costs 1 credit. */
export function ChatPanel({ kind, messages, onSend, onBuild, onRestore, busy, credits, working, ownKey }) {
  const [instruction, setInstruction] = useState("");
  const [optionsOpen, setOptionsOpen] = useState(false);
  const formRef = useRef(null);
  const usedUp = isUsedUp(credits) && !ownKey;
  const send = (event) => {
    event?.preventDefault();
    const change = instruction.trim();
    if (!change || busy || usedUp) return;
    setInstruction("");
    onSend(change);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MessageList ariaLabel="Conversation with Studio" className="min-h-0 flex-1 gap-4 overflow-y-auto rounded-none border-0 bg-background p-4">
        {messages.map((message, index) => (
          <motion.div key={message.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <ChatMessage
              role={message.role}
              author={message.role === "user" ? "You" : "Studio"}
              avatar={message.role === "assistant" ? <AgentAvatar /> : undefined}
              bubbleClassName={message.error ? "border border-red-500/40" : undefined}
              actions={
                message.snapshot && index !== messages.length - 1 ? (
                  <Button variant="ghost" size="xs" onClick={() => onRestore(message.snapshot)} disabled={busy} iconBefore={<History size={13} aria-hidden="true" />}>
                    Restore this version
                  </Button>
                ) : null
              }
            >
              {/* Only the newest agent reply "types" in; older ones are already read. */}
              {message.role === "assistant" && index === messages.length - 1 && !message.error ? <TextGenerateEffect words={message.text} className="text-sm leading-6" /> : <p className="whitespace-pre-line text-sm leading-6">{message.text}</p>}
              {message.plan && <PlanCard plan={message.plan} kind={kind} />}
              {message.build && onBuild && (
                <div className="mt-3 space-y-1.5">
                  <Button onClick={onBuild} disabled={busy} fullWidth iconBefore={<Wand2 size={16} aria-hidden="true" />}>
                    Implement the whole {kind === "app" ? "app" : "site"}
                  </Button>
                  <p className="text-[11px] text-secondary">No extra credit: the plan paid for it.{ownKey ? "" : " The free AI is paced, so this takes a few minutes."}</p>
                </div>
              )}
            </ChatMessage>
          </motion.div>
        ))}
        {working}
      </MessageList>

      <form ref={formRef} onSubmit={send} className="border-t border-border bg-background p-3">
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="mb-2"
          aria-expanded={optionsOpen}
          aria-controls="studio-options"
          onClick={() => setOptionsOpen((open) => !open)}
          iconBefore={<Lightbulb size={14} aria-hidden="true" />}
          iconAfter={<ChevronDown size={14} aria-hidden="true" className={`transition-transform ${optionsOpen ? "rotate-180" : ""}`} />}
        >
          Options
        </Button>
        <div className={`relative border border-border bg-background transition-[border-radius,box-shadow] hover:border-muted-foreground/40 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40 ${optionsOpen ? "rounded-b-2xl" : "rounded-2xl"}`}>
          <AnimatePresence>
            {optionsOpen && (
              <OptionsDrawer
                title="What should Studio change?"
                options={KIND_INFO[kind].suggestions}
                onPick={(text) => {
                  setInstruction(text);
                  setOptionsOpen(false);
                  formRef.current?.elements.instruction?.focus();
                }}
                onClose={() => {
                  setOptionsOpen(false);
                  formRef.current?.elements.instruction?.focus();
                }}
              />
            )}
          </AnimatePresence>
          <Textarea
            name="instruction"
            label="Ask Studio for a change"
            labelClassName="sr-only"
            value={instruction}
            onChange={(event) => setInstruction(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) send(event);
            }}
            placeholder={usedUp ? "No credits left this month. Design changes are still free." : "Ask for a change…"}
            minRows={2}
            maxRows={6}
            maxLength={600}
            disabled={busy || usedUp}
            className="border-0 bg-transparent pr-14 shadow-none focus-visible:ring-0"
          />
          <Button type="submit" size="sm" variant={instruction.trim() && !usedUp ? "default" : "secondary"} aria-label="Send (1 credit)" title="Send · 1 credit" disabled={!instruction.trim() || busy || usedUp} loading={busy} iconBefore={<ArrowUp size={16} aria-hidden="true" />} className="absolute bottom-2 right-2 rounded-full opacity-100" />
        </div>
        <p className="mt-1.5 px-1 text-[11px] text-secondary">Enter to send · Shift+Enter for a new line · 1 credit per change</p>
      </form>
    </div>
  );
}

/** Left panel, design tab: free colour and layout switches. */
export function DesignPanel({ spec, onChange, busy }) {
  const switches = spec.format === "html" ? HTML_SWITCHES : KIND_INFO[kindOf(spec)].switches;
  const setStyle = (key, value) => onChange({ ...spec, style: { ...spec.style, [key]: value } });
  return (
    <div className="space-y-8 overflow-y-auto p-5">
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary">Colour · free</h2>
        <div role="radiogroup" aria-label="Accent colour" className="mt-3 grid grid-cols-7 gap-1">
          {Object.entries(ACCENTS).map(([name, hex]) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={spec.style.accent === name}
              aria-label={name}
              title={name}
              disabled={busy}
              onClick={() => setStyle("accent", name)}
              className="flex aspect-square items-center justify-center rounded-full border-2 border-transparent transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-primary aria-checked:border-foreground motion-reduce:transition-none"
            >
              {/* The swatch shows the colour itself, so it is the one place a literal colour is right. */}
              <span className="flex size-7 items-center justify-center rounded-full text-white" style={{ background: hex }}>
                {spec.style.accent === name && <Check size={14} aria-hidden="true" />}
              </span>
            </button>
          ))}
        </div>
      </section>

      {switches.length > 0 && <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary">Style · free</h2>
        <div className="mt-3 space-y-3">
          {switches.map(({ key, label, options }) => (
            <div key={key} className="flex items-center gap-3">
              <span className="w-16 text-sm text-secondary">{label}</span>
              <ToggleGroup aria-label={`${label} layout`} options={options} value={spec.style[key]} onChange={(value) => value && setStyle(key, value)} size="sm" fullWidth disabled={busy} className="flex-1" />
            </div>
          ))}
        </div>
      </section>}

      <p className="rounded-xl border border-dashed border-border p-4 text-xs leading-5 text-secondary">
        Want different words, screens or parts? Switch to Chat and ask. Changes here never use a credit.
      </p>
    </div>
  );
}

/** Reveals its children once the build reaches `step`. */
function Step({ stage, step, className, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={stage >= step ? { opacity: 1, y: 0, scale: 1 } : {}} transition={{ duration: 0.5 }} className={className}>
      {children}
    </motion.div>
  );
}

const bone = (className) => <Skeleton variant="rectangular" className={`rounded-lg ${className}`} />;
const Beam = () => (
  // A scanning beam sweeps the wireframe while the agent works.
  <motion.div className="pointer-events-none absolute inset-x-0 h-32 bg-gradient-to-b from-transparent via-primary/15 to-transparent" initial={{ top: "-20%" }} animate={{ top: "110%" }} transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }} />
);

/** A wireframe of the kind being built, assembling as the stages tick by. */
function Blueprint({ kind, stage, name }) {
  if (kind === "app") {
    return (
      <div aria-hidden="true" className="relative flex h-full items-center justify-center overflow-hidden p-6">
        <div className="light relative flex h-[min(42rem,100%)] w-[22rem] max-w-full flex-col gap-4 overflow-hidden rounded-[2.25rem] border-[5px] border-foreground/70 bg-white p-5 text-zinc-900">
          <Step stage={stage} step={0} className="text-xl font-bold">{name ? <TextGenerateEffect words={name} /> : bone("h-6 w-32")}</Step>
          <Step stage={stage} step={1}>{bone("h-10 w-full rounded-full")}</Step>
          <Step stage={stage} step={2}>{bone("h-32 w-full rounded-2xl")}</Step>
          <Step stage={stage} step={2} className="flex gap-3">{bone("h-28 flex-1 rounded-2xl")}{bone("h-28 flex-1 rounded-2xl")}</Step>
          <Step stage={stage} step={3} className="space-y-3">{[0, 1, 2].map((n) => <div key={n} className="flex items-center gap-3">{bone("size-11 rounded-xl")}<div className="flex-1 space-y-2">{bone("h-3 w-3/4")}{bone("h-2.5 w-1/2")}</div></div>)}</Step>
          <Step stage={stage} step={4} className="mt-auto flex justify-around border-t border-zinc-200 pt-3">{[0, 1, 2, 3].map((n) => <span key={n}>{bone("size-6 rounded-md")}</span>)}</Step>
          <Beam />
        </div>
      </div>
    );
  }
  if (kind === "architecture") {
    return (
      <div aria-hidden="true" className="light relative h-full overflow-hidden bg-white p-8 text-zinc-900">
        <Step stage={stage} step={0} className="text-lg font-semibold">{name ? <TextGenerateEffect words={`${name} architecture`} /> : bone("h-6 w-48")}</Step>
        <div className="mt-10 grid h-[70%] grid-cols-4 gap-8">
          {[2, 1, 3, 2].map((count, col) => (
            <Step key={col} stage={stage} step={Math.min(col + 1, 4)} className="flex flex-col justify-center gap-6 rounded-2xl bg-zinc-50 p-4">
              {Array.from({ length: count }, (_, n) => <div key={n} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3">{bone("size-9 rounded-lg")}<div className="flex-1 space-y-2">{bone("h-3 w-3/4")}{bone("h-2.5 w-1/2")}</div></div>)}
            </Step>
          ))}
        </div>
        <Beam />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="light relative h-full overflow-hidden bg-white p-6 text-zinc-900 sm:p-10">
      <Step stage={stage} step={0} className="flex items-center justify-between">
        <span className="text-lg font-semibold">{name ? <TextGenerateEffect words={name} /> : bone("h-5 w-32")}</span>
        {bone("h-9 w-24")}
      </Step>
      <Step stage={stage} step={2} className="mt-16 max-w-xl space-y-4">
        {bone("h-3 w-1/3")}
        {bone("h-10 w-11/12")}
        {bone("h-10 w-2/3")}
        {bone("h-3.5 w-4/5")}
        <div className="flex gap-3 pt-2">{bone("h-11 w-32")}{bone("h-11 w-28")}</div>
      </Step>
      <Step stage={stage} step={3} className="mt-16 grid grid-cols-3 gap-4">
        {[0, 1, 2].map((key) => (
          <div key={key} className="space-y-3 rounded-2xl border border-zinc-200 p-5">{bone("size-10 rounded-xl")}{bone("h-3.5 w-2/3")}{bone("h-2.5 w-full")}</div>
        ))}
      </Step>
      <Step stage={stage} step={4} className="mt-10 h-40 rounded-3xl bg-zinc-100" />
      <Beam />
    </div>
  );
}

/** The app in a phone, with a strip to jump to any screen. Taps inside navigate like the real app. */
function AppPreview({ spec }) {
  const [current, setCurrent] = useState(spec.screens[0].id);
  // A change can remove the open screen; fall back to the first.
  const screen = spec.screens.find((item) => item.id === current) ?? spec.screens[0];
  return (
    <div className="flex h-full min-h-0 flex-col items-center gap-3">
      <ul className="flex max-w-full gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="Screens">
        {spec.screens.map((item) => (
          <li key={item.id} className="shrink-0">
            <button type="button" onClick={() => setCurrent(item.id)} aria-pressed={item.id === screen.id} className="min-h-8 rounded-full border border-border px-3 text-xs font-medium text-secondary transition-colors hover:text-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:outline-primary">
              {item.title}
            </button>
          </li>
        ))}
      </ul>
      <div className="relative min-h-0 w-[24rem] max-w-full flex-1 overflow-hidden rounded-[2.25rem] border-[5px] border-foreground/70 bg-background">
        <span aria-hidden="true" className="absolute left-1/2 top-2 z-10 h-3.5 w-16 -translate-x-1/2 rounded-full bg-foreground/70" />
        <AppTheme spec={spec} className="pt-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={screen.id} className="h-full" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
              <AppScreen spec={spec} screen={screen} onNavigate={setCurrent} />
            </motion.div>
          </AnimatePresence>
        </AppTheme>
      </div>
      {screen.purpose && <p className="max-w-sm text-center text-xs text-secondary">{screen.purpose}</p>}
    </div>
  );
}

/** The diagram, plus the write-up: summary, the selected part, and the trade-offs. */
function ArchPreview({ spec }) {
  const [selected, setSelected] = useState(null);
  const node = spec.nodes.find((item) => item.id === selected);
  return (
    <div className="h-full overflow-y-auto">
      <div className="overflow-x-auto border-b border-border bg-white p-4">
        <ArchDiagram spec={spec} selected={selected} onSelect={setSelected} />
      </div>
      <div className="grid gap-6 p-5 md:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold">{spec.system.name}</h2>
          {spec.system.summary && <p className="mt-2 text-sm leading-6 text-secondary">{spec.system.summary}</p>}
          <div aria-live="polite" className="mt-4 rounded-2xl border border-border p-4">
            {node ? (
              <>
                <p className="text-sm font-semibold">{node.label}</p>
                {node.tech && <p className="text-xs text-primary">{node.tech}</p>}
                {node.description && <p className="mt-2 text-sm leading-6 text-secondary">{node.description}</p>}
              </>
            ) : (
              <p className="text-sm text-secondary">Click any part of the diagram to see what it does and how it connects.</p>
            )}
          </div>
        </section>
        {spec.notes.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-secondary">Decisions and trade-offs</h2>
            <ul className="mt-3 space-y-3">
              {spec.notes.map((note) => (
                <li key={note.title} className="rounded-2xl border border-border p-4">
                  <p className="text-sm font-semibold">{note.title}</p>
                  <p className="mt-1 text-sm leading-6 text-secondary">{note.body}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

/** The project's single HTML page in a sandboxed frame: scripts run, but it cannot reach this site. */
function HtmlFrame({ spec, width, height, scale, name }) {
  const themes = useThemes();
  // Errors belong to the page that reported them, so a rebuilt page starts clean.
  const [failed, setFailed] = useState({ page: "", ids: [] });
  const frameRef = useRef(null);
  const page = useMemo(() => (themes ? buildHtml(spec, themes[spec.style.accent] ?? themes.green) : ""), [spec, themes]);
  const pageRef = useRef(page);
  useEffect(() => {
    pageRef.current = page;
  }, [page]);
  useEffect(() => {
    const onMessage = (event) => {
      if (event.source !== frameRef.current?.contentWindow || event.data?.type !== "studio-error") return;
      const current = pageRef.current;
      setFailed((value) => {
        const ids = value.page === current ? value.ids : [];
        return ids.includes(event.data.id) ? value : { page: current, ids: [...ids, event.data.id] };
      });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  const names = (failed.page === page ? failed.ids : []).map((id) => spec.sections.find((item) => item.id === id)?.name).filter(Boolean);
  return (
    <div className="relative h-full overflow-hidden">
      {page && (
        <iframe
          ref={frameRef}
          title={`${name || "Project"} preview`}
          sandbox="allow-scripts"
          srcDoc={page}
          className="block origin-top-left border-0 bg-background"
          style={{ width, height, transform: `scale(${scale})` }}
        />
      )}
      {names.length > 0 && (
        <p role="status" className="absolute inset-x-3 bottom-3 rounded-xl border border-red-500/40 bg-background/95 px-3 py-2 text-xs text-foreground shadow-lg">
          {names.join(", ")} could not render. Ask in chat, e.g. &ldquo;Fix the {names[0]} section&rdquo;.
        </p>
      )}
    </div>
  );
}

/** The whole page as one HTML file, as it downloads. */
function HtmlCode({ spec }) {
  const themes = useThemes();
  const page = useMemo(() => (themes ? buildHtml(spec, themes[spec.style.accent] ?? themes.green) : ""), [spec, themes]);
  return <CodeBlock code={page || "Loading…"} language="html" filename="index.html" showLineNumbers copyable maxHeight="100%" className="min-h-0 flex-1" />;
}

function useThemes() {
  const [themes, setThemes] = useState(null);
  useEffect(() => {
    let live = true;
    loadThemes().then((value) => live && setThemes(value));
    return () => {
      live = false;
    };
  }, []);
  return themes;
}

/** Right side: the view switch, then the project in its frame (browser, phone or canvas). */
export function PreviewStage({ spec, kind, name, building, stage, busy, flash, progress }) {
  const [chosenDevice, setDevice] = useState("desktop");
  const [view, setView] = useState("preview");
  const info = KIND_INFO[kind];
  const html = spec?.format === "html";
  const htmlApp = html && kind === "app";
  // An app is previewed on a phone or a tablet only.
  const device = htmlApp && chosenDevice === "desktop" ? "mobile" : chosenDevice;
  const site = kind === "site" || htmlApp;
  const phone = site && device === "mobile";
  const tablet = site && device === "tablet";
  const ready = spec && !building;
  const [stageRef, area] = useSize();
  const { width: deviceWidth, height: deviceHeight } = DEVICES[device];
  const bezel = phone || tablet ? 10 : 2; // the frame's borders, both sides together
  const chrome = phone || tablet ? 24 : 41; // the status bar, or the browser's address bar
  // Fit the whole device screen, width and height, never scaling up. Until measured, full size.
  const scale = site && area.width ? Math.min(1, (area.width - bezel) / deviceWidth, (area.height - bezel - chrome) / deviceHeight) : 1;

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          aria-label="View"
          size="sm"
          value={view}
          onChange={(value) => value && setView(value)}
          disabled={building}
          options={[{ value: "preview", label: "Preview", icon: <Eye size={15} aria-hidden="true" /> }, { value: "plan", label: html ? "Code" : "Plan", icon: <Braces size={15} aria-hidden="true" /> }]}
        />
        {site && (
          <ToggleGroup
            aria-label="Device"
            size="sm"
            value={device}
            onChange={(value) => value && setDevice(value)}
            className="ml-auto"
            options={[
              ...(htmlApp ? [] : [{ value: "desktop", icon: <Monitor size={15} aria-hidden="true" />, ariaLabel: "Desktop" }]),
              { value: "tablet", icon: <Tablet size={15} aria-hidden="true" />, ariaLabel: "Tablet" },
              { value: "mobile", icon: <Smartphone size={15} aria-hidden="true" />, ariaLabel: "Phone" },
            ]}
          />
        )}
      </div>

      {view === "plan" && ready ? (
        html ? <HtmlCode spec={spec} /> : <CodeBlock code={JSON.stringify(spec, null, 2)} language="json" filename={info.file} showLineNumbers copyable maxHeight="100%" className="min-h-0 flex-1" />
      ) : (
        <div ref={stageRef} className={`flex min-h-0 flex-1 justify-center ${site ? "items-center" : ""}`}>
          <motion.div
            layout
            animate={site ? { width: Math.round(deviceWidth * scale) + bezel, height: Math.round(deviceHeight * scale) + bezel + chrome } : { width: "100%", height: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className={`relative flex max-w-full flex-col overflow-hidden ${phone ? "rounded-[2rem] border-[5px] border-foreground/70 bg-background" : tablet ? "rounded-[1.5rem] border-[5px] border-foreground/70 bg-background" : kind === "app" ? "" : "rounded-xl border border-border bg-background"}`}
          >
            {(phone || tablet) && (
              // Device status bar: a notch on the phone, a camera dot on the tablet.
              <div aria-hidden="true" className="flex h-6 shrink-0 items-center justify-center bg-background">
                <span className={phone ? "h-3.5 w-16 rounded-full bg-foreground/70" : "size-2 rounded-full bg-foreground/40"} />
              </div>
            )}
            {site && device === "desktop" && (
              <div className="flex h-[41px] shrink-0 items-center gap-2 border-b border-border bg-foreground/5 px-4" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-red-400/80" />
                <span className="size-2.5 rounded-full bg-amber-400/80" />
                <span className="size-2.5 rounded-full bg-green-400/80" />
                <span className="ml-3 max-w-xs flex-1 truncate rounded-md bg-background px-3 py-0.5 text-center text-xs text-secondary">{name || "Untitled site"}</span>
                <span className="ml-auto shrink-0 font-mono text-[11px] tabular-nums text-secondary">
                  {deviceWidth}px{scale < 1 ? ` · ${Math.round(scale * 100)}%` : ""}
                </span>
              </div>
            )}
            <div className={`relative min-h-0 flex-1 ${html ? "overflow-hidden" : site ? "overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "overflow-hidden"}`}>
              <AnimatePresence mode="wait">
                {!ready ? (
                  <motion.div key="blueprint" className="h-full" exit={{ opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.4 }}>
                    <Blueprint kind={kind} stage={stage} name={name} />
                  </motion.div>
                ) : (
                  <motion.div key="project" className="h-full" initial={{ opacity: 0, scale: 0.98, filter: "blur(6px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 0.6 }}>
                    {html ? (
                      <HtmlFrame spec={spec} width={deviceWidth} height={deviceHeight} scale={scale} name={name} />
                    ) : kind === "app" ? (
                      <AppPreview spec={spec} />
                    ) : kind === "architecture" ? (
                      <ArchPreview spec={spec} />
                    ) : (
                      // zoom (not transform) keeps the scroll height right, so the page scrolls to its real end.
                      <div style={{ width: deviceWidth, zoom: scale }}>
                        <Site spec={spec} />
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* HTML builds land section by section, so the page stays visible under a small status pill. */}
            {busy && html && (
              <span className="pointer-events-none absolute left-1/2 top-4 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-background/95 px-4 py-2 text-xs font-medium text-foreground shadow-lg">
                <Wand2 size={14} aria-hidden="true" className="text-primary motion-safe:animate-pulse" /> {progress || `Updating your ${info.noun}`}
              </span>
            )}
            {busy && !html && (
              <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit] bg-background/30">
                <motion.div className="absolute inset-x-0 h-40 bg-gradient-to-b from-transparent via-primary/25 to-transparent" initial={{ top: "-25%" }} animate={{ top: "110%" }} transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }} />
                <span className="absolute left-1/2 top-6 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground">
                  <Wand2 size={14} aria-hidden="true" className="text-primary motion-safe:animate-pulse" /> Updating your {info.noun}
                </span>
              </div>
            )}
            {/* A ring flashes once when a change lands, so the eye knows where to look. */}
            {flash > 0 && <motion.span key={flash} aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 rounded-[inherit] ring-4 ring-inset ring-primary" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.2 }} />}
          </motion.div>
        </div>
      )}
    </div>
  );
}
