import { propsSignature } from "../../utils/context-budget.mjs";
import { z } from "zod";
import { lookUpRules, RULE_GROUPS } from "../../utils/design-rules.mjs";
import { createComponentSearch } from "../../utils/component-search.mjs";
import { MODE_CUES } from "../../utils/search-taxonomy.mjs";

const COMPONENT_CATEGORIES = [
  "layout", "typography", "form", "actions", "data-display", "feedback", "overlay", "navigation",
];

const SYNONYMS = {
  layouting: "layout container section grid",
  layout: "layout container section grid",
  form: "form input field select checkbox radio textarea",
  forms: "form input field select checkbox radio textarea",
  field: "input form field",
  fields: "input form field",
  image: "image media picture avatar",
  images: "image media picture avatar",
  carousel: "carousel slider slides",
  carousels: "carousel slider slides",
  slider: "carousel slider slides",
  modal: "modal dialog overlay popup",
  dialog: "modal dialog overlay popup",
  dialogs: "modal dialog overlay popup",
  drawer: "drawer panel sheet overlay",
  drawers: "drawer panel sheet overlay",
  card: "card panel surface",
  cards: "card panel surface",
  command: "command-palette cmdk cmd+k palette actions",
  "command-palette": "command palette cmdk actions search",
  shell: "app-shell sidebar topbar dashboard admin layout",
  "app-shell": "app shell sidebar header dashboard layout",
  sidebar: "sidebar side navigation nav rail menu",
  "data-table": "data table grid datagrid sorting filtering selection pagination",
  grid: "data-table table rows columns grid",
  combobox: "combobox select typeahead async searchable",
  range: "range-slider slider min max price",
  "range-slider": "range slider dual thumb min max",
  wizard: "wizard stepper multi-step form onboarding checkout",
  notification: "notification-center toast inbox bell",
  inbox: "notification-center notification bell messages",
  chat: "chat-message message-list assistant conversation streaming",
  assistant: "chat-message message-list ai chat streaming",
  tree: "tree-view tree file folder hierarchy",
  toc: "table-of-contents on-this-page docs outline",
  docs: "code-block table-of-contents documentation api reference",
  lightbox: "lightbox image-gallery zoom media",
  pricing: "price price-tag commerce savings checkout",
  a11y: "skip-link visually-hidden live-announcer accessibility",
  resizable: "resizable-panel split pane drag resize",
};

const STOP_WORDS = new Set(["a", "an", "and", "for", "i", "in", "it", "of", "on", "the", "to", "ui", "use", "with"]);

function tokens(text) {
  return text
    .toLowerCase()
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[^a-z0-9]+/)
    .filter((token) => token && !STOP_WORDS.has(token));
}

function searchableText(component) {
  return [
    component.name,
    component.category,
    component.description,
    ...component.props.flatMap((prop) => [prop.name, prop.description, prop.type]),
  ].join(" ").toLowerCase();
}

export function rankComponent(component, query) {
  const name = component.name.toLowerCase();
  const haystack = searchableText(component);
  const queryText = query.toLowerCase().trim();
  const queryTokens = tokens(queryText);
  let score = 0;

  if (name === queryText) score += 100;
  else if (name.includes(queryText) && queryText) score += 50;

  // "date picker", "text area", "icon button": the spaced spelling of an export name.
  const compact = queryTokens.join("");
  if (compact && compact !== queryText) {
    if (name === compact) score += 90;
    else if (compact.length >= 6 && name.includes(compact)) score += 40;
  }

  // Words of the export name ("OnboardingTour" -> onboarding, tour). Short
  // query words must match a whole name word, so "board" no longer hits
  // OnboardingTour; longer words may still match inside a name ("datepicker").
  const nameParts = component.name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().split(/\s+/);
  const nameHas = (term) => nameParts.includes(term) || (term.length >= 6 && name.includes(term));

  for (const token of queryTokens) {
    const expanded = tokens(SYNONYMS[token] ?? token);
    for (const term of expanded) {
      if (name === term) score += 32;
      else if (nameHas(term)) score += 18;
      else if (stem(term) !== term && nameHas(stem(term))) score += 18;
      if (component.category.toLowerCase() === term) score += 10;
      if (haystack.includes(term)) score += 3;
    }
  }

  return score + semanticScore(component, queryText, queryTokens);
}

