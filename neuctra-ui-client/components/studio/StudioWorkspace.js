"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { flushSync } from "react-dom";
import { Badge, Button, ChatMessage, ResizableHandle, ResizablePanel, ResizablePanelGroup, Spinner, ToggleGroup } from "@neuctra/ui";
import { ArrowLeft, Blocks, Download, MessagesSquare, Palette, Pause, Play, Save, Undo2 } from "lucide-react";
import { ConnectProject } from "@/components/ConnectButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import FormError from "@/components/account/FormError";
import { useMotionPreference } from "@/components/patterns/MotionPreference";
import Logo from "@/components/Logo";
import BuildPanel from "@/components/studio/builder/BuildPanel";
import StartScreen from "@/components/studio/builder/StartScreen";
import { useBuilder, useLibrary } from "@/components/studio/builder/useBuilder";
import PromptHero, { sketchWords } from "@/components/studio/PromptHero";
import { ChatPanel, DesignPanel, EDIT_STAGES, KIND_INFO, PreviewStage, WorkingMessage, useStage } from "@/components/studio/StudioControls";
import { SOLID_TOGGLE } from "@/lib/studio/theme";
import { api } from "@/lib/account-api";
import { AI_CHAT, STUDIOS, blankSpec, fromPage, fromStarter, studioOf } from "@/lib/studio/builder";
import { styleCss } from "@/lib/studio/theme";
import { creditsLeft, hasStudio, isUnlimited, isUsedUp } from "@/lib/limits";
import { downloadProject, kindOf } from "@/lib/studio/download";
import { goalsOf } from "@/lib/studio/interview";
import { matchBlocks, planProject, routeEdit, studioCall, usingOwnKey, writeSections } from "@/lib/studio/pipeline";

const MAX_UNDO = 20;
// Every kind's fields; the server keeps only the ones its kind uses.
const EMPTY_BRIEF = { kind: "", name: "", offer: "", audience: "", location: "", phone: "", email: "", hours: "", style: "", features: "", scale: "", stack: "", integrations: "", constraints: "" };
let nextId = 0;
const message = (role, text, extra) => ({ id: ++nextId, role, text, ...extra });

const partsNoun = (spec) => (spec.kind === "app" ? "screens" : "sections");
const planText = (spec, starter) =>
  starter
    ? `Here's the plan for ${spec.title}: the ${starter.title} template, ${spec.sections.length} ${partsNoun(spec)}. I left out parts that need facts you haven't given me, such as prices or reviews.${starter.photos ? " The photos are samples: change them to your own in Build." : ""} Press Implement and I'll write all the words for you.`
    : `Here's my plan for ${spec.title}: ${spec.sections.length} ${partsNoun(spec)}, in a design made for this business. I use a ready-made Neuctra UI section where one fits and write the rest from scratch. Ask me to change anything, or press Implement to build the whole thing.`;

function readyText(spec) {
  const kind = kindOf(spec);
  if (spec.format === "html") {
    return `${spec.title} is ready: ${spec.sections.length} ${partsNoun(spec)}, in one responsive page.${kind === "app" ? " Tap around the phone to try it." : ""} What should we change?`;
  }
  if (kind === "app") return `${spec.app.name} is ready: ${spec.screens.length} screens (${spec.screens.map((screen) => screen.title).join(", ")}). Tap around the phone to try it. What should we change?`;
  if (kind === "architecture") return `${spec.system.name}'s architecture is ready: ${spec.nodes.length} parts and ${spec.edges.length} connections, with ${spec.notes.length} notes on the trade-offs. Click any part to see what it does. What should we change?`;
  const parts = [`${spec.services.items.length} services`, spec.process.steps.length > 1 && "how you work", spec.faq.items.length && `${spec.faq.items.length} FAQs`].filter(Boolean);
  return `${spec.business.name} is ready. I wrote "${spec.hero.headline}" as the headline, plus ${parts.join(", ")}, using only what you told me. What should we change?`;
}

function CreditsBadge({ credits }) {
  if (!AI_CHAT) return null;
  const left = creditsLeft(credits);
  return <Badge text={isUnlimited(credits.limit) ? "Unlimited credits" : `${left} of ${credits.limit} credits`} variant={left === 0 ? "outline" : "solid"} size="sm" />;
}

