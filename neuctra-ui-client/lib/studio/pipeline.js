// Studio's HTML mode, client side: the calls run one after another (plan, match, words for
// ready-made blocks, then code for the rest) so each stays inside the shared key's
// per-minute budget; a roomier key of the user's own runs them together. When the
// server says to wait (AI_WAIT), this counts down and calls again.

import { api } from "@/lib/account-api";
import { readAISettings } from "./ai-settings";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const MAX_WAITS = 15; // ~15 minutes at most for one call

/** POST to Studio with the user's own AI key (if any), waiting out rate limits. */
export async function studioCall(path, body, { onWait } = {}) {
  const ai = readAISettings();
  for (let waits = 0; ; waits++) {
    try {
      return await api(path, { method: "POST", body: ai ? { ...body, ai } : body });
    } catch (error) {
      if (error.status !== 429 || error.code !== "AI_WAIT" || waits >= MAX_WAITS) throw error;
      for (let left = Math.ceil(error.retryAfter || 20); left > 0; left--) {
        onWait?.(left);
        await sleep(1000);
      }
      onWait?.(0);
    }
  }
}

export const usingOwnKey = () => Boolean(readAISettings());

/** The plan without code: what the server needs to write one section. */
const outline = (spec) => ({ title: spec.title, summary: spec.summary, style: spec.style, design: spec.design, sections: spec.sections.map(({ code, uses, ...item }) => item) });