// Plural-insensitive comparison key ("filters" -> "filter", "tabs" -> "tab").
const stem = (word) => (word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word);
const phrase = (text) => ` ${String(text).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

// Uses the semantic layer written by enrichRegistry (aliases, use cases,
// family, keywords). Whole alias / use-case phrases found in the request weigh
// the most, so "confirm delete dialog" reaches AlertDialog and "cmd k search"
// reaches CommandPalette even though neither name appears in the request.
function semanticScore(component, queryText, queryTokens) {
  const search = component.search;
  if (!search) return 0;
  const text = phrase(queryText);
  const stemmedQuery = phrase(queryTokens.map(stem).join(" "));
  let score = 0;

  for (const [list, base] of [[search.aliases, 22], [search.useCases, 16]]) {
    for (const entry of list ?? []) {
      const words = tokens(entry);
      if (!words.length) continue;
      const exact = text.includes(phrase(words.join(" ")));
      const loose = !exact && words.length > 1 && stemmedQuery.includes(phrase(words.map(stem).join(" ")));
      if (exact || loose) score += base + Math.min(words.length, 4) * 4;
    }
  }

  const aliasTokens = new Set((search.aliases ?? []).flatMap(tokens).map(stem));
  const useCaseTokens = new Set((search.useCases ?? []).flatMap(tokens).map(stem));
  const keywordTokens = new Set((search.keywords ?? []).map(stem));
  const family = (search.family ?? "").split("-").map(stem);
  for (const token of queryTokens.map(stem)) {
    if (aliasTokens.has(token)) score += 5;
    if (useCaseTokens.has(token)) score += 3;
    if (family.includes(token)) score += 4;
    if (keywordTokens.has(token)) score += 1;
  }
  return score;
}

function stripSearch(component) {
  const { search: _search, ...rest } = component;
  return rest;
}

function summarize(component, guidance = null) {
  return {
    name: component.name,
    import: `import { ${component.name} } from '${component.importFrom}';`,
    category: component.category,
    description: component.description,
    ...(guidance ? { guidance } : {}),
    propCount: component.props.length,
  };
}

// Browsing lists every component, so it stays an index: name, category, first sentence.
function indexEntry(component) {
  return { name: component.name, category: component.category, description: component.description?.split(/(?<=\.)\s/)[0] ?? "" };
}

export function findNeuctraUiComponents(registry, request, { category, limit = 5 } = {}) {
  if (!request?.trim()) return [];
  return registry.components
    .filter((component) => !category || component.category === category)
    .map((component) => ({ component, score: rankComponent(component, request) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.component.name.localeCompare(b.component.name))
    .slice(0, limit)
    // `search` is internal ranking metadata added by the enrichment step;
    // it is not part of the public component spec and would only bloat tool
    // responses (especially the page builder).
    .map(({ component }) => stripSearch(component));
}


// The mode of a merged component that a request asks for, by its cue phrases;
// the longest cue wins ("date range" over "range"). null = the base component.
export function modeFor(component, request) {
  const text = ` ${String(request ?? "").toLowerCase().replace(/\s+/g, " ")} `;
  let best = null;
  for (const mode of component.modes ?? []) {
    for (const cue of MODE_CUES[mode.replaces] ?? []) {
      if (text.includes(cue) && cue.length > (best?.cue.length ?? 0)) best = { mode, cue };
    }
  }
  return best?.mode ?? null;
}

// How to write a mode in JSX, e.g. <Modal placement="right">.
function modeJsx(name, { prop, value }) {
  if (value === "true") return `<${name} ${prop}>`;
  if (value.includes("|")) return `<${name} ${prop}="${value.split("|")[1] ?? value.split("|")[0]}">`;
  if (value.startsWith("(")) return `<${name} ${prop}={…}>`;
  return `<${name} ${prop}="${value}">`;
}

// Summary shape for a component with modes: the props of the mode the request
// wants (or the base props), and a one-line index of the other modes.
function shapeModes(component, request, partners) {
  if (!component.modes?.length) return null;
  const wanted = modeFor(component, request);
  const modePrefix = (p) => /^\([a-zA-Z]+=/.test(p.description ?? "");
  const props = wanted
    ? (wanted.props ?? []).map((n) => partners.get(wanted.replaces)?.props.find((p) => p.name === n)).filter(Boolean)
    : component.props.filter((p) => !modePrefix(p));
  return {
    props,
    ...(wanted && { useMode: { write: modeJsx(component.name, wanted), replaces: wanted.replaces, note: `Props below are this mode's; ${wanted.prop} also selects it.` } }),
    modes: component.modes.map((m) => `${modeJsx(component.name, m)}: the former ${m.replaces}`),
  };
}

