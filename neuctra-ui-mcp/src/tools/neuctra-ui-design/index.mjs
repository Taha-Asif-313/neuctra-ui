import { z } from "zod";
import { FRAMEWORKS } from "../../seo.mjs";
import { OUTPUT_MODES, SOURCE_POLICIES } from "../../utils/ui-policy.mjs";
import { buildPageBrief, getDiscovery, getLayouts, getPageKind } from "../neuctra-ui-page-builder/index.mjs";
import { siteTypeBrief, SITE_TYPES } from "../neuctra-ui-page-builder/discovery.mjs";
import { buildDesignFromPrompt } from "./plan.mjs";
import { getLandingGuidance, getLandingSignatures, getLandingTechniques } from "./landing.mjs";
import { buildVisualPlan } from "./visuals.mjs";
import { DESIGN_THINKING, PAGESPEED_RULES } from "../../utils/craft-rules.mjs";
import { applyDesignBudget, applyPlanBudget, BUDGETS, defaultBudget } from "../../utils/context-budget.mjs";

// Site types that get a story-led landing plan on top of the page plan.
const LANDING_SITE_TYPES = new Set(["product-landing", "services", "business-landing", "ecommerce-product", "custom"]);
const LANDING_CATEGORIES = new Set(["marketing", "portfolio", "events"]);
const LANDING_PLAN_KEYS = ["brief", "briefNote", "coreRules", "antiGenericRules", "rhythm", "motionValues", "technicalRules", "knownPitfalls", "craftRules", "remixRules", "nextStep"];

function wantsLandingPlan(preferences, layoutId, layoutCategory, pageKind) {
  if (preferences.siteType) return LANDING_SITE_TYPES.has(preferences.siteType) && pageKind === "marketing";
  return pageKind === "marketing" && LANDING_CATEGORIES.has(layoutCategory);
}

const json = (value) => ({ content: [{ type: "text", text: JSON.stringify(value) }] });

/**
 * One design call: website type and design questions first, then the page plan
 * (layout, components, rules, effects, gaps, optional code skeleton) and, for
 * landing-style sites, the story plan and section signatures.
 */
export function designPage(data, input) {
  const { request, signatures, techniques, includeFoundation, variation, avoid, skipQuestions = false } = input;
  const pageType = input.pageType ?? "auto";
  const preferences = input.preferences ?? {};
  const landingData = data.landingDesign && data.landingPatterns;
  const budget = input.budget ?? defaultBudget();

  // Ids are plain strings in the schema (an enum of every id would cost context on every turn).
  const layoutIds = getLayouts(data.layouts).map(({ id }) => id);
  if (pageType !== "auto" && !layoutIds.includes(pageType)) return { error: `Unknown pageType "${pageType}". Use auto or one of: ${layoutIds.join(", ")}` };

  // Section code and motion snippets are a follow-up step: no questions, no plan.
  if (signatures?.length || techniques?.length) {
    if (!landingData) return { error: "Landing signatures are not available in this deployment." };
    const unknownIds = (ids, known) => (ids ?? []).filter((id) => !known.includes(id));
    const badSignatures = unknownIds(signatures, data.landingDesign.catalog.map(({ id }) => id));
    if (badSignatures.length) return { error: `Unknown signatures: ${badSignatures.join(", ")}. Known: ${data.landingDesign.catalog.map(({ id }) => id).join(", ")}` };
    const badTechniques = unknownIds(techniques, (data.landingDesign.techniques ?? []).map(({ id }) => id));
    if (badTechniques.length) return { error: `Unknown techniques: ${badTechniques.join(", ")}. Known: ${data.landingDesign.techniques.map(({ id }) => id).join(", ")}` };
    return signatures?.length
      ? { useAs: `Reference code, not the answer: ${DESIGN_THINKING.principle} Rebuild it around your design note.`, pageSpeed: PAGESPEED_RULES, ...getLandingSignatures(data.landingDesign, data.landingPatterns, signatures, { includeFoundation: includeFoundation ?? true, techniques: techniques ?? [] }) }
      : { techniques: getLandingTechniques(data.landingDesign, techniques) };
  }
  if (!request || request.trim().length < 8) {
    return { error: "Describe the page or website to design in request (at least 8 characters), or pass signatures/techniques for section code." };
  }

  const discovery = getDiscovery(data, { request, pageType, preferences, skipQuestions });
  if (discovery) return discovery;

  // The lighter page plan (formerly neuctra-ui-page-builder): no UX-rule stage, gaps, landing plan or code.
  if (input.output === "plan") {
    const brief = withThinking(data, buildPageBrief(data, { request, pageType, framework: input.framework ?? "auto", preferences, variation: variation ?? 0, avoid: avoid ?? [] }), preferences);
    return applyPlanBudget(brief, { budget, registry: data.registry, sharedRules: input.sharedRules });
  }

  const result = buildDesignFromPrompt(data, { ...input, pageType, preferences });
  if (result.error) return result;

  const layout = result.layout ?? {};
  const layoutRecord = getLayouts(data.layouts).find(({ id }) => id === layout.id);
  const pageKind = layoutRecord ? getPageKind(layoutRecord) : "marketing";
  if (preferences.siteType === "classic") {
    result.landingPlan = { note: "Classic sites are traditional on purpose: no story-led motion sections or scroll effects. Build a plain, fixed-width page from the layout above, following siteType.guidance." };
  } else if (landingData && layoutRecord && wantsLandingPlan(preferences, layout.id, layoutRecord.category, pageKind)) {
    const site = siteTypeBrief(preferences);
    const described = [request, site?.label, preferences.siteTypeDetails].filter(Boolean).join(". ");
    const guidance = getLandingGuidance(data.landingDesign, described, { variation: variation ?? 0, avoid: avoid ?? [] });
    // The chosen plan and its rules only: the full catalogs stay out of an already large response.
    result.landingPlan = Object.fromEntries(LANDING_PLAN_KEYS.filter((key) => guidance[key] !== undefined).map((key) => [key, guidance[key]]));
  }
  const full = withThinking(data, result, preferences);
  return input.output === "minimal" ? full : applyDesignBudget(full, { budget, registry: data.registry, sharedRules: input.sharedRules });
}

