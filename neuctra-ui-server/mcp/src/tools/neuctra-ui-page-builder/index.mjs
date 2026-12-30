import { findNeuctraUiComponents } from "../get-neuctra-ui-component/index.mjs";
import { getDesignRulesContext } from "../../utils/design-rules.mjs";
import { buildSeoGuideContext } from "../neuctra-ui-seo-setup/index.mjs";
import { selectDesignVariants } from "./variants.mjs";
import { buildEffectsPlan } from "./effects-plan.mjs";
import { buildDiscovery, pageTypeForSite, siteTypeBrief, withSiteTypeDefaults } from "./discovery.mjs";


export function getLayouts(layoutData) {
  const grouped = (layoutData?.layoutGroups ?? []).flatMap((group) =>
    (group.layouts ?? []).map((layout) => ({ ...layout, category: layout.category ?? group.id, categoryName: group.name })),
  );
  const legacy = layoutData?.layouts ?? [];
  return [...grouped, ...legacy];
}

export function resolveLayout(request, requestedType, layoutData) {
  const layouts = getLayouts(layoutData);
  if (requestedType !== "auto") {
    const explicit = layouts.find((layout) => layout.id === requestedType);
    if (explicit) return { layout: explicit, confidence: 1, evidence: [`Explicit page type: ${requestedType}`] };
  }

  const normalized = request.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const scored = layouts
    .filter((layout) => layout.id !== "custom")
    .map((layout) => {
      let score = 0;
      const evidence = [];
      for (const alias of layout.aliases ?? []) {
        const phrase = alias.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        if (phrase && (` ${normalized} `).includes(` ${phrase} `)) {
          const weight = 5 + Math.min(phrase.split(" ").length, 4) * 2;
          score += weight;
          evidence.push(`layout phrase: ${alias}`);
        }
      }
      for (const keyword of layout.keywords ?? []) {
        const term = keyword.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        if (term && (` ${normalized} `).includes(` ${term} `)) {
          score += 2;
          evidence.push(`topic: ${keyword}`);
        }
      }
      return { layout, score, evidence, specificity: Math.max(...(layout.aliases ?? []).map((alias) => alias.split(/\s+/).length), 0) };
    })
    .sort((a, b) => b.score - a.score || b.specificity - a.specificity);

  const best = scored[0];
  const custom = layouts.find((layout) => layout.id === "custom") ?? layouts[0];
  if (!best || best.score === 0) {
    return { layout: custom, confidence: 0.25, evidence: ["No specific page pattern detected; use a custom structure based on the stated task."] };
  }
  const nextScore = scored[1]?.score ?? 0;
  return {
    layout: best.layout,
    confidence: Math.min(0.98, 0.55 + best.score / (best.score + nextScore + 4)),
    evidence: best.evidence.slice(0, 8),
  };
}

const APP_MOTION_CATEGORIES = new Set(["saas-app", "forms", "tools"]);
const APP_MOTION_LAYOUTS = new Set(["checkout", "shopping-cart", "order-confirmation", "documentation"]);

export function getPageKind(layout) {
  return APP_MOTION_CATEGORIES.has(layout.category) || APP_MOTION_LAYOUTS.has(layout.id) ? "app" : "marketing";
}

/** Questions the agent must ask the user before a brief is built, or null when answered or skipped. */
export function getDiscovery(data, { request, pageType = "auto", preferences = {}, skipQuestions = false }) {
  const { layout } = resolveLayout(request, pageTypeForSite(pageType, preferences), data.layouts);
  return layout ? buildDiscovery({ request, layout, pageKind: getPageKind(layout), preferences, skipQuestions }) : null;
}

export function getMotionGuidance(motion, layout) {
  if (!motion) return null;
  const { byPageKind, ...guide } = motion;
  const pageKind = getPageKind(layout);
  return { ...guide, pageKind, forThisPage: byPageKind?.[pageKind] };
}

// UX law sections (block "uxLaws"). Universal laws apply everywhere; the rest follow the page kind.
const UX_LAWS_UNIVERSAL = [67, 68, 69, 70, 72, 75, 76];
const UX_LAWS_MARKETING = [71];
const UX_LAWS_APP = [73, 74];

export function getUxLawNumbers(layout, pageKind) {
  const commerceOrForm = layout.category === "commerce" || layout.category === "forms";
  return [
    ...UX_LAWS_UNIVERSAL,
    ...(pageKind === "marketing" || commerceOrForm ? UX_LAWS_MARKETING : []),
    ...(pageKind === "app" || commerceOrForm ? UX_LAWS_APP : []),
  ];
}

export function detectTaskSignals(request) {
  return [
    ["create", /\b(create|build|make|new|design)\b/i],
    ["review", /\b(review|view|inspect|monitor|track|activity|analytics)\b/i],
    ["search", /\b(search|find|filter|sort)\b/i],
    ["edit", /\b(edit|update|change|manage|configure)\b/i],
    ["complete", /\b(complete|submit|checkout|send|publish|save|convert|upload)\b/i],
    ["compare", /\b(compare|pricing|plan|option|alternative)\b/i],
  ].filter(([, pattern]) => pattern.test(request)).map(([signal]) => signal);
}

// Words that frame a page request rather than name what is on it. Left in, "page"
// alone matches Pagination, Container and TableOfContents for every layout.
const FRAMING_WORDS = new Set([
  "a", "an", "the", "and", "for", "of", "to", "with", "in", "on", "at", "by",
  "i", "me", "my", "we", "our", "us", "your", "need", "want", "please",
  "build", "create", "make", "design", "redesign", "generate", "add",
  "page", "pages", "screen", "screens", "site", "website", "web", "app", "application",
  "new", "modern", "simple", "clean", "nice", "beautiful", "professional",
]);

