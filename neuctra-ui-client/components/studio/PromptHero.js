"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button, ChatMessage, Input, MessageList, Textarea } from "@neuctra/ui";
import { Activity, ArrowUp, ChevronDown, Dumbbell, Globe, GraduationCap, Hammer, Leaf, MessageCircle, Network, Pencil, PawPrint, Lightbulb, Receipt, Scissors, ShoppingBag, SkipForward, Smartphone, Stethoscope, Utensils, Wallet, Wand2 } from "lucide-react";
import FormError from "@/components/account/FormError";
import { OptionsDrawer } from "@/components/studio/StudioControls";
import Sketch from "@/components/studio/Sketch";
import TemplatePicker from "@/components/studio/TemplatePicker";
import { useMotionStill } from "@/components/patterns/MotionPreference";
import { useLoopingStages } from "@/components/patterns/useLoopingStages";
import { useLiteEffects } from "@/lib/use-lite-effects";
import { siteSteps } from "@/lib/studio/interview";
import { studioCall } from "@/lib/studio/pipeline";
import { suggestTemplates } from "@/lib/studio/templates";
import { BorderTrace } from "@/components/ui/border-trace";
import { Starfield } from "@/components/ui/starfield";
import { TextFlip } from "@/components/ui/text-flip";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";

// Starters only fill the answer box: examples to edit, never content we publish for the user.
const starters = (items) => items.map(({ Icon, label, text }) => ({ label, description: text, Icon, text }));
const SITE_STARTERS = starters([
  { Icon: Stethoscope, label: "Dental clinic", text: "A family dental clinic offering check-ups, hygiene, whitening and emergency appointments. We are known for being gentle with nervous patients and explaining every step before we start." },
  { Icon: PawPrint, label: "Dog groomer", text: "A mobile dog grooming van. We come to your door and groom one dog at a time, so there are no cages and no waiting around with other dogs." },
  { Icon: Utensils, label: "Bakery", text: "A neighbourhood bakery. Sourdough and pastries baked overnight, and celebration cakes made to order." },
  { Icon: Hammer, label: "Electrician", text: "A local electrician doing rewiring, fuse box upgrades, lighting and EV charger installs. We turn up when we say and leave the place tidy." },
  { Icon: Scissors, label: "Hair salon", text: "A small hair salon for cuts, colour and blow-dries. Every appointment starts with a proper consultation." },
]);
const APP_STARTERS = starters([
  { Icon: PawPrint, label: "Dog walking", text: "An app where dog owners book trusted local walkers, track the walk live and get a photo update when it ends." },
  { Icon: Dumbbell, label: "Gym classes", text: "An app for a gym's members to browse the class timetable, book a spot, join the waitlist and see their visit history." },
  { Icon: Utensils, label: "Recipe planner", text: "An app that plans a week of dinners from what's in your fridge and turns it into a shopping list." },
  { Icon: Leaf, label: "Plant care", text: "An app that reminds you when to water and feed each houseplant, with care tips for every plant you add." },
  { Icon: Wallet, label: "Shared expenses", text: "An app for flatmates and friends to log shared costs, split them fairly and settle up." },
]);
const ARCH_STARTERS = starters([
  { Icon: ShoppingBag, label: "Delivery marketplace", text: "A food delivery marketplace: customers order from local restaurants, restaurants accept and prepare orders, couriers pick up and deliver with live tracking." },
  { Icon: Receipt, label: "SaaS invoicing", text: "A SaaS tool for freelancers to create invoices, send them by email, take card payments and see who has paid." },
  { Icon: MessageCircle, label: "Chat app", text: "A team chat app with channels, direct messages, file sharing, search and push notifications on mobile." },
  { Icon: GraduationCap, label: "Course platform", text: "An online course platform: teachers upload video lessons and quizzes, students enrol, pay, watch and track progress." },
  { Icon: Activity, label: "IoT dashboard", text: "A dashboard for thousands of temperature sensors in warehouses, with live charts and alerts when a reading goes out of range." },
]);

