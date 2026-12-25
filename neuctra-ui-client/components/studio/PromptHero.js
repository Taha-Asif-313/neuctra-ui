"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button, ChatMessage, Input, MessageList, Textarea } from "@neuctra/ui";
import { Activity, ArrowUp, ChevronDown, Dumbbell, Globe, GraduationCap, Hammer, Leaf, MessageCircle, Network, Pencil, PawPrint, Lightbulb, Receipt, Scissors, ShoppingBag, SkipForward, Smartphone, Stethoscope, Utensils, Wallet, Wand2 } from "lucide-react";
import ShinyText from "@/components/ShinyText";
import FormError from "@/components/account/FormError";
import { OptionsDrawer } from "@/components/studio/StudioControls";
import { studioCall } from "@/lib/studio/pipeline";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { useLiteEffects } from "@/lib/use-lite-effects";
import { useThemeColor } from "@/lib/use-theme-color";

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
const KIND_STEP = { label: "Type", ask: () => "Hi, I'm Studio. I'll ask you a few questions, show you a plan, then build it with Neuctra UI. What are we making today?", kind: true, fields: [] };
const FLOWS = {
  site: [
    { label: "Name", ask: () => "Great, a website. What's the business called?", fields: [{ name: "name", label: "Business name", max: 60, autoComplete: "organization" }], required: true },
    { label: "Offer", ask: (b) => `Nice. What does ${b.name} offer, and why do customers choose you over others?`, fields: [{ name: "offer", label: "What you offer and why customers choose you", max: 1200, long: true }], required: true, options: SITE_STARTERS, fillOnly: true, title: "Start from an example" },
    { label: "Contact", ask: () => "Last one: how should customers reach you? Skip anything you don't want on the site.", fields: [{ name: "phone", label: "Phone", type: "tel", max: 40 }, { name: "email", label: "Email", type: "email", max: 120 }, { name: "location", label: "Address or area served", max: 160 }] },
  ],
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
  site: (name) => `That's all I need. I'll plan ${name}'s page myself: the sections, the look, and the Neuctra UI components each one uses. You'll see the plan first, then one click builds the whole site, using only what you told me: no fake reviews, prices or numbers.`,
  app: (name) => `That's all I need. I'll plan ${name}'s screens, the look, and the Neuctra UI components on each. You'll see the plan first, then one click builds every screen.`,
  architecture: (name) => `That's everything. I'll draw ${name}'s system with only the parts it needs at your scale, and explain the trade-offs.`,
};
const kindLabel = (kind) => KINDS.find((item) => item.value === kind)?.label;
const answerOf = (step, brief) => (step.kind ? kindLabel(brief.kind) || "" : step.fields.map((field) => brief[field.name]?.trim()).filter(Boolean).join(" · "));
// The AI's follow-up questions, as steps like the fixed ones.
const followUpSteps = (questions) =>
  questions.map((item, index) => ({ label: `More ${index + 1}`, ask: () => item.question, extra: item.question, fields: [{ name: `x_more${index}`, label: "Your answer", max: 300 }], options: item.options, multi: item.multi }));

/** The brief as the server takes it: the named fields, plus every extra answer as a question/answer pair. */
export function briefForServer(brief, questions = []) {
  const steps = [...FLOWS[brief.kind || "site"], ...followUpSteps(questions)];
  const extras = steps.filter((step) => step.extra && brief[step.fields[0].name]?.trim()).map((step) => ({ q: step.extra, a: brief[step.fields[0].name].trim() }));
  const fields = Object.fromEntries(Object.entries(brief).filter(([key]) => !key.startsWith("x_")));
  return { ...fields, extras };
}

const Agent = ({ children }) => (
  <ChatMessage
    role="assistant"
    author="Studio"
    avatar={
      <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 text-primary-foreground shadow-lg shadow-primary/30">
        <Wand2 size={15} aria-hidden="true" />
      </span>
    }
  >
    {children}
  </ChatMessage>
);