/** Adds visuals, then the design-thinking step every plan must start from. */
function withThinking(data, result, preferences) {
  const withVis = withVisuals(data, result, preferences);
  return withVis.error ? withVis : { designThinking: DESIGN_THINKING, pageSpeed: PAGESPEED_RULES, ...withVis };
}

/** Adds the visuals block (image slots and prompts, or workflow diagrams) to non-app pages once the user chose visuals. */
function withVisuals(data, result, preferences) {
  const layoutRecord = getLayouts(data.layouts).find(({ id }) => id === result.layout?.id);
  if (!preferences.visuals || (layoutRecord && getPageKind(layoutRecord) === "app")) return result;
  const visuals = buildVisualPlan({
    preferences,
    pageId: result.layout?.id,
    layout: result.layout,
    landingSections: result.landingPlan?.brief?.plan,
    theme: data.theme,
    catalogIds: data.landingDesign?.catalog?.map(({ id }) => id) ?? [],
  });
  return visuals ? { ...result, visuals } : result;
}

export function registerNeuctraUiDesignTool(server, data) {

  server.registerTool(
    "neuctra-ui-design",
    {
      title: "Design a website or page with Neuctra UI",
      description:
        "Design any website, landing page or app screen with Neuctra UI. Asks before it plans, in steps: 1 context (open questions; pass answers as preferences.context), 2 website type (preferences.siteType), 3 style, animation, visuals, main action, audience, brand colour (and, for image placeholders, whether to write image prompts). Pass every answer on each later call. Then returns the plan: layout, @neuctra/ui components with props, design rules, effects plan (Aceternity UI / React Bits in the Neuctra theme), SEO notes, contract and gaps; landing sites also get landingPlan (section signature ids; call again with signatures for their code) and visuals (image files, sizes and prompts, or workflow diagrams). Show image prompts to the user with their file paths. output=code adds a JSX skeleton; output=plan is lighter. budget=small for low-context models; sharedRules=false for later pages. Every plan includes pageSpeed (mobile 90+, desktop 95+, accessibility/best practices/SEO 100; effects never trade these away) and designThinking: write that design note (your own patterns, interactions and UI elements from the site context) before building; picks are references, not a template.",
      inputSchema: {
        request: z.string().optional().describe("What to design: the product or business, who it is for, and what the page should achieve. Required unless you only ask for signatures or techniques."),
        pageType: z.string().default("auto").describe("auto, or a layout id to force (e.g. landing-page, pricing-page, dashboard); an unknown id returns the list."),
        framework: z.enum(["auto", ...FRAMEWORKS, "remix"]).default("auto").describe("Framework and router for framework-specific SEO guidance."),
        preferences: z.object({
          siteType: z.enum(Object.keys(SITE_TYPES)).optional().describe("Answer to the website type question."),
          siteTypeDetails: z.string().optional().describe("For siteType custom: the user's own description of the site."),
          context: z.object({
            summary: z.string().min(1),
            offer: z.string().optional(),
            differentiator: z.string().optional(),
            pages: z.string().optional(),
            assets: z.string().optional(),
            references: z.string().optional(),
          }).optional().describe("Answers to the context questions, in the user's words."),
          visuals: z.enum(["mix", "diagrams", "placeholders", "own"]).optional(),
          imagePrompts: z.boolean().optional(),
          visualDirection: z.string().optional(),
          density: z.enum(["compact", "balanced", "spacious"]).optional(),
          primaryAction: z.string().optional(),
          platform: z.enum(["desktop", "mobile", "responsive"]).default("responsive"),
          audience: z.string().optional(),
          effects: z.enum(["auto", "none", "subtle", "balanced", "expressive"]).default("auto"),
          effectsMood: z.enum(["technical", "elegant", "playful", "trust", "modern"]).optional(),
          brandColor: z.string().optional().describe("keep, suggest, or a hex."),
          variants: z.object({
            navigationShell: z.string(),
            pageHeader: z.string(),
            statCard: z.string(),
            dashboardBody: z.string(),
          }).partial().optional(),
        }).default({}).describe("The user's answers to the questions."),
        budget: z.enum(BUDGETS).optional().describe("normal (default, ~15k tokens), small (low-context models, ~7k), full (~40k, everything)."),
        sharedRules: z.boolean().optional().describe("false for later pages in a session: theme and anti-AI rules are not resent."),
        skipQuestions: z.boolean().default(false).describe("Only when the user explicitly asked to skip questions or to just build it. Otherwise the first calls return questions for the user."),
        variation: z.number().int().min(0).max(50).optional().describe("0 gives the best match; any other number gives a different archetype, direction, sections and hero background/interaction."),
        avoid: z.array(z.string()).optional().describe("Archetype, direction, signature or effect ids to avoid (e.g. aurora-waves-hero, aurora-background, Aurora), usually the usedIds of earlier pages."),
        signatures: z.array(z.string()).optional().describe("Follow-up: signature ids from landingPlan or visuals. Returns their code and motion techniques instead of a plan."),
        techniques: z.array(z.string()).optional().describe("Follow-up: motion technique ids. Returns their Framer Motion snippets."),
        includeFoundation: z.boolean().optional().describe("With signatures, also return the shared motion code and CSS. Defaults to true; set false if the project already has them."),
        detail: z.enum(["summary", "full"]).default("summary").describe("With budget full: full returns raw component specs."),
        limit: z.number().int().min(1).max(80).default(24),
        guidance: z.enum(["lean", "full", "compact", "none"]).default("lean").describe("With budget full: how much rule prose per component."),
        sourcePolicy: z.enum(SOURCE_POLICIES).default("neuctra-first").describe("neuctra-first allows scoped fallbacks for gaps; neuctra-only forbids other UI sources; universal allows any."),
        output: z.enum([...OUTPUT_MODES, "plan"]).default("brief").describe("brief (plan), code (plus JSX skeleton), minimal (routing view), plan (lighter page plan)."),
        projectContext: z.object({
          framework: z.string().optional(),
          router: z.string().optional(),
          neuctraUiVersion: z.string().optional(),
          themeTokens: z.array(z.string()).optional(),
          existingShell: z.string().optional(),
        }).default({}),
      },
    },
    async (input) => {
      const result = designPage(data, input);
      return result.error ? { isError: true, content: [{ type: "text", text: result.error }] } : json(result);
    },
  );
}