export const KINDS = [
  { value: "site", label: "Website", Icon: Globe, hint: "A business website, built with Neuctra UI" },
  { value: "app", label: "Mobile app", Icon: Smartphone, hint: "App screens you can tap through" },
  { value: "architecture", label: "System design", Icon: Network, hint: "A system diagram with the trade-offs" },
];

// One question per step. `fields` are the brief keys it fills; `required` steps cannot be skipped.
// `options` open in the drawer above the input: a pick fills the first field (and moves on,
// unless `fillOnly`); `multi` picks several. `extra` steps reach the AI as question/answer pairs.
// Besides the answers, the brief keeps x_seen (labels of the steps done), x_questions (the AI's
// follow-ups, undefined until asked) and x_best (the template ids it picked), so going back loses nothing.
const KIND_STEP = { label: "Type", ask: () => "Hi, I'm Studio. I'll ask you a few questions, show you a plan, then build it with Neuctra UI. What are we making today?", kind: true, fields: [] };
// Shown as cards, after every question is answered.
const TEMPLATE_STEP = { label: "Template", ask: (b) => `Now the look. These templates suit ${b.name}. Pick one and I'll write all its words from your answers, or let me design the page from scratch.`, templates: true, fields: [{ name: "x_template", label: "Template" }], required: true };
const FLOWS = {
  app: [
    { label: "Name", ask: () => "Great, a mobile app. What's it called? A working name is fine.", fields: [{ name: "name", label: "App name", max: 40 }], required: true },
    { label: "Idea", ask: (b) => `What does ${b.name} do, and what problem does it solve?`, fields: [{ name: "offer", label: "What the app does", max: 1200, long: true }], required: true, options: APP_STARTERS, fillOnly: true, title: "Start from an example" },
  ],
  architecture: [
    { label: "Name", ask: () => "Great, a system design. What's the product called?", fields: [{ name: "name", label: "Product name", max: 60 }], required: true },
    { label: "Product", ask: (b) => `What does ${b.name} do? Describe the main things users do with it.`, fields: [{ name: "offer", label: "What the product does", max: 1200, long: true }], required: true, options: ARCH_STARTERS, fillOnly: true, title: "Start from an example" },
    { label: "Scale", ask: () => "How many users or how much traffic do you expect?", fields: [{ name: "scale", label: "Expected scale", max: 300 }], options: ["A first version, a few hundred users", "About 10,000 daily users", "Millions of requests a day", "Spiky traffic around events"] },
    { label: "Real-time", ask: () => "Does anything need to happen in real time? Pick all that apply.", extra: "Real-time needs", fields: [{ name: "x_realtime", label: "Real-time needs", max: 200 }], options: ["Live updates on screen", "Chat", "Push notifications", "Background jobs and queues", "Nothing real-time"], multi: true },
    { label: "Accounts", ask: () => "How do users sign in?", extra: "Sign-in", fields: [{ name: "x_auth", label: "Sign-in", max: 120 }], options: ["Email and password", "Google or social login", "Company single sign-on", "No accounts"], multi: true },
    { label: "Stack", ask: () => "Any technologies you want to use or must use?", fields: [{ name: "stack", label: "Preferred technologies", max: 300 }], options: ["Next.js + Postgres", "Node.js + MongoDB", "Python + AWS", "Serverless on Vercel", "Flutter + Firebase"] },
    { label: "Services", ask: () => "Last one: any third-party services or hard limits? Payments, email, maps, compliance, budget…", fields: [{ name: "integrations", label: "Integrations", max: 400, placeholder: "Stripe, SendGrid, Google Maps…" }, { name: "constraints", label: "Constraints", max: 400, placeholder: "GDPR, small budget, EU hosting…" }] },
  ],
};
const BUILD_COPY = {
  site: (name) => `That's all I need. I'll plan ${name}'s page around what you want it to bring you. You'll see the plan first, then one click builds the whole site, using only what you told me: no fake reviews, prices or numbers.`,
  app: (name) => `That's all I need. I'll plan ${name}'s screens, the look, and the Neuctra UI components on each. You'll see the plan first, then one click builds every screen.`,
  architecture: (name) => `That's everything. I'll draw ${name}'s system with only the parts it needs at your scale, and explain the trade-offs.`,
};
const OWN = "own"; // no template: the AI plans the page itself
/** The fixed questions for this brief: the kind, then its own. A website's depend on its goal. */
const fixedSteps = (brief) => [KIND_STEP, ...(brief.kind === "site" ? siteSteps(brief, SITE_STARTERS) : FLOWS[brief.kind] ?? [])];
const allSteps = (brief) => [...fixedSteps(brief), ...followUpSteps(brief.x_questions ?? []), ...(["site", "app"].includes(brief.kind) ? [TEMPLATE_STEP] : [])];
/** The first question not done yet, or the review after the last one. */
const nextStep = (brief) => {
  const steps = allSteps(brief);
  const index = steps.findIndex((step) => !brief.x_seen?.includes(step.label));
  return index < 0 ? steps.length : index;
};
const kindLabel = (kind) => KINDS.find((item) => item.value === kind)?.label;
const answerOf = (step, brief, templates) => (step.templates ? templates.find((item) => item.id === brief.x_template)?.title ?? "Design it for me" : step.kind ? kindLabel(brief.kind) || "" : step.fields.map((field) => brief[field.name]?.trim()).filter(Boolean).join(" · "));
// The AI's follow-up questions, as steps like the fixed ones.
const followUpSteps = (questions) =>
  questions.map((item, index) => ({ label: `More ${index + 1}`, ask: () => item.question, extra: item.question, fields: [{ name: `x_more${index}`, label: "Your answer", max: 300 }], options: item.options, multi: item.multi }));

