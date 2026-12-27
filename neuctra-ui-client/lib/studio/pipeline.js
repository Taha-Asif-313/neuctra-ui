// Studio's HTML mode, client side: the calls run one after another (plan, then one
// call per section) so each stays inside the free tier's per-minute budget. When the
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

// The free key's minute has to hold a block's code twice: once read, once rewritten.
const MAX_BLOCK = { own: 16_000, free: 3_000 };

/**
 * Finds a ready-made block for each new section, by the catalogue's "when to use" text.
 * Returns the jobs, with the block's code on those that have a fit. Never fails a build:
 * without a match the section is written from scratch.
 */
export async function matchBlocks(spec, ticket, jobs, library, { onWait } = {}) {
  const fresh = jobs.filter((job) => !job.change).map((job) => job.id);
  const limit = usingOwnKey() ? MAX_BLOCK.own : MAX_BLOCK.free;
  const usable = (library?.items ?? []).filter((item) => item.whenUse && item.code.length <= limit && (spec.kind === "app" ? item.screen : item.type === "section"));
  if (!fresh.length || !usable.length) return jobs;
  try {
    const { match } = await studioCall("/studio/match", { kind: spec.kind, ticket, plan: outline(spec), ids: fresh, blocks: usable.map(({ id, whenUse }) => ({ id, whenUse })) }, { onWait });
    return jobs.map((job) => ({ ...job, block: usable.find((item) => item.id === match[job.id])?.code }));
  } catch {
    return jobs;
  }
}

/** Writes each listed section's code in turn; onSection(section) after each one lands. */
export async function writeSections(spec, ticket, jobs, { onSection, onWait, onStart }) {
  for (const job of jobs) {
    const current = spec.sections.find((item) => item.id === job.id);
    if (!current) continue;
    onStart?.(current);
    const body = { kind: spec.kind, ticket, brief: spec.brief, plan: outline(spec), section: { id: current.id }, ...(job.change && { code: current.code, change: job.change }) };
    const { section } = await studioCall("/studio/section", job.block ? { ...body, code: job.block, block: true } : body, { onWait }).catch((error) => {
      // The adapted block did not fit in one answer: write this section from scratch.
      if (job.block && error.code === "AI_CUT") return studioCall("/studio/section", body, { onWait });
      throw error;
    });
    spec = { ...spec, sections: spec.sections.map((item) => (item.id === section.id ? section : item)) };
    onSection(spec, section);
  }
  return spec;
}

/** A brand-new project from the brief: the plan (1 credit), then each section. */
export async function planProject(kind, brief, { onWait }) {
  const { plan, ticket, credits } = await studioCall("/studio/plan", { kind, brief }, { onWait });
  const spec = { kind, format: "html", version: 1, title: plan.title || brief.name, summary: plan.summary, style: plan.style, design: plan.design, brief, sections: plan.sections.map((item) => ({ ...item, code: "", uses: { ui: [], icons: [] } })) };
  return { spec, ticket, credits };
}

/** A chat edit: the AI picks the parts to change (1 credit), then each is rewritten. */
export async function routeEdit(spec, instruction, { onWait }) {
  const { route, ticket, credits } = await studioCall("/studio/route", { spec: { ...outline(spec), kind: spec.kind, format: "html" }, instruction }, { onWait });
  let sections = spec.sections.filter((item) => !route.remove.includes(item.id) && !route.remove.includes(item.screen));
  for (const { after, ...added } of route.add) {
    const fresh = { ...added, code: "", uses: { ui: [], icons: [] } };
    const index = after ? sections.findIndex((item) => item.id === after) + 1 : sections.length;
    sections = [...sections.slice(0, index), fresh, ...sections.slice(index)];
  }
  // Asking for one of the named colours replaces a custom one.
  const style = { ...spec.style, ...(route.style.accent && { accent: route.style.accent, color: "" }), theme: route.style.theme || spec.style.theme };
  const jobs = [...route.change.map((item) => ({ id: item.id, change: item.what })), ...route.add.map((item) => ({ id: item.id }))];
  return { spec: { ...spec, style, sections }, ticket, jobs, route, credits };
}
