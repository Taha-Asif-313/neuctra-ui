import { z } from "zod";
import { getLandingSignatures } from "../neuctra-ui-design/landing.mjs";
import { DESIGN_THINKING } from "../../utils/craft-rules.mjs";

const json = (value) => ({ content: [{ type: "text", text: JSON.stringify(value) }] });
const words = (text) => String(text).toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 1);

// Pre-built sections (sections/) and the landing signatures (catalog), as one list.
function allEntries(data) {
  const sections = (data.sections?.sections ?? []).map(({ id, name, category, tier, backend, description, bestFor, packages }) => ({
    id, name, category, ...(tier === "pro" && { tier }), ...(backend && { backend }), description, bestFor, ...(packages?.length && { packages }), source: "section",
  }));
  const signatures = (data.landingDesign?.catalog ?? []).map(({ id, name, slots, job, description, bestFor, hasCode }) => ({
    id, name, category: slots?.[0] ?? "content", description: description ?? job, bestFor: bestFor ?? [], hasCode, source: "landing-signature",
  }));
  return [...sections, ...signatures];
}

function score(entry, queryWords) {
  const haystack = new Set(words([entry.id, entry.name, entry.category, entry.backend, entry.description, ...(entry.bestFor ?? [])].join(" ")));
  return queryWords.filter((word) => haystack.has(word)).length;
}

export function listSections(data, { query, category, backend } = {}) {
  let entries = allEntries(data);
  if (category) entries = entries.filter((entry) => entry.category === category);
  if (backend) entries = entries.filter((entry) => entry.backend === backend);
  if (query) {
    const queryWords = words(query);
    entries = entries.map((entry) => [entry, score(entry, queryWords)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).map(([entry]) => entry);
  }
  return {
    count: entries.length,
    categories: [...new Set(allEntries(data).map((entry) => entry.category))].sort(),
    backends: ["authix (auth, user data)", "finance (invoices, money)"],
    // Descriptions stay out of an unfiltered list to keep it small.
    sections: entries.map(({ description, bestFor, ...entry }) => (query || category || backend ? { ...entry, description } : entry)),
    nextStep: "Call neuctra-ui-sections with action=get and the ids you chose to get their code, packages, env vars and setup steps.",
  };
}

export function getSections(data, ids) {
  const sections = data.sections?.sections ?? [];
  const catalogIds = new Set((data.landingDesign?.catalog ?? []).map(({ id }) => id));
  const unknown = ids.filter((id) => !sections.some((section) => section.id === id) && !catalogIds.has(id));
  if (unknown.length) return { error: `Unknown section ids: ${unknown.join(", ")}. Call action=list to see them.` };

  // Pro sections arrive without code unless the hosted server unlocked them for a Pro key.
  const picked = sections.filter((section) => ids.includes(section.id));
  const chosen = picked.filter((section) => section.files);
  const locked = picked.filter((section) => !section.files).map(({ id, name }) => ({ id, name }));
  const signatureIds = ids.filter((id) => catalogIds.has(id) && !chosen.some((section) => section.id === id));
  const packages = [...new Set(chosen.flatMap((section) => section.packages ?? []))];
  return {
    useAs: `Working code to adapt, not paste: keep the backend wiring and Neuctra components, rewrite copy and layout for this product. ${DESIGN_THINKING.principle}`,
    ...(packages.length && { install: `npm install ${packages.join(" ")}` }),
    sections: chosen,
    ...(locked.length && {
      locked,
      lockedNote: "These are Neuctra UI Pro sections. Connect the hosted MCP with a Pro API key (ui.neuctra.com/account) to get their code, or build the section yourself from the plan.",
    }),
    // Landing signatures keep their own format (code, foundation files, techniques).
    ...(signatureIds.length && data.landingPatterns && { landingSignatures: getLandingSignatures(data.landingDesign, data.landingPatterns, signatureIds) }),
    nextStep: "Put each file in the project (keep the file names so relative imports resolve), set the env vars, follow setup, then run validate-ui-code on the adapted files.",
  };
}

export function registerNeuctraUiSectionsTool(server, data) {
  server.registerTool(
    "neuctra-ui-sections",
    {
      title: "Neuctra UI section library",
      description:
        "Browse and fetch pre-built page sections: working Neuctra UI code for sign-in, app headers, invoices and more, some already wired to Neuctra Authix (auth, user data) or Neuctra Finance (invoices, billing), plus the landing signatures. tier: pro sections need a Pro API key on the hosted MCP. Call action=list (filter with query, category or backend) before building a section from scratch, then action=get with the ids to get code, packages, env vars and setup steps.",
      inputSchema: {
        action: z.enum(["list", "get"]).default("list"),
        query: z.string().optional().describe("list: words describing the section, e.g. 'login page' or 'invoices'."),
        category: z.string().optional().describe("list: one category, e.g. auth, billing, navigation, hero."),
        backend: z.enum(["authix", "finance"]).optional().describe("list: only sections wired to this backend."),
        ids: z.array(z.string()).optional().describe("get: section ids from list."),
      },
    },
    async ({ action, query, category, backend, ids }) => {
      if (action === "get") return json(ids?.length ? getSections(data, ids) : { error: "Pass ids from action=list." });
      return json(listSections(data, { query, category, backend }));
    },
  );
}