/** The brief as the server takes it: the named fields, plus every extra answer as a question/answer pair. */
function briefForServer(brief) {
  const extras = allSteps(brief).filter((step) => step.extra && brief[step.fields[0].name]?.trim()).map((step) => ({ q: step.extra, a: brief[step.fields[0].name].trim() }));
  const fields = Object.fromEntries(Object.entries(brief).filter(([key]) => !key.startsWith("x_")));
  return { ...fields, extras };
}

/** The answers so far, as words for the blocks of the sketch. */
export function sketchWords(brief, kind) {
  const said = (...names) => names.map((name) => brief[name]?.trim()).filter(Boolean).join(" · ");
  const words = { brand: said("name") };
  if (kind === "architecture") return { ...words, title: said("scale"), text: said("x_auth"), button: said("stack"), photo: said("x_realtime"), foot: said("integrations") };
  return { ...words, title: said("offer").split(/[.!?\n]/)[0], ...(kind === "site" && { foot: said("phone", "email", "location") }) };
}

const Agent = ({ children }) => (
  <ChatMessage
    role="assistant"
    author="Studio"
    avatar={
      <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Wand2 size={15} aria-hidden="true" />
      </span>
    }
  >
    {children}
  </ChatMessage>
);

/** A new project, briefed as a chat: the kind first, then one question at a time (options in a drawer), then the AI's follow-ups. */
export default function PromptHero({ brief, onChange, onSubmit, error, usedUp, ownKey, templates = [] }) {
  const still = useMotionStill();
  const lite = useLiteEffects();
  const [pointed, setPointed] = useState(null); // the kind under the pointer, shown in the sketch before it is picked
  const { stage: shown } = useLoopingStages({ count: KINDS.length, durationMs: 2600, inView: !brief.kind && !pointed });
  const [asking, setAsking] = useState(false);
  const [wait, setWait] = useState(0); // seconds until the free AI answers
  const steps = allSteps(brief);
  const REVIEW = steps.length;
  // Back from a failed build, the answers are there: go straight to the review.
  const [step, setStep] = useState(() => nextStep(brief));
  // Each question with options opens its drawer; closing it (to type instead) lasts for that question only.
  const [closedAt, setClosedAt] = useState(null);
  const formRef = useRef(null);
  const current = steps[step];
  const sketchKind = (current?.kind && pointed) || brief.kind || KINDS[shown].value;
  const valueOf = (name) => brief[name] ?? "";
  const needed = current?.required ? current.fields.map((field) => field.name) : current?.needs ?? [];
  const canSend = current && needed.every((name) => valueOf(name).trim());
  const offered = templates.filter((template) => template.kind === brief.kind);
  const suggested = brief.kind === "site" ? suggestTemplates(offered, [brief.name, brief.offer, brief.x_services].join(" "), brief.x_best) : [];
  const set = (name, value) => onChange({ ...brief, [name]: value });
  const drawer = Boolean(current?.options) && closedAt !== step && !asking;
  const setDrawer = (open) => setClosedAt(open ? null : step);
  const picked = current?.multi ? valueOf(current.fields[0].name).split(", ").filter(Boolean) : [];

  const focusInput = () => requestAnimationFrame(() => formRef.current?.querySelector("input, textarea")?.focus());
  // Marks this question done and opens the first one that is not: after an edit that is
  // where you were, or a new question the edit brought up.
  const advance = async (draft = brief) => {
    let next = { ...draft, x_seen: [...new Set([...(draft.x_seen ?? []), current.label])] };
    if (current.label === "Business") next.x_best = undefined; // another business, other templates
    // After the last fixed question, ask the AI once for follow-ups and templates (free). If that fails, carry on without.
    if (next.kind !== "app" && !next.x_questions && fixedSteps(next).every((item) => next.x_seen.includes(item.label))) {
      onChange(next);
      setAsking(true);
      try {
        const about = next.kind === "site" ? templates.filter((item) => item.kind === "site").map(({ id, title, text }) => ({ id, about: `${title}. ${text}` })) : [];
        const { questions, templates: best } = await studioCall("/studio/questions", { kind: next.kind, brief: briefForServer(next), templates: about }, { onWait: setWait });
        next = { ...next, x_questions: questions, x_best: best };
      } catch {
        next = { ...next, x_questions: [] };
      } finally {
        setAsking(false);
      }
    }
    onChange(next);
    setStep(nextStep(next));
  };
  const send = (event) => {
    event?.preventDefault();
    if (canSend && !asking) advance();
  };
  const skip = () => {
    const draft = { ...brief, ...Object.fromEntries(current.fields.map((field) => [field.name, ""])) };
    onChange(draft);
    advance(draft);
  };
  const pick = (label) => {
    const name = current.fields[0].name;
    if (current.multi) {
      const next = picked.includes(label) ? picked.filter((item) => item !== label) : [...picked, label];
      return set(name, next.join(", "));
    }
    const option = current.options.find((item) => (item.label ?? item) === label);
    const draft = { ...brief, [name]: option?.text ?? label };
    onChange(draft);
    setDrawer(false);
    if (current.fillOnly) return focusInput();
    advance(draft);
  };
  // A different kind asks different questions, so the flow restarts after the type.
  const pickKind = (kind) => {
    if (kind === brief.kind) return advance();
    const draft = { ...brief, kind, x_template: "", x_questions: undefined, x_best: undefined, x_seen: [KIND_STEP.label] };
    onChange(draft);
    setStep(1);
  };
  const pickTemplate = (id) => {
    const draft = { ...brief, x_template: id };
    onChange(draft);
    advance(draft);
  };
  const cost = ownKey ? "your AI key" : "1 credit";

  return (
    <div className="relative isolate flex min-h-0 flex-1 flex-col items-center px-3 pb-3 pt-4 sm:px-6 sm:pb-6 sm:pt-6">
      <Starfield disabled={lite} />

      <div className="w-full max-w-7xl shrink-0">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          <span className="sr-only">What are we building today?</span>
          <span aria-hidden="true" className="flex flex-wrap gap-x-[0.25em]">Let&apos;s build <TextFlip text={brief.kind ? `your ${kindLabel(brief.kind).toLowerCase()}` : "something new"} className="text-primary" /></span>
        </h1>
        <p className="mt-3 text-xs text-secondary">{!brief.kind ? "First question" : current ? `Question ${step + 1} of ${steps.length}${!brief.x_questions && step > 0 && brief.kind !== "app" ? "+" : ""} · ${current.label}` : "Ready to plan"}</p>
        <div className="mt-1.5 flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={REVIEW} aria-valuenow={Math.min(step, REVIEW)} aria-label="Questions answered">
          {steps.map((item, index) => (
            <span key={item.label} className="h-1 flex-1 overflow-hidden rounded-full bg-border">
              <motion.span className="block h-full origin-left bg-primary" initial={false} animate={{ scaleX: index < step ? 1 : 0 }} transition={{ type: "spring", stiffness: 160, damping: 26 }} />
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex min-h-0 w-full max-w-7xl flex-1 gap-6">
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col rounded-2xl border border-border bg-background [view-transition-name:studio-chat]">
        {asking && !still && <BorderTrace />}

        {/* Only the thread scrolls; the question box stays in view. */}
        <MessageList ariaLabel="Brief conversation" className="relative min-h-0 flex-1 gap-4 overflow-y-auto rounded-none border-0 bg-transparent p-4 sm:p-5">
          {steps.slice(0, step).map((item, index) => (
            <div key={item.label} className="space-y-4">
              <Agent>
                <p className="text-xs leading-5">{item.ask(brief)}</p>
              </Agent>
              <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 240, damping: 24 }}>
              <ChatMessage
                role="user"
                author="You"
                actions={
                  <Button variant="ghost" size="xs" disabled={asking} onClick={() => setStep(index)} iconBefore={<Pencil size={12} aria-hidden="true" />} aria-label={`Edit ${item.label}`}>
                    Edit
                  </Button>
                }
              >
                <p className={`line-clamp-4 whitespace-pre-line text-xs leading-5 ${answerOf(item, brief, templates) ? "" : "italic opacity-70"}`}>{answerOf(item, brief, templates) || "Skipped"}</p>
              </ChatMessage>
              </motion.div>
            </div>
          ))}

          <motion.div key={`${step}-${asking}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 200, damping: 24, delay: step ? 0.15 : 0 }} aria-live="polite">
            <Agent>
              {asking ? (
                <p className="text-xs leading-5 motion-safe:animate-pulse">{wait ? `The free AI is busy. Reading your answers in ${wait}s…` : `Reading your answers to see what else I should ask${brief.kind === "site" ? ", and which templates suit you" : ""}…`}</p>
              ) : current ? (
                <TextGenerateEffect words={current.ask(brief)} filter={false} className="text-xs leading-5" />
              ) : (
                <div className="space-y-3">
                  <TextGenerateEffect words={BUILD_COPY[brief.kind](brief.name)} filter={false} className="text-xs leading-5" />
                  <Button size="sm" className="text-xs" onClick={() => onSubmit(briefForServer(brief))} disabled={usedUp && !ownKey} iconBefore={<Wand2 size={14} aria-hidden="true" />}>
                    {usedUp && !ownKey ? "No credits left this month" : brief.kind === "architecture" ? `Design my system · ${cost}` : `Plan my ${kindLabel(brief.kind).toLowerCase()} · ${cost}`}
                  </Button>
                </div>
              )}
            </Agent>
          </motion.div>
        </MessageList>

        {error && (
          <div className="relative shrink-0 px-4 pb-2">
            <FormError error={error} />
          </div>
        )}

        {current?.kind && (
          <div role="radiogroup" aria-label="What are we making?" className="relative grid shrink-0 gap-2 border-t border-border p-3 sm:grid-cols-3">
            {KINDS.map(({ value, label, Icon, hint }, index) => (
              <motion.button
                key={value}
                type="button"
                role="radio"
                aria-checked={brief.kind === value}
                onClick={() => pickKind(value)}
                onPointerEnter={() => setPointed(value)}
                onPointerLeave={() => setPointed(null)}
                onFocus={() => setPointed(value)}
                onBlur={() => setPointed(null)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 22, delay: 0.25 + index * 0.07 }}
                className="group relative flex items-start gap-3 rounded-2xl border border-border p-3 text-left aria-checked:border-primary aria-checked:bg-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                {/* One outline that slides to the kind under the pointer (Aceternity Card Hover Effect). */}
                {pointed === value && <motion.span layoutId="kind-outline" aria-hidden="true" className="absolute -inset-px rounded-2xl border-2 border-primary" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border text-primary transition-transform duration-300 group-hover:scale-110 group-aria-checked:border-primary-foreground group-aria-checked:text-primary-foreground motion-reduce:transform-none">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-foreground group-aria-checked:text-primary-foreground">{label}</span>
                  <span className="block text-[11px] leading-4 text-secondary group-aria-checked:text-primary-foreground">{hint}</span>
                </span>
              </motion.button>
            ))}
          </div>
        )}

        {current?.templates && !asking && (
          <TemplatePicker templates={offered} suggested={suggested} name={brief.name} value={brief.x_template} onPick={pickTemplate} onOwn={() => pickTemplate(OWN)} />
        )}

        {current && !current.kind && !current.templates && (
          <form ref={formRef} onSubmit={send} noValidate className="relative shrink-0 border-t border-border p-3">
            <AnimatePresence>
              {drawer && (
                <OptionsDrawer
                  key={step}
                  id="brief-options"
                  title={current.title || current.ask(brief)}
                  options={current.options}
                  multi={current.multi}
                  selected={picked}
                  onPick={pick}
                  onDone={() => {
                    setDrawer(false);
                    advance();
                  }}
                  onClose={() => {
                    setDrawer(false);
                    focusInput();
                  }}
                />
              )}
            </AnimatePresence>
            {current.options && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="mb-2"
                aria-expanded={drawer}
                aria-controls="brief-options"
                onClick={() => setDrawer(!drawer)}
                iconBefore={<Lightbulb size={14} aria-hidden="true" />}
                iconAfter={<ChevronDown size={14} aria-hidden="true" className={`transition-transform ${drawer ? "rotate-180" : ""}`} />}
              >
                {current.fillOnly ? "Examples" : "Options"}
              </Button>
            )}
            <div className="flex items-end gap-2">
              <div className={`grid min-w-0 flex-1 gap-2 ${current.fields.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {current.fields.map((field, index) => {
                  const shared = {
                    id: `brief-${field.name}`,
                    name: field.name,
                    label: field.label,
                    labelClassName: "sr-only",
                    placeholder: current.options && !current.label.startsWith("Area") ? "Pick an option or type your own…" : field.placeholder || field.label,
                    value: valueOf(field.name),
                    onChange: (event) => set(field.name, event.target.value),
                    maxLength: field.max,
                    autoFocus: index === 0 && !current.options,
                  };
                  return field.long ? (
                    <Textarea key={field.name} {...shared} className="px-3 py-1.5 text-xs leading-5" minRows={2} maxRows={5} required onKeyDown={(event) => event.key === "Enter" && !event.shiftKey && send(event)} />
                  ) : (
                    <Input size="sm" key={field.name} {...shared} type={field.type} autoComplete={field.autoComplete} required={needed.includes(field.name)} />
                  );
                })}
              </div>
              {!needed.length && (
                <Button type="button" size="sm" className="text-xs" variant="ghost" onClick={skip} disabled={asking} iconBefore={<SkipForward size={14} aria-hidden="true" />}>
                  <span className="hidden sm:inline">Skip</span>
                  <span className="sr-only sm:hidden">Skip</span>
                </Button>
              )}
              <Button type="submit" size="sm" variant={canSend ? "default" : "secondary"} disabled={!canSend || asking} loading={asking} aria-label="Send answer" title="Send (Enter)" iconBefore={<ArrowUp size={16} aria-hidden="true" />} className="rounded-full opacity-100" />
            </div>
            <p className="mt-1.5 px-1 text-[11px] text-secondary">
              Enter to send{current.fields[0].long ? " · Shift+Enter for a new line" : ""}
              {!needed.length && " · optional"}
            </p>
          </form>
        )}
      </div>

        {/* The project takes shape beside the chat as the answers come in. */}
        <div className="hidden w-[38%] shrink-0 flex-col justify-center lg:flex">
          <Sketch kind={sketchKind} words={brief.kind === sketchKind ? sketchWords(brief, sketchKind) : undefined} done={!current} className="w-full [view-transition-name:studio-canvas]" />
          <p className="mt-3 text-center text-xs leading-5 text-secondary">{brief.kind ? "A sketch of your answers. The real design comes with the plan." : "Pick what to make, and watch it take shape here."}</p>
        </div>
      </div>
    </div>
  );
}