/** The request minus framing words, so it searches for what goes on the page. */
export function requestTopic(request) {
  return String(request).toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ")
    .filter((word) => word && !FRAMING_WORDS.has(word)).join(" ");
}

export function getComponentGuidance(registry, request, layout) {
  const candidates = new Map();
  const topic = requestTopic(request);
  const queries = [...(topic ? [topic] : []), ...(layout.componentQueries ?? [])];
  for (const query of queries) {
    for (const component of findNeuctraUiComponents(registry, query, { limit: query === topic ? 4 : 2 })) {
      if (!candidates.has(component.name)) candidates.set(component.name, component);
      if (candidates.size >= 12) return [...candidates.values()];
    }
  }
  return [...candidates.values()];
}

export function buildPageBrief(data, { request, pageType = "auto", framework = "auto", preferences: answers = {}, variation = 0, avoid = [] } = {}) {
  const preferences = withSiteTypeDefaults(answers);
  const site = siteTypeBrief(preferences);
  const { layout, confidence, evidence } = resolveLayout(request, pageTypeForSite(pageType, preferences), data.layouts);
  if (!layout) {
    return { error: "No layouts are configured. Add layout recipes to data/layouts.json." };
  }

  const components = getComponentGuidance(data.registry, request, layout);
  const pageKind = getPageKind(layout);
  const designRuleNumbers = layout.designRuleNumbers
    ? [...new Set([...layout.designRuleNumbers, 57, 48, ...getUxLawNumbers(layout, pageKind)])]
    : undefined;
  const design = getDesignRulesContext(data.theme, data.aiDesignRules, designRuleNumbers);
  const motion = getMotionGuidance(data.aiDesignRules.motion, layout);
  const seo = buildSeoGuideContext(data.seoGuide, {
    framework,
    ruleIds: layout.seoRuleIds,
  });
  const effectsPlan = buildEffectsPlan({ request, layout, pageKind, preferences, variation, avoid });
  const signals = detectTaskSignals(request);
  const designVariants = selectDesignVariants(data.variants, { request, layoutId: layout.id, preferences });
  const preferencesToClarify = [];
  if (!preferences.visualDirection) preferencesToClarify.push("visual direction");
  if (!preferences.density) preferencesToClarify.push("content density");
  if (!preferences.primaryAction && layout.id !== "blog-page" && layout.id !== "documentation") preferencesToClarify.push("primary action");

  return {
    pageAnalysis: {
      request,
      inferredPageType: layout.id,
      layoutName: layout.name,
      layoutCategory: layout.categoryName ?? layout.category ?? "general",
      confidence,
      evidence,
      detectedTaskSignals: signals,
      userGoal: signals.length
        ? `Support the requested ${signals.join(", ")} task with a clear primary path.`
        : "Use the requested page outcome to define the primary path without adding unrelated features.",
    },
    ...(site && { siteType: { ...site, instruction: "Shape the whole page to this kind of website. Its guidance overrides generic layout and effects defaults where they conflict." } }),
    layout: {
      id: layout.id,
      purpose: layout.purpose,
      outline: layout.outline,
      responsiveNotes: layout.responsiveNotes,
      userPreferences: preferences,
      preferencesToClarify,
    },
    components: {
      source: "@neuctra/ui component registry",
      matches: components,
      instruction: "Use these exact exports and documented props. If a required component is absent from the matches, call get-neuctra-ui-component for that need before inventing a pattern.",
    },
    ...(designVariants && { designVariants }),
    designRules: design,
    ...(motion && { motion }),
    effectsPlan,
    // Signed-in SaaS screens are not indexed, so they skip the SEO guide.
    seoGuidance: layout.category === "saas-app"
      ? { note: "Private application screen: set noindex (robots meta) and skip SEO work. Use neuctra-ui-seo-setup only for public pages." }
      : seo ? {
      framework: seo.framework,
      relevantRules: seo.seoRules,
      implementationSteps: seo.implementationSteps,
      layoutSpecificNotes: layout.seoNotes,
    } : null,
    implementationInstructions: [
      "Use the selected layout as a starting structure and adapt its sections to the exact request.",
      "Keep the primary task visually clear; do not add sections that do not serve the request.",
      ...(designVariants ? ["Build the navigation shell, page header, stat cards and dashboard grid from designVariants.selections. Use the recommended variant unless an alternative clearly fits the brief better; if the project already has an app shell, keep that instead."] : []),
      "Use Neuctra UI components with the exact props and semantic theme tokens from the supplied context.",
      ...(motion ? [`Add medium-level motion with Framer Motion using the motion presets: ${motion.forThisPage} Respect reduced motion and keep animated backgrounds to lines, dots or shapes in theme tokens: no gradients, glow or blur.`] : []),
      ...(effectsPlan.sections.length ? ["Apply effectsPlan section by section: install each pick with its command, wrap or layer it around the Neuctra components for that section, colour it with Neuctra tokens, and follow effectsPlan.rules for budget, mobile and reduced motion."] : []),
      "Make it responsive from 360px up: single column first, fluid type with clamp(), section padding that grows at md and lg, 44px tap targets, images with sizes and dimensions.",
      "Apply the SEO steps only when the page is public and indexable; protect private application pages.",
      "When framework is auto, inspect the project files and choose metadata and rendering APIs for the installed framework and router.",
    ],
  };
}
