// Imported here, not passed to createServer: hosts that build their own data object need no change.
import bundled from "../../../data/ai-catalog.json" with { type: "json" };
import { DESIGN_THINKING, PAGESPEED_RULES } from "../../utils/craft-rules.mjs";
import { openLink, SITE } from "../open-neuctra-ui-link/index.mjs";

const MAX_CODE = 60_000; // characters per answer: many assistants cut off more than this

const FRESH_MS = 5 * 60_000;
let live = null; // { at, items }

/** The site's current catalogue, so a new or edited item needs no MCP release. The bundled copy is the fallback. */
async function loadCatalog() {
  if (live && Date.now() - live.at < FRESH_MS) return live.items;
  let items = live?.items ?? bundled;
  try {
    const response = await fetch(`${SITE}/ai-catalog.json`, { signal: AbortSignal.timeout(5_000) });
    const latest = response.ok ? await response.json() : null;
    if (Array.isArray(latest) && latest.length && latest.every((item) => item?.id && item.type && item.category && item.whenUse)) items = latest;
  } catch {
    // Offline, slow or not JSON: keep what we have, and try again after FRESH_MS.
  }
  live = { at: Date.now(), items };
  return items;
}

/** Every ready-made item, as { block: { Hero: { id: "whenUse [styles]" } } }: grouping costs far fewer tokens than repeated keys. */
export async function catalogByType(data) {
  const grouped = {};
  const add = (type, category, id, whenUse) => (((grouped[type] ??= {})[category] ??= {})[id] = whenUse);
  for (const { id, type, category, whenUse, styles } of await loadCatalog()) add(type, category, id, styles?.length ? `${whenUse} [${styles.join(", ")}]` : whenUse);
  // Sections wired to Neuctra Authix or Finance (sections/ and the server's sections-pro/).
  for (const { id, tier, backend, description } of data.sections?.sections ?? []) add("wired section", backend ?? "other", id, `${tier === "pro" ? "[Pro] " : ""}${description}`);
  return grouped;
}

/** The catalogue for this site type and look. leftOut says what is missing and how to get it. */
export async function catalogFor(data, { siteType, effectsMood } = {}) {
  const catalogue = await catalogByType(data);
  const all = Object.values(catalogue).flatMap(Object.values).flatMap(Object.keys).length;
  const isApp = siteType === "web-app";
  // "custom" can be anything, so it keeps every type.
  if (siteType && siteType !== "custom" && catalogue.template) {
    const { Websites, ...apps } = catalogue.template;
    catalogue.template = isApp ? apps : { Websites };
  }
  if (isApp && catalogue.block) for (const category of ["Hero", "Footers", "Proof"]) delete catalogue.block[category];
  // Headers and footers are the longest lists: keep the ones that suit the look.
  if (effectsMood && catalogue.block) {
    for (const category of ["Headers", "Footers"]) {
      const kept = Object.entries(catalogue.block[category] ?? {}).filter(([, text]) => !/\]$/.test(text) || new RegExp(`\\[[^\\]]*\\b${effectsMood}\\b[^\\]]*\\]$`).test(text));
      if (kept.length >= 5) catalogue.block[category] = Object.fromEntries(kept);
    }
  }
  const missing = all - Object.values(catalogue).flatMap(Object.values).flatMap(Object.keys).length;
  return { catalogue, ...(missing && { leftOut: `${missing} items for other kinds of site or other looks. Call again with fullCatalogue: true only if nothing here fits.` }) };
}

/** The code of the sections a plan chose, in the plan's order. */
export async function getPlannedSections(data, wanted) {
  const ids = [...new Set(wanted)];
  const wired = new Map((data.sections?.sections ?? []).map((section) => [section.id, section]));

  // Pro sections arrive without code unless the hosted server unlocked them for a Pro key.
  const isLocked = (id) => wired.has(id) && !wired.get(id).files;
  const locked = ids.filter(isLocked);
  const open = ids.filter((id) => !isLocked(id));
  const pages = await Promise.all(open.map(async (id) => (wired.has(id) ? wired.get(id) : { id, ...(await openLink(id)) })));

  const sections = [];
  const remaining = [];
  let size = 0;
  for (const page of pages) {
    size += JSON.stringify(page).length;
    // The first one always goes out, however large: it cannot be split.
    if (remaining.length || (sections.length && size > MAX_CODE)) remaining.push(page.id);
    else sections.push(page);
  }
  if (sections.length && sections.every((section) => section.error)) return { error: sections[0].error };

  return {
    useAs: `Working code to redesign, not paste: keep the Neuctra UI components, the working logic and any backend wiring, and rewrite the copy, content, layout and visual treatment to match the plan. The result must not look like the source. ${DESIGN_THINKING.principle}`,
    pageSpeed: PAGESPEED_RULES.target,
    sections,
    ...(remaining.length && { remaining, remainingNote: "Too large for one answer. Build the sections above first, then call neuctra-ui-design again with sections set to these ids." }),
    ...(locked.length && { locked, lockedNote: "Neuctra UI Pro sections. Connect the hosted MCP with a Pro API key (ui.neuctra.com/account) to get their code, or build them yourself from the plan." }),
    nextStep: "Add each section to the page in the plan's order, then run validate-ui-code on the adapted files.",
  };
}