function TopBar({ studio, children, onBack }) {
  const { paused, reduced, toggle } = useMotionPreference();
  const label = paused ? "Play animations" : "Pause animations";
  return (
    <header className="[view-transition-name:studio-bar] sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background px-3 sm:gap-3 sm:px-4">
      <Link
        href={STUDIOS[studio].back}
        onClick={onBack}
        className="flex h-9 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-secondary transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span className="hidden sm:inline">{STUDIOS[studio].list}</span>
      </Link>
      <span aria-hidden="true" className="h-6 w-px bg-border" />
      <Logo className="hidden h-3 sm:block" />
      {children}
      {!reduced && (
        <button type="button" onClick={toggle} aria-label={label} title={label} className="flex size-9 shrink-0 items-center justify-center rounded-md text-secondary transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
          {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
        </button>
      )}
    </header>
  );
}

/** One Studio, for websites or for apps. The project to open lives in the address after "#". */
export default function StudioWorkspace({ studio }) {
  const { title, path, back } = STUDIOS[studio];
  const router = useRouter();
  const [phase, setPhase] = useState("loading"); // loading | start | brief | generating | editor | error
  const [route, setRoute] = useState(null);
  // Moves to another step with a view transition: elements that share a view-transition-name in both steps morph into each other.
  const changePhase = (next) => {
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setPhase(next);
    document.startViewTransition(() => flushSync(() => setPhase(next))).ready.catch(() => {}); // skipped (hidden tab, a newer step): the step still changes
  };
  const [site, setSite] = useState(null); // { id?, name, spec }
  const [brief, setBrief] = useState(EMPTY_BRIEF);
  const [credits, setCredits] = useState({ used: 0, limit: 0 });
  const [past, setPast] = useState([]); // earlier specs, for undo
  const [messages, setMessages] = useState([]);
  const [tab, setTab] = useState("chat"); // build | chat | design
  const [flash, setFlash] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [build, setBuild] = useState(null); // { names, index, wait } while sections are being written
  const blocksRef = useRef({}); // section id → its ready-made block, when a template was picked
  const ticketRef = useRef(null); // the plan's ticket: pays for its sections (expires after 30 min)
  const siteRef = useRef(site);
  useEffect(() => {
    siteRef.current = site;
  }, [site]);
  // The kind being built or edited: the brief's while generating, the saved plan's after.
  const kind = site ? kindOf(site.spec) : brief.kind || "site";
  const info = KIND_INFO[kind];
  const buildStage = useStage(phase === "generating", info.stages.length);
  const editStage = useStage(busy, EDIT_STAGES.length, 3000);

  // The site to open lives in the hash: #new or #<siteId>.
  useEffect(() => {
    const read = () => setRoute(window.location.hash.slice(1));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    if (route === null) return;
    if (!route) return router.replace(back);
    let cancelled = false;
    (async () => {
      try {
        const me = await api("/auth/me");
        if (!me.user) return router.replace("/login");
        if (!me.user.isVerified || !hasStudio(me.plan)) return router.replace(back);
        const [{ credits: balance }, loaded] = await Promise.all([api("/studio/credits"), route === "new" ? null : api(`/studio/sites/${route}`)]);
        if (cancelled) return;
        // An app opened from an old link belongs to another Studio.
        if (loaded && studioOf(loaded.site.spec) !== studio) return router.replace(`${STUDIOS[studioOf(loaded.site.spec)].path}#${route}`);
        setCredits(balance);
        setPast([]);
        setDirty(false);
        if (loaded) {
          setSite(loaded.site);
          setMessages([message("assistant", `Welcome back to ${loaded.site.name}. Tell me what to change, or open Build and Design to change it yourself for free.`, { snapshot: loaded.site.spec })]);
          setTab(loaded.site.spec.format === "html" ? "build" : "chat");
          setPhase("editor");
        } else {
          setSite(null);
          setPhase("start");
        }
      } catch (err) {
        if (cancelled) return;
        setError(err.message);
        setPhase("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [back, route, router, studio]);

  const save = useCallback(async (current = siteRef.current) => {
    if (!current) return null;
    setError("");
    setSaving(true);
    try {
      // An assistant that opens the project gets its colours, corners and font as finished CSS.
      const spec = current.spec.format === "html" ? { ...current.spec, css: styleCss(current.spec.style) } : current.spec;
      const body = { name: current.name.trim() || "Untitled site", spec };
      const { site: stored } = current.id ? await api(`/studio/sites/${current.id}`, { method: "PUT", body }) : await api("/studio/sites", { method: "POST", body });
      setSite((value) => ({ ...value, id: stored.id }));
      if (siteRef.current.spec === current.spec && siteRef.current.name === current.name) setDirty(false); // else changed during the save
      setStatus("Saved");
      // A new site gets its own address without reloading the editor.
      if (!current.id) window.history.replaceState(null, "", `${path}#${stored.id}`);
      return stored.id;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setSaving(false);
    }
  }, [path]);

  // Cmd/Ctrl+S saves; leaving with unsaved changes asks first.
  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s" && phase === "editor") {
        event.preventDefault();
        save();
      }
    };
    const onLeave = (event) => {
      if (dirty) event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [dirty, phase, save]);

  // Reads the ref, not a render's copy, so a reply that lands after other changes still applies to the latest site.
  // merge: small changes with the same name in a row (typing, dragging a colour) are one undo step.
  const lastMerge = useRef({ name: null, at: 0 });
  const changeSpec = useCallback((spec, { merge = null } = {}) => {
    const current = siteRef.current;
    const same = merge && lastMerge.current.name === merge && Date.now() - lastMerge.current.at < 1500;
    lastMerge.current = { name: merge, at: Date.now() };
    if (!same) setPast((items) => [...items, current.spec].slice(-MAX_UNDO));
    // Set at once, not after the render: two changes in one moment must both count.
    siteRef.current = { ...current, spec };
    setSite(siteRef.current);
    setDirty(true);
    setStatus("");
  }, []);
  const undo = () => {
    lastMerge.current = { name: null, at: 0 };
    setSite({ ...site, spec: past.at(-1) });
    setPast((items) => items.slice(0, -1));
    setDirty(true);
    setStatus("");
  };
  const [ask, setAsk] = useState(null);
  const confirmLeave = (event) => {
    // A new tab keeps this page, and its changes, open.
    if (!dirty || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const href = event.currentTarget.getAttribute("href");
    setAsk({ title: "Leave without saving?", description: "Your latest changes to this project will be lost.", confirmLabel: "Leave", onConfirm: () => router.push(href) });
  };

  const handMade = site?.spec?.format === "html";
  // Projects the chat made still need it: a system design, or a page with parts not written yet.
  const chat = AI_CHAT || !handMade || site.spec.sections.some((item) => !item.code);
  const [library, retryLibrary] = useLibrary(phase === "start" || phase === "brief" || handMade);
  const templates = library?.starters?.filter((starter) => starter.ai) ?? [];
  const builder = useBuilder({ spec: handMade ? site.spec : null, changeSpec, busy });

  // Building by hand starts from a blank page or a ready-made one, and never uses a credit.
  function startByHand(spec) {
    setSite({ name: spec.title, spec });
    setMessages([message("assistant", "You are building this by hand. Ask me here whenever you want something written, added or changed for you.")]);
    setPast([]);
    setTab("build");
    setDirty(Boolean(spec.style.own) || spec.sections.length > 1);
    changePhase("editor");
  }

  const ownKey = usingOwnKey();
  const onWait = (wait) => setBuild((value) => (value ? { ...value, wait } : value));

  /** Writes the listed sections in turn, showing each as it lands. Returns the final spec. */
  async function runBuild(spec, ticket, jobs) {
    const names = jobs.map((job) => spec.sections.find((item) => item.id === job.id)?.name ?? job.id);
    setBuild({ names: ["Choosing ready-made sections"], index: 0, wait: 0 });
    const matched = await matchBlocks(spec, ticket, jobs, library, { onWait });
    setBuild({ names, index: 0, wait: 0 });
    let done = 0;
    return writeSections(spec, ticket, matched, {
      onWait,
      askPage: builder.ask,
      onStart: () => setBuild({ names, index: done, wait: 0 }),
      onSection: (next) => {
        done += 1;
        setSite((value) => ({ ...value, spec: next }));
        setDirty(true);
      },
    });
  }

  async function generate(payload) {
    setError("");
    const kind = brief.kind || "site";
    if (kind !== "architecture") return generateHtml(kind, payload);
    changePhase("generating");
    try {
      const { spec, credits: balance } = await studioCall("/studio/generate", { brief: payload, kind });
      const created = { name: brief.name, spec };
      setCredits(balance);
      setSite(created);
      setMessages([message("user", brief.offer), message("assistant", readyText(spec), { snapshot: spec })]);
      changePhase("editor");
      save(created); // the credit is spent, so keep the result straight away
    } catch (err) {
      setError(err.message);
      changePhase("brief"); // the brief is kept as typed
    }
  }

  // Websites and apps: the plan (1 credit, or the user's own key), then one call per section.
  async function generateHtml(kind, payload) {
    changePhase("generating");
    let planned;
    const starter = templates.find((item) => item.kind === kind && item.id === brief.x_template);
    try {
      planned = await planProject(kind, payload, { starter, library, goals: goalsOf(brief), onWait: (wait) => setStatus(wait ? `Waiting ${wait}s for the free AI…` : "") });
    } catch (err) {
      setError(err.message);
      changePhase("brief");
      return;
    } finally {
      setStatus("");
    }
    const { spec, ticket, blocks, credits: balance } = planned;
    blocksRef.current = blocks;
    const created = { name: brief.name, spec };
    ticketRef.current = ticket;
    setCredits(balance);
    setSite(created);
    setMessages([message("user", payload.offer), message("assistant", planText(spec, starter), { plan: spec, build: true })]);
    changePhase("editor");
    save(created); // the credit is spent, so keep the plan straight away
  }

  // "Implement": builds every planned section in one go, each showing as it lands.
  async function implement() {
    const spec = siteRef.current.spec;
    setMessages((items) => [...items.map(({ build, ...item }) => item), message("user", `Build the whole ${kindOf(spec) === "app" ? "app" : "site"}`)]);
    setBusy(true);
    try {
      const final = await runBuild(spec, ticketRef.current, spec.sections.filter((item) => !item.code).map((item) => ({ id: item.id, block: blocksRef.current[item.id] })));
      setMessages((items) => [...items, message("assistant", readyText(final), { snapshot: final })]);
      setFlash((value) => value + 1);
      save({ ...siteRef.current, spec: final });
    } catch (err) {
      const missing = siteRef.current.spec.sections.some((item) => !item.code);
      setMessages((items) => [...items, message("assistant", `The build stopped: ${err.message} The finished parts are kept.${missing ? " Press the button to build the rest." : ""}`, { error: true, build: missing })]);
    } finally {
      setBuild(null);
      setBusy(false);
    }
  }

  async function sendEdit(instruction) {
    setMessages((items) => [...items, message("user", instruction)]);
    setBusy(true);
    if (siteRef.current.spec.format === "html") return editHtml(instruction);
    try {
      const result = await studioCall("/studio/edit", { spec: siteRef.current.spec, instruction });
      changeSpec(result.spec);
      setCredits(result.credits);
      setFlash((value) => value + 1);
      setMessages((items) => [...items, message("assistant", "Done. The preview shows the change. Ask for another, or restore an earlier version from this chat.", { snapshot: result.spec })]);
    } catch (err) {
      setMessages((items) => [...items, message("assistant", `That didn't work: ${err.message}`, { error: true })]);
    } finally {
      setBusy(false);
    }
  }

  // A chat change to an HTML project: the AI picks the parts (1 credit), then each is rewritten.
  async function editHtml(instruction) {
    const before = siteRef.current.spec.style;
    try {
      setBuild({ names: ["Reading your request"], index: 0, wait: 0 });
      const { spec, ticket, jobs, credits: balance } = await routeEdit(siteRef.current.spec, instruction, { onWait });
      setCredits(balance);
      changeSpec(spec); // one undo step for the whole change
      const final = jobs.length ? await runBuild(spec, ticket, jobs) : spec;
      setFlash((value) => value + 1);
      const text = jobs.length || JSON.stringify(spec.style) !== JSON.stringify(before) ? "Done. The preview shows the change. Ask for another, or restore an earlier version from this chat." : "I couldn't find anything to change for that. Try naming the section, e.g. \"make the hero headline shorter\".";
      setMessages((items) => [...items, message("assistant", text, { snapshot: final })]);
    } catch (err) {
      setMessages((items) => [...items, message("assistant", `That didn't work: ${err.message}`, { error: true })]);
    } finally {
      setBuild(null);
      setBusy(false);
    }
  }

  if (phase === "loading") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background">
        <Spinner label="Opening Studio" />
      </main>
    );
  }

  if (phase === "error") {
    return (
      <div className="flex min-h-dvh flex-col bg-background text-foreground">
        <TopBar studio={studio} />
        <main className="mx-auto w-full max-w-xl px-4 py-16">
          <FormError error={error} />
        </main>
      </div>
    );
  }

  // A new project starts on black in either theme; the editor follows the site theme.
  if (phase === "start") {
    return (
      <div className="dark flex h-dvh flex-col overflow-hidden bg-background text-foreground [color-scheme:dark]">
        <TopBar studio={studio}>
          <span className="truncate text-sm font-medium">{title}</span>
          <span className="ml-auto"><CreditsBadge credits={credits} /></span>
        </TopBar>
        <main className="flex min-h-0 flex-1 flex-col">
          <StartScreen
            studio={studio}
            library={library}
            retry={retryLibrary}
            onAI={() => changePhase("brief")}
            onBuild={(kind) => startByHand(blankSpec(kind))}
            onPage={(page, item) => startByHand(fromPage(page, item))}
            onStarter={(starter) => startByHand({ ...fromStarter(starter, library), title: `My ${starter.title.toLowerCase()}` })}
          />
        </main>
      </div>
    );
  }

  if (phase === "brief") {
    return (
        <div className="dark flex h-dvh flex-col overflow-hidden bg-background text-foreground [color-scheme:dark]">
          <TopBar studio={studio}>
            <span className="truncate text-sm font-medium">New project</span>
            <span className="ml-auto">
              <CreditsBadge credits={credits} />
            </span>
          </TopBar>
          <main className="flex min-h-0 flex-1 flex-col">
            <PromptHero brief={brief} onChange={setBrief} onSubmit={generate} error={error} usedUp={isUsedUp(credits)} ownKey={ownKey} templates={templates} />
          </main>
        </div>
    );
  }

  const building = phase === "generating";
  const buildTitle = build ? (build.wait ? `Waiting ${build.wait}s for the free AI, then ${build.names[build.index] ?? "the next part"}…` : `Building ${build.names[build.index] ?? ""} (${Math.min(build.index + 1, build.names.length)} of ${build.names.length})…`) : "";
  const name = building ? brief.name : site.name;

  return (
      <div className="flex min-h-dvh flex-col bg-background text-foreground lg:h-dvh">
        <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
        <TopBar studio={studio} onBack={building ? undefined : confirmLeave}>
          {building ? (
            <span className="truncate text-sm font-medium">Building {brief.name || `your ${info.noun}`}…</span>
          ) : (
            <>
              <label htmlFor="site-name" className="sr-only">Site name</label>
              <input
                id="site-name"
                value={site.name}
                maxLength={80}
                onChange={(event) => {
                  // Hand-made pages take their page title from the name.
                  setSite({ ...site, name: event.target.value, ...(handMade && { spec: { ...site.spec, title: event.target.value.trim() || "Untitled" } }) });
                  setDirty(true);
                  setStatus("");
                }}
                className="h-9 min-w-0 max-w-64 flex-1 rounded-md bg-transparent px-2 text-sm font-semibold hover:bg-muted focus:bg-muted focus:outline-2 focus:outline-primary"
              />
              <span aria-live="polite" className="hidden whitespace-nowrap text-xs text-secondary md:inline">
                {saving ? "Saving…" : dirty ? "Unsaved changes" : status}
              </span>
            </>
          )}
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden sm:inline">
              <CreditsBadge credits={credits} />
            </span>
            {!building && (
              <>
                <Button variant="ghost" size="sm" onClick={undo} disabled={!past.length || busy} aria-label="Undo" title="Undo" iconBefore={<Undo2 size={16} aria-hidden="true" />} />
                <Button variant="outline" size="sm" className="text-xs max-sm:px-2.5!" aria-label="Download" onClick={() => downloadProject(site.spec)} iconBefore={<Download size={14} aria-hidden="true" />}>
                  <span className="hidden sm:inline">Download</span>
                </Button>
                <ConnectProject item={site} onSave={() => (dirty || !site.id ? save() : site.id)} />
                <Button size="sm" className="text-xs max-sm:px-2.5!" aria-label="Save" onClick={() => save()} loading={saving} loadingText="Saving" disabled={!dirty && Boolean(site.id)} iconBefore={<Save size={14} aria-hidden="true" />} title="Save (Ctrl+S)">
                  <span className="hidden sm:inline">Save</span>
                </Button>
              </>
            )}
          </div>
        </TopBar>

        {/* Resizable on desktop; below lg the panels stack in normal page flow with the preview first. */}
        <ResizablePanelGroup className="min-h-0 flex-1 max-lg:h-auto max-lg:flex-col max-lg:overflow-visible">
          <ResizablePanel defaultSize={30} minSize={22} maxSize={55} className="max-lg:order-2 max-lg:flex-none! max-lg:overflow-visible">
          <aside aria-label="Studio assistant" className="[view-transition-name:studio-chat] flex h-full min-h-[28rem] flex-col border-t border-border bg-background lg:min-h-0 lg:border-t-0">
            <div className="shrink-0 border-b border-border p-3">
              <ToggleGroup
                itemClassName={SOLID_TOGGLE}
                aria-label="Panel"
                size="sm"
                fullWidth
                value={tab}
                onChange={(value) => value && setTab(value)}
                disabled={building}
                options={[...(handMade ? [{ value: "build", label: "Build", icon: <Blocks size={15} aria-hidden="true" /> }] : []), ...(chat ? [{ value: "chat", label: "Chat", icon: <MessagesSquare size={15} aria-hidden="true" /> }] : []), { value: "design", label: "Design", icon: <Palette size={15} aria-hidden="true" /> }]}
              />
            </div>
            {error && (
              <div className="shrink-0 p-3 pb-0">
                <FormError error={error} />
              </div>
            )}
            {building ? (
              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                <ChatMessage role="user" author="You">
                  <p className="line-clamp-6 whitespace-pre-line text-xs leading-5">{brief.offer}</p>
                </ChatMessage>
                <WorkingMessage title={status || (kind === "architecture" ? `Designing ${brief.name || `your ${info.noun}`}. This takes about 20 seconds.` : `Planning ${brief.name || `your ${info.noun}`}: choosing the ${kind === "app" ? "screens" : "sections"}, the look and the layouts.`)} stages={info.stages} stage={buildStage} />
              </div>
            ) : tab === "build" && handMade ? (
              <BuildPanel
                builder={builder}
                spec={site.spec}
                library={library}
                retry={retryLibrary}
                busy={busy}
                canAsk={ownKey || !isUsedUp(credits)}
                onAsk={(text) => {
                  setTab("chat");
                  sendEdit(text);
                }}
              />
            ) : tab !== "design" ? (
              <ChatPanel
                kind={kind}
                messages={messages}
                onSend={sendEdit}
                onBuild={implement}
                onRestore={changeSpec}
                busy={busy}
                credits={credits}
                ownKey={ownKey}
                working={
                  build ? (
                    <WorkingMessage title={buildTitle} stages={build.names} stage={build.index} />
                  ) : busy ? (
                    <WorkingMessage title="On it…" stages={EDIT_STAGES} stage={editStage} />
                  ) : null
                }
              />
            ) : (
              <DesignPanel spec={site.spec} onChange={changeSpec} busy={busy} />
            )}
          </aside>
          </ResizablePanel>

          <ResizableHandle withHandle aria-label="Resize assistant panel" className="max-lg:hidden" />

          <ResizablePanel className="max-lg:order-1 max-lg:flex-none!">
          <main className="[view-transition-name:studio-canvas] h-[70dvh] min-w-0 bg-muted p-3 dark:bg-background sm:p-5 lg:h-full">
            <PreviewStage spec={site?.spec} kind={kind} name={name} building={building} words={building ? sketchWords(brief, kind) : undefined} busy={busy} flash={flash} progress={buildTitle} builder={builder} onFix={AI_CHAT && (ownKey || !isUsedUp(credits)) ? (text) => { setTab("chat"); sendEdit(text); } : null} />
          </main>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
  );
}