const NOISE = new Set(["with", "that", "this", "their", "your", "from", "what", "when", "have", "needs", "page", "section", "each", "should", "them", "they", "which"]);
const wordsOf = (text) => new Set((text.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((word) => !NOISE.has(word)).map((word) => word.slice(0, 5)));

/** The few blocks nearest to each section by shared words, so the shared key's minute is not spent reading the whole catalogue. */
export function shortlist(sections, items, each = 6) {
  const known = items.map((item) => ({ item, name: wordsOf(`${item.id} ${item.group} ${item.title}`), use: wordsOf(item.whenUse) }));
  const picked = new Set();
  for (const section of sections) {
    const title = wordsOf(`${section.id} ${section.name}`);
    const rest = wordsOf(`${section.goal} ${section.content}`);
    const score = ({ name, use }) => [...title].reduce((sum, word) => sum + (name.has(word) ? 4 : use.has(word) ? 2 : 0), 0) + [...rest].filter((word) => name.has(word) || use.has(word)).length;
    for (const { item } of known.map((entry) => ({ ...entry, score: score(entry) })).sort((a, b) => b.score - a.score).slice(0, each)) picked.add(item);
  }
  return [...picked];
}

// A price list cannot be filled truthfully when the user gave no prices.
const SHOWS_PRICES = /<Price|\b(price|was|amount):\s*\d/;
const GIVES_PRICES = /[$£€₹₨¥]|\b(rs|pkr|inr|usd|eur|gbp|aed|sar|prices?|pricing|costs?)\b/i;

// These are made of facts only the owner has (products, routes, reviews, staff), so the AI would have to invent them. Still in the builder.
const OWNER_FACTS = new Set(["shop-shell", "find-us-map", "quote-spotlight", "team-roster", "dentist-cards", "frank-notes"]);

/** Whether a block can be filled truthfully from this brief. */
const fitsBrief = (item, brief) => !OWNER_FACTS.has(item.id) && (!SHOWS_PRICES.test(item.code) || GIVES_PRICES.test(JSON.stringify(brief ?? {})));

/** "When to use", plus what the block's photos show: they stay, so a bakery must not get a block of headphones. */
export function describeBlock({ whenUse, code }) {
  const alts = [...code.matchAll(/\balt(?:=|: )"([^"]{4,})"/g)].map((match) => match[1].slice(0, 45));
  const files = [...code.matchAll(/([a-z][\w-]+)\.webp/g)].map((match) => match[1]);
  const photos = [...new Set(alts.length ? alts : files)].slice(0, 2);
  return photos.length ? `${whenUse.slice(0, 190)} PHOTOS: ${photos.join("; ")}` : whenUse;
}

/** A paid key with no small per-minute limit: big answers, several at once. Groq's limits are the shared key's. */
const roomyKey = () => usingOwnKey() && readAISettings().provider !== "groq";

/**
 * Finds a ready-made block for each new section, by the catalogue's "when to use" text.
 * Returns the jobs, with the block on those that have a fit. Never fails a build:
 * without a match the section is written from scratch.
 */
export async function matchBlocks(spec, ticket, jobs, library, { onWait } = {}) {
  const fresh = jobs.filter((job) => !job.change && !job.block).map((job) => job.id);
  const usable = (library?.items ?? []).filter((item) => item.whenUse && (spec.kind === "app" ? item.screen : item.type === "section" && fitsBrief(item, spec.brief)));
  if (!fresh.length || !usable.length) return jobs;
  const blocks = roomyKey() ? usable : shortlist(spec.sections.filter((item) => fresh.includes(item.id)), usable);
  try {
    const { match } = await studioCall("/studio/match", { kind: spec.kind, ticket, plan: outline(spec), ids: fresh, blocks: blocks.map((item) => ({ id: item.id, whenUse: describeBlock(item) })) }, { onWait });
    return jobs.map((job) => {
      if (!fresh.includes(job.id)) return job;
      const block = usable.find((item) => item.id === match[job.id]);
      if (spec.kind === "app") return { ...job, block };
      // Header and footer blocks go to those two parts only, and those two always get one.
      const usual = { header: "status-header", footer: "footer-slim" }[job.id];
      const frame = block?.group === "Navigation";
      return { ...job, block: Boolean(usual) === frame ? block : usual && usable.find((item) => item.id === usual) };
    });
  } catch {
    return jobs;
  }
}

const MAX_TRIES = 3;
const LONG_CODE = 3000; // from here a chat change tries the words alone before rewriting the code
const MAX_FILL = { parts: 3, characters: 2200 }; // one call's words, so the answer fits too

/** Jobs that share one call. A chat change goes alone: it has its own instruction. */
export function fillGroups(jobs) {
  const groups = [];
  for (const job of jobs) {
    const size = job.words.join("").length;
    const last = groups.at(-1);
    if (last && !job.change && !last.jobs[0].change && last.jobs.length < MAX_FILL.parts && last.size + size <= MAX_FILL.characters) {
      last.jobs.push(job);
      last.size += size;
    } else groups.push({ jobs: [job], size });
  }
  return groups.map((group) => group.jobs);
}

/**
 * Writes the listed sections; onSection(section) after each one lands. Ready-made blocks come
 * first and fast: only their words go to the AI, several blocks a call. What has no block, or
 * could not be filled, is then written as code, one section a call.
 * askPage(type, body): the preview page, which reads and writes the words inside code.
 */
export async function writeSections(spec, ticket, jobs, { onSection, onWait, onStart, askPage }) {
  const partOf = (id) => spec.sections.find((item) => item.id === id);
  const land = (section) => {
    spec = { ...spec, sections: spec.sections.map((item) => (item.id === section.id ? section : item)) };
    onSection(spec, section);
  };
  const base = () => ({ kind: spec.kind, ticket, brief: spec.brief, plan: outline(spec) });
  const problemOf = async (section) => (await askPage("studio-check", { code: section.code, uses: section.uses }))?.error;
  const problems = []; // sections that failed every try; the others still get built
  const todo = new Set(jobs.filter((job) => partOf(job.id)));

  const ready = await Promise.all([...todo].map(async (job) => {
    const source = job.block ?? (job.change && partOf(job.id).code.length > LONG_CODE ? partOf(job.id) : null);
    const words = source && (await askPage("studio-words", { code: source.code }))?.words;
    // A block of photos only has nothing to rewrite.
    if (job.block && words?.length === 0) {
      todo.delete(job);
      land({ ...partOf(job.id), code: source.code, uses: source.uses });
    }
    return Array.isArray(words) && words.length > 0 && { ...job, job, source, words };
  }));
  const fill = async (group) => {
    onStart?.(partOf(group[0].id));
    try {
      const { words } = await studioCall("/studio/fill", { ...base(), sections: group.map(({ id, words: old }) => ({ id, words: old })), change: group[0].change }, { onWait });
      for (const { job, source } of group) {
        const code = words[job.id] && (await askPage("studio-fill", { code: source.code, words: words[job.id] }))?.code;
        if (typeof code !== "string" || code.length > 16_000 || (await problemOf({ code, uses: source.uses }))) continue;
        todo.delete(job);
        land({ ...partOf(job.id), code, uses: source.uses });
      }
    } catch (error) {
      // An answer that was cut off or unreadable: these sections are written as code instead.
      if (error.status !== 502) throw error;
    }
  };
  // Code is tried in the preview before it is shown: a section that fails is repaired, then written anew.
  const write = async (job) => {
    const current = partOf(job.id);
    onStart?.(current);
    let ask = job.change ? { code: current.code, change: job.change } : {};
    for (let tries = 1; ; tries++) {
      try {
        const { section } = await studioCall("/studio/section", { ...base(), section: { id: job.id }, ...ask }, { onWait });
        const problem = await problemOf(section);
        if (!problem) return land(section);
        ask = tries === 1 || job.change ? { code: section.code, change: `This code fails with the error "${problem}". Fix the cause and keep everything else.` } : {};
      } catch (error) {
        if (error.status !== 502) throw error;
      }
      if (tries === MAX_TRIES) return problems.push(current.name);
    }
  };
  const run = async (items, step) => {
    if (!roomyKey()) {
      for (const item of items) await step(item);
      return;
    }
    // Every section gets its chance before an error stops the build.
    const failed = (await Promise.allSettled(items.map(step))).find((result) => result.status === "rejected");
    if (failed) throw failed.reason;
  };
  await run(fillGroups(ready.filter(Boolean)), fill);
  await run([...todo], write);
  if (problems.length) throw new Error(`${problems.join(", ")} did not work after ${MAX_TRIES} tries.`);
  return spec;
}

/** A template's blocks that this brief can fill, as the server's plan takes them. */
function templateOf(starter, library, brief) {
  const items = starter.items.map((id) => library.items.find((item) => item.id === id)).filter((item) => starter.kind === "app" || fitsBrief(item, brief));
  const names = items.map((item) => (item.group !== "Navigation" || starter.kind === "app" ? item.screen?.label ?? item.title : item.id.includes("foot") ? "Footer" : "Header"));
  const blocks = Object.fromEntries(items.map((item, i) => [["Header", "Footer"].includes(names[i]) ? names[i].toLowerCase() : item.id.toLowerCase(), item]));
  const sections = items.map((item, i) => ({ id: item.id.toLowerCase(), name: names[i], goal: item.description, ...(starter.kind === "app" && { inNav: true, icon: item.screen?.icon }) }));
  return { blocks, template: { style: starter.style, sections } };
}

/**
 * A brand-new project from the brief: the plan (1 credit), then each section.
 * With a starter its sections are the plan; `blocks` then says which block each one uses.
 */
export async function planProject(kind, brief, { onWait, starter, library }) {
  const { blocks = {}, template } = starter ? templateOf(starter, library, brief) : {};
  const { plan, ticket, credits } = await studioCall("/studio/plan", { kind, brief, template }, { onWait });
  const spec = { kind, format: "html", version: 1, title: plan.title || brief.name, summary: plan.summary, style: plan.style, design: plan.design, brief, sections: plan.sections.map((item) => ({ ...item, code: "", uses: { ui: [], icons: [] } })) };
  return { spec, ticket, credits, blocks };
}

/** A chat edit: the AI picks the parts to change (1 credit), then each is rewritten. */
export async function routeEdit(spec, instruction, { onWait }) {
  const { route, ticket, credits } = await studioCall("/studio/route", { spec: { ...outline(spec), kind: spec.kind, format: "html" }, instruction }, { onWait });
  let sections = spec.sections.filter((item) => !route.remove.includes(item.id) && !route.remove.includes(item.screen));
  for (const { after, ...added } of route.add) {
    const fresh = { ...added, code: "", uses: { ui: [], icons: [] } };
    // A header opens the page and a footer closes it, wherever the AI put them.
    const named = (item, name) => spec.kind === "site" && item?.name.toLowerCase().includes(name);
    const end = named(sections.at(-1), "footer") ? sections.length - 1 : sections.length;
    const index = named(added, "header") ? 0 : named(added, "footer") ? sections.length : after ? Math.min(end, sections.findIndex((item) => item.id === after) + 1) : end;
    sections = [...sections.slice(0, index), fresh, ...sections.slice(index)];
  }
  // Asking for one of the named colours replaces a custom one.
  const style = { ...spec.style, ...(route.style.accent && { accent: route.style.accent, color: "" }), theme: route.style.theme || spec.style.theme };
  const jobs = [...route.change.map((item) => ({ id: item.id, change: item.what })), ...route.add.map((item) => ({ id: item.id }))];
  return { spec: { ...spec, style, sections }, ticket, jobs, route, credits };
}