export function registerGetNeuctraUiComponentTool(server, registry, designRules) {
  const componentsByName = new Map(
    [...registry.components, ...(registry.parts ?? [])].flatMap((component) => [
      [component.name.toLowerCase(), component],
      ...(component.use?.includes(".") ? [[component.use.toLowerCase(), component]] : []),
    ]),
  );
  // A parent's lookup carries its sub-parts' props, so one call covers <Modal> and <Modal.Header>.
  const partsOf = (name) => (registry.parts ?? []).filter((part) => part.partOf === name)
    .map(({ name: partName, use, props }) => ({ name: partName, use, props: (props ?? []).map(({ name: prop, type, required }) => ({ name: prop, type, ...(required && { required }) })) }));
  const search = createComponentSearch(registry);
  const layoutIds = Object.keys(registry.search?.layouts ?? {});
  const familyIds = Object.keys(registry.search?.families ?? {});

  server.registerTool(
    "get-neuctra-ui-component",
    {
      title: "Get Neuctra UI components for a UI need",
      description:
        "Get real @neuctra/ui components for a UI need: exact imports, props, examples and usage guidance with rule numbers (pass rules for their full text). Use componentName for one component, request for a need, layout for a screen's whole set, family for related components (table, toast...). No arguments: a one-line index of all components. Also returns design rules: rules by number, or ruleGroups when reviewing a page.",
      inputSchema: {
        request: z.string().optional().describe("Describe the UI need naturally, e.g. 'a dismissible confirmation dialog' or 'responsive carousel for product images'."),
        componentName: z.string().optional().describe("Exact component name when already known, e.g. Container, Input, Carousel, Card, Modal, or Modal.Header."),
        category: z.enum(COMPONENT_CATEGORIES).optional().describe("Optionally restrict component discovery to a library category."),
        layout: z.string().optional().describe("Layout intent id (e.g. forms, dialogs, data-tables, dashboards); an unknown id returns the list."),
        family: z.string().optional().describe("Component family (e.g. modal, drawer, table, toast); an unknown id returns the list."),
        detail: z.enum(["summary", "full"]).default("summary").describe("summary returns compact component summaries; full returns raw specs with props and examples."),
        limit: z.number().int().min(1).max(80).default(5).describe("Maximum number of components to return. Layout/family searches can need more than 5."),
        rules: z.array(z.number().int().min(1)).optional().describe("Design rule numbers from a plan or component: returns their full text instead of components."),
        ruleGroups: z.array(z.enum(RULE_GROUPS)).optional().describe("Whole groups of design rules instead of components. Each can be long: ask for one or two."),
        guidance: z.enum(["lean", "full", "compact", "none"]).default("compact").describe("compact (default) keeps guidance notes and rule numbers and titles; rules: [numbers] returns the full text. lean adds the full rule prose once in designRules; full repeats it per component; none omits guidance."),
      },
    },
    async ({ request, componentName, category, layout, family, detail, limit, guidance, rules, ruleGroups }) => {
      if (rules?.length || ruleGroups?.length) return { content: [{ type: "text", text: JSON.stringify(lookUpRules(designRules, { rules, ruleGroups })) }] };
      // Deep search is intentionally opt-in via layout/family so the existing
      // ranked lookup (also used by the page builder) keeps its behaviour.
      // Ids are plain strings in the schema to keep the tool list small; check them here.
      if (layout && !layoutIds.includes(layout)) return { isError: true, content: [{ type: "text", text: `Unknown layout "${layout}". Use one of: ${layoutIds.join(", ")}` }] };
      if (family && !familyIds.includes(family)) return { isError: true, content: [{ type: "text", text: `Unknown family "${family}". Use one of: ${familyIds.join(", ")}` }] };
      if (layout || family) {
        const result = search.deepSearch(request, { layout, family, category, detail, limit, guidance });
        return { content: [{ type: "text", text: JSON.stringify(result) }] };
      }

      if (componentName) {
        const exact = componentsByName.get(componentName.toLowerCase());
        if (exact && (!category || exact.category === category)) {
          const parts = partsOf(exact.name);
          const payload = { components: [{ ...stripSearch(exact), ...(parts.length && { parts }) }] };
          if (guidance !== "none") {
            payload.components[0].guidance = search.guidanceFor(exact, guidance);
            const baseline = search.guidanceBaseline(guidance);
            if (baseline) payload.guidanceBaseline = baseline;
            if (guidance === "full" || guidance === "lean") payload.designRules = search.designRulesFor([exact]);
          }
          return { content: [{ type: "text", text: JSON.stringify(payload) }] };
        }
        const retired = registry.deprecated?.find((component) => component.name.toLowerCase() === componentName.toLowerCase());
        if (retired) {
          return { content: [{ type: "text", text: JSON.stringify({ message: `${retired.name} is deprecated. ${retired.deprecated} Look that component up instead.`, deprecated: retired.name }) }] };
        }
        if (!request?.trim()) {
          const suggestions = registry.components
            .filter((component) => (!category || component.category === category)
              && component.name.toLowerCase().includes(componentName.toLowerCase()))
            .slice(0, 8)
            .map((component) => summarize(component, guidance !== "none" ? search.guidanceFor(component, guidance) : null));
          return {
            isError: true,
            content: [{
              type: "text",
              text: JSON.stringify({
                message: `No exact component named "${componentName}"${category ? ` in category "${category}"` : ""}.`,
                suggestions,
              }),
            }],
          };
        }
      }

      if (!request?.trim()) {
        const originals = registry.components
          .filter((component) => !category || component.category === category);
        const payload = {
          importFrom: "@neuctra/ui",
          next: "Call again with componentName, request, layout or family for props, examples, guidance and design rules.",
          components: originals.map(indexEntry),
        };
        return { content: [{ type: "text", text: JSON.stringify(payload) }] };
      }

      const ranked = findNeuctraUiComponents(registry, request, { category, limit });

      if (!ranked.length) {
        const suggestions = registry.components
          .filter((component) => !category || component.category === category)
          .map(indexEntry);
        return {
          content: [{ type: "text", text: JSON.stringify({ message: "No component matched that request. Browse these available components or refine the request.", suggestions }) }],
        };
      }

      const originals = ranked
        .map((component) => componentsByName.get(component.name.toLowerCase()))
        .filter(Boolean);
      // summary: props without their prose; componentName or detail=full returns the descriptions.
      const partners = new Map((registry.deprecated ?? []).map((c) => [c.name, c]));
      const shaped = ranked.map((component) => {
        const modal = shapeModes(component, request, partners);
        if (detail === "full") return modal?.useMode ? { ...component, useMode: modal.useMode } : component;
        const { props, ...rest } = component;
        return modal
          ? { ...rest, ...(modal.useMode && { useMode: modal.useMode }), modes: modal.modes, props: propsSignature(modal.props, 40) }
          : { ...rest, props: propsSignature(props ?? [], 40) };
      });
      const baseline = search.guidanceBaseline(guidance);
      // guidanceBaseline already states the shared rules and requirements once:
      // repeat neither per component, nor a requirement an earlier result gave.
      const seenRules = new Set((baseline?.rules ?? []).map((r) => r.number));
      const seenText = new Set(baseline?.requirements ?? []);
      const dedupe = (g) => {
        if (!g || guidance === "full") return g;
        const out = { ...g };
        if (out.rules) out.rules = out.rules.filter((r) => !seenRules.has(r.number ?? r));
        for (const key of ["requirements", "avoid", "useFor"]) {
          if (!out[key]) continue;
          out[key] = out[key].filter((t) => !seenText.has(t));
          out[key].forEach((t) => seenText.add(t));
          if (!out[key].length) delete out[key];
        }
        if (out.rules && !out.rules.length) delete out.rules;
        return out;
      };
      const payload = {
        request,
        components: guidance === "none"
          ? shaped
          : shaped.map((component) => ({
              ...component,
              guidance: dedupe(search.guidanceFor(componentsByName.get(component.name.toLowerCase()), guidance)),
            })),
        ...(detail !== "full" && { more: "props: * = required. componentName returns one component's prop descriptions." }),
      };
      if (guidance !== "none" && baseline) payload.guidanceBaseline = baseline;
      if (guidance === "full" || guidance === "lean") payload.designRules = search.designRulesFor(originals);
      return {
        content: [{
          type: "text",
          text: JSON.stringify(payload),
        }],
      };
    },
  );
}
