// Context budget: how much of the model's context a response may use.
// small  - models with little context (about 32k-64k tokens): names, ids and pointers.
// normal - default: one compact component list, rule titles, the plan; details on demand.
// full   - everything, as one large response (large-context models only).
// A server sets its default with NEUCTRA_UI_BUDGET; a call can override it with budget.

export const BUDGETS = ["small", "normal", "full"];

export function defaultBudget() {
  const value = globalThis.process?.env?.NEUCTRA_UI_BUDGET;
  return BUDGETS.includes(value) ? value : "normal";
}

const clip = (text, max) => {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;
};

/** "variant?: primary | secondary = primary, children*: ReactNode" - props without their prose. */
export function propsSignature(props = [], max = 14) {
  const shown = props.slice(0, max).map(({ name, type, required, default: fallback }) =>
    `${name}${required ? "*" : "?"}: ${clip(type, 48)}${fallback != null && fallback !== "" ? ` = ${clip(fallback, 20)}` : ""}`);
  return props.length > max ? [...shown, `+${props.length - max} more`].join(", ") : shown.join(", ");
}

/** A rule's lead: its first sentence (the rules are written lead-first), capped. */
function lead(text, max = 220) {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  const end = value.slice(60).search(/(?<!\be\.g|\bi\.e|\betc)[.;] /);
  return clip(end === -1 ? value : value.slice(0, 60 + end + 1), max);
}

function compactComponents(result, registry, budget) {
  const specs = new Map((registry?.components ?? []).map((component) => [component.name, component]));
  const list = result.components?.components ?? [];
  const max = budget === "small" ? 8 : 10;
  return {
    total: result.components?.total ?? list.length,
    list: list.slice(0, max).map((component) => {
      const spec = specs.get(component.name);
      const rules = component.guidance?.rules?.map(({ number }) => number);
      return budget === "small"
        ? { name: component.name, import: component.import }
        : {
            name: component.name,
            import: component.import,
            use: clip(component.description, 100),
            ...(spec?.props?.length && { props: propsSignature(spec.props, 8) }),
            ...(component.guidance?.requirements?.length && { must: component.guidance.requirements.slice(0, 2) }),
            ...(rules?.length && { rules }),
          };
    }),
    more: "props: * = required. Call get-neuctra-ui-component { componentName } for full props, examples and composition of a component you use.",
  };
}

function compactRules(designRules = {}, budget, sharedRules = true) {
  const anti = designRules.antiAiDesignRules ?? {};
  const rules = designRules.rules ?? [];
  const more = `get-neuctra-ui-component { rules: [${rules.slice(0, 3).map(({ number }) => number).join(", ")}, ...] } returns the full text of numbered rules, { ruleGroups: ["theme"] } the theme and anti-AI rules.`;
  const numbered = rules.map(({ number, title }) => `${number}. ${title}`);
  // Later pages in the same session: the theme and anti-AI rules from the first plan still apply.
  if (!sharedRules) return { note: "Shared theme and anti-AI rules omitted (sharedRules: false); the ones from the first plan still apply.", rules: numbered, more };
  const leads = (list = [], count) => list.slice(0, count).map((rule) => lead(rule));
  return {
    // Compulsory rules, each cut to its lead sentence.
    stylingRules: leads(designRules.stylingRules, budget === "small" ? 6 : undefined),
    antiAi: [
      ...(anti.productDesign ?? []).map(({ number, title, content }) => (budget === "small" ? `${number}. ${title}` : `${number}. ${title}: ${lead(content, 160)}`)),
      ...leads(anti.theme, budget === "small" ? 12 : undefined),
    ],
    ...(designRules.goldenRule && { goldenRule: designRules.goldenRule }),
    rules: numbered,
    more,
  };
}

function compactSeo(seo = {}, budget) {
  return {
    rules: (seo.relevantRules ?? []).map(({ name }) => name),
    ...(seo.layoutSpecificNotes && { layoutNotes: seo.layoutSpecificNotes }),
    more: "neuctra-ui-seo-setup returns the full SEO checklists and fixes; neuctra-ui-setup seo=basic|pro returns robots, sitemap and metadata files.",
  };
}

function compactEffects(effects, budget) {
  if (!effects) return effects;
  if (budget === "normal") {
    return {
      intensity: effects.intensity,
      mood: effects.mood,
      signatureMoment: effects.signatureMoment,
      install: "Install picks with their install command (-JS-TW instead of -TS-TW in JavaScript). Never run shadcn init; call neuctra-ui-setup action fix-effects after installing.",
      sections: effects.sections?.filter(({ effects: e }) => Array.isArray(e)).map(({ section, effects: list }) => ({
        section,
        effects: list.map(({ role, use, pick, alternatives }) => ({
          role,
          use: clip(use, 170),
          pick,
          ...(alternatives?.length && { alternatives: alternatives.slice(0, 2) }),
        })),
      })),
      rules: effects.rules,
    };
  }
  if (budget !== "small") return effects;
  return {
    intensity: effects.intensity,
    mood: effects.mood,
    install: effects.install,
    sections: effects.sections?.filter(({ effects: e }) => !String(e).startsWith("none")),
    rules: effects.rules,
  };
}