/** A new project, briefed as a chat: the kind first, then one question at a time (options in a drawer), then the AI's follow-ups. */
export default function PromptHero({ brief, onChange, onSubmit, error, usedUp, ownKey }) {
  const still = useLiteEffects();
  const primary = useThemeColor("--primary", "#00c214");
  const foreground = useThemeColor("--foreground", "#fafafa");
  const [questions, setQuestions] = useState(null); // the AI's follow-ups: null until asked
  const [asking, setAsking] = useState(false);
  const fixed = [KIND_STEP, ...FLOWS[brief.kind || "site"]];
  const steps = [...fixed, ...followUpSteps(questions ?? [])];
  const REVIEW = steps.length;
  // Back from a failed build, the answers are there: go straight to the review.
  const [step, setStep] = useState(brief.kind && brief.name.trim() && brief.offer.trim() ? REVIEW : 0);
  const [reached, setReached] = useState(step);
  const [editing, setEditing] = useState(false);
  // Each question with options opens its drawer; closing it (to type instead) lasts for that question only.
  const [closedAt, setClosedAt] = useState(null);
  const formRef = useRef(null);
  const current = steps[step];
  const valueOf = (name) => brief[name] ?? "";
  const canSend = current && (!current.required || current.fields.every((field) => valueOf(field.name).trim()));
  const set = (name, value) => onChange({ ...brief, [name]: value });
  const drawer = Boolean(current?.options) && closedAt !== step && !asking;
  const setDrawer = (open) => setClosedAt(open ? null : step);
  const picked = current?.multi ? valueOf(current.fields[0].name).split(", ").filter(Boolean) : [];

  const focusInput = () => requestAnimationFrame(() => formRef.current?.querySelector("input, textarea")?.focus());
  const goTo = (next) => {
    setEditing(false);
    setStep(next);
    setReached((value) => Math.max(value, next));
  };
  // After the last fixed question, ask the AI once for follow-ups (free). If that fails, carry on without.
  const advance = async (draft = brief) => {
    if (editing) return goTo(REVIEW);
    const next = step + 1;
    // Websites and apps skip follow-ups: the AI plans the rest itself.
    if (next === fixed.length && questions === null && draft.kind === "architecture") {
      setAsking(true);
      try {
        const { questions: more } = await studioCall("/studio/questions", { kind: draft.kind, brief: briefForServer(draft) });
        setQuestions(more);
      } catch {
        setQuestions([]);
      } finally {
        setAsking(false);
      }
    }
    goTo(next);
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
  const edit = (index) => {
    setEditing(reached === REVIEW);
    setStep(index);
  };
  // A different kind asks different questions, so the flow restarts after the type.
  const pickKind = (kind) => {
    if (kind === brief.kind) return advance();
    onChange({ ...brief, kind });
    setQuestions(null);
    setEditing(false);
    setStep(1);
    setReached(1);
  };
  const cost = ownKey ? "your AI key" : "1 credit";

  return (
    <div className="relative isolate flex min-h-0 flex-1 flex-col items-center px-3 pb-3 pt-4 sm:px-4 sm:pt-6">
      {/* Aurora (Aceternity) in the theme colour, and a faint grid; decoration only. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {!still && <div className="aurora-layer [mask-image:radial-gradient(ellipse_at_50%_0%,black_10%,transparent_60%)]" />}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:56px_56px] opacity-40 [mask-image:radial-gradient(ellipse_at_50%_20%,black_20%,transparent_70%)]" />
      </div>

      <div className="flex w-full max-w-3xl shrink-0 flex-col items-center gap-3 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          What are we <ShinyText text="building today?" className="-mb-[0.2em] pb-[0.2em]" color={primary} shineColor={foreground} speed={3} trigger={still ? "hover" : "loop"} />
        </h1>
        <div className="w-full" aria-label="Brief progress">
          <div className="flex items-center justify-between text-xs text-secondary">
            <span>{current ? `Question ${step + 1} of ${steps.length}${questions === null && step > 0 && brief.kind === "architecture" ? "+" : ""} · ${current.label}` : "Ready to plan"}</span>
            <span className="tabular-nums">{Math.round((Math.min(step, REVIEW) / REVIEW) * 100)}%</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/10" role="progressbar" aria-valuemin={0} aria-valuemax={REVIEW} aria-valuenow={Math.min(step, REVIEW)} aria-label="Questions answered">
            <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${(Math.min(step, REVIEW) / REVIEW) * 100}%` }} transition={{ type: "spring", stiffness: 200, damping: 30 }} />
          </div>
        </div>
      </div>

      <div className="relative mt-4 flex min-h-0 w-full max-w-3xl flex-1 flex-col rounded-3xl border border-border bg-background/80 shadow-2xl shadow-primary/10 backdrop-blur">
        <GlowingEffect disabled={still} glow proximity={80} spread={40} inactiveZone={0.01} borderWidth={2} />

        {/* Only the thread scrolls; the question box stays in view. */}
        <MessageList ariaLabel="Brief conversation" className="relative min-h-0 flex-1 gap-4 overflow-y-auto rounded-none border-0 bg-transparent p-4 sm:p-5">
          {steps.slice(0, Math.min(step, reached)).map((item, index) => (
            <div key={item.label} className="space-y-4">
              <Agent>
                <p className="text-sm leading-6">{item.ask(brief)}</p>
              </Agent>
              <ChatMessage
                role="user"
                author="You"
                actions={
                  <Button variant="ghost" size="xs" onClick={() => edit(index)} iconBefore={<Pencil size={12} aria-hidden="true" />} aria-label={`Edit ${item.label}`}>
                    Edit
                  </Button>
                }
              >
                <p className={`line-clamp-4 whitespace-pre-line text-sm leading-6 ${answerOf(item, brief) ? "" : "italic opacity-70"}`}>{answerOf(item, brief) || "Skipped"}</p>
              </ChatMessage>
            </div>
          ))}

          <motion.div key={`${step}-${asking}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} aria-live="polite">
            <Agent>
              {asking ? (
                <p className="text-sm leading-6 motion-safe:animate-pulse">Reading your answers to see what else I should ask…</p>
              ) : current ? (
                <TextGenerateEffect words={current.ask(brief)} className="text-sm leading-6" />
              ) : (
                <div className="space-y-3">
                  <TextGenerateEffect words={BUILD_COPY[brief.kind](brief.name)} className="text-sm leading-6" />
                  <Button size="lg" onClick={() => onSubmit(briefForServer(brief, questions ?? []))} disabled={usedUp && !ownKey} iconBefore={<Wand2 size={18} aria-hidden="true" />}>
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
            {KINDS.map(({ value, label, Icon, hint }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={brief.kind === value}
                onClick={() => pickKind(value)}
                className="group flex items-start gap-3 rounded-2xl border border-border p-3 text-left transition-colors hover:border-primary aria-checked:border-primary aria-checked:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon size={19} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground">{label}</span>
                  <span className="block text-xs leading-5 text-secondary">{hint}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {current && !current.kind && (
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
                    placeholder: current.options ? `Pick an option or type your own…` : field.placeholder || field.label,
                    value: valueOf(field.name),
                    onChange: (event) => set(field.name, event.target.value),
                    maxLength: field.max,
                    autoFocus: index === 0 && !current.options,
                  };
                  return field.long ? (
                    <Textarea key={field.name} {...shared} minRows={2} maxRows={5} required onKeyDown={(event) => event.key === "Enter" && !event.shiftKey && send(event)} />
                  ) : (
                    <Input key={field.name} {...shared} type={field.type} autoComplete={field.autoComplete} required={current.required} />
                  );
                })}
              </div>
              {!current.required && (
                <Button type="button" variant="ghost" onClick={skip} disabled={asking} iconBefore={<SkipForward size={16} aria-hidden="true" />}>
                  <span className="hidden sm:inline">Skip</span>
                  <span className="sr-only sm:hidden">Skip</span>
                </Button>
              )}
              <Button type="submit" variant={canSend ? "default" : "secondary"} disabled={!canSend || asking} loading={asking} aria-label="Send answer" title="Send (Enter)" iconBefore={<ArrowUp size={16} aria-hidden="true" />} className="rounded-full opacity-100" />
            </div>
            <p className="mt-1.5 px-1 text-[11px] text-secondary">
              Enter to send{current.fields[0].long ? " · Shift+Enter for a new line" : ""}
              {!current.required && " · optional"}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