const LANDING_KEEP = {
  normal: ["brief", "coreRules", "antiGenericRules", "rhythm", "nextStep"],
  small: ["brief", "nextStep"],
};

function compactLanding(landingPlan, budget) {
  if (!landingPlan || landingPlan.note) return landingPlan;
  const out = Object.fromEntries(LANDING_KEEP[budget].filter((key) => landingPlan[key] !== undefined).map((key) => [key, landingPlan[key]]));
  if (budget === "normal" && out.brief) {
    const { archetype, direction, ...brief } = out.brief;
    out.brief = {
      ...brief,
      archetype: archetype && { id: archetype.id, name: archetype.name, story: archetype.story, sequence: archetype.sequence },
      // Each signature's description and adapt note come with its code (neuctra-ui-design { signatures }).
      plan: brief.plan?.map(({ description, why, ...entry }) => entry),
      ...(direction && { direction: Object.fromEntries(Object.entries(direction).map(([axis, value]) => [axis, value && typeof value === "object" ? (({ alternatives, why, ...rest }) => rest)(value) : value])) }),
    };
  }
  if (budget === "small" && out.brief) {
    out.brief = {
      archetype: out.brief.archetype?.name ?? out.brief.archetype,
      plan: out.brief.plan.map(({ slot, id, name, job, hasCode }) => ({ slot, id, name, job, hasCode })),
      usedIds: out.brief.usedIds,
    };
  }
  out.more = "Known pitfalls, craft, motion, technical and remix rules come with the section code: neuctra-ui-design { signatures: [...] }.";
  return out;
}

/** Reshapes a full neuctra-ui-design result for the budget. full returns it unchanged. */
export function applyDesignBudget(result, { budget = defaultBudget(), registry, sharedRules = true } = {}) {
  if (budget === "full" || !result || result.error || result.status) return result;
  const { components, designRules, designUi = {}, landingPlan, uxRules, layout, implementationContract, ...rest } = result;
  const { components: _matches, seoGuidance, effectsPlan, ...ui } = designUi;
  return {
    budget,
    ...rest,
    uxRules: uxRules && { matchedSignals: uxRules.matchedSignals?.map(({ id, label }) => ({ id, label })), ruleNumbers: uxRules.ruleNumbers },
    layout: layout && (budget === "small"
      ? { id: layout.id, name: layout.name, outline: layout.outline }
      : { id: layout.id, name: layout.name, confidence: layout.confidence, purpose: layout.purpose, outline: layout.outline, responsiveNotes: layout.responsiveNotes }),
    components: compactComponents(result, registry, budget),
    designUi: { ...ui, effectsPlan: compactEffects(effectsPlan, budget), seoGuidance: compactSeo(seoGuidance, budget) },
    ...(designRules && { designRules: compactRules(designRules, budget, sharedRules) }),
    ...(implementationContract && {
      implementationContract: budget === "small"
        ? { sourcePolicy: implementationContract.sourcePolicy, must: implementationContract.must, never: implementationContract.never }
        : implementationContract,
    }),
    ...(landingPlan && { landingPlan: compactLanding(landingPlan, budget) }),
  };
}

/** The lighter output=plan brief (no uxRules/landing) under the same budget. */
export function applyPlanBudget(brief, { budget = defaultBudget(), registry, sharedRules = true } = {}) {
  if (budget === "full" || !brief || brief.error || brief.status) return brief;
  const { components, designRules, seoGuidance, effectsPlan, ...rest } = brief;
  const matches = components?.matches ?? [];
  return {
    budget,
    ...rest,
    components: compactComponents({ components: { components: matches.map((m) => ({ name: m.name, import: `import { ${m.name} } from '${m.importFrom ?? "@neuctra/ui"}';`, description: m.description })), total: matches.length } }, registry, budget),
    effectsPlan: compactEffects(effectsPlan, budget),
    seoGuidance: compactSeo(seoGuidance, budget),
    ...(designRules && { designRules: compactRules({
      stylingRules: designRules.stylingRules,
      antiAiDesignRules: designRules.antiAiDesignRules,
      goldenRule: designRules.goldenRule,
      rules: Object.values(designRules.productDesignRules ?? {}).flat(),
    }, budget, sharedRules) }),
  };
}
