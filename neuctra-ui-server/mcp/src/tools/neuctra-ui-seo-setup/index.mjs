import { z } from "zod";
import { FRAMEWORKS } from "../../seo.mjs";

const FRAMEWORK_OPTIONS = ["auto", ...FRAMEWORKS, "remix"];

const RULE_GROUPS = {
  "on-page": ["on_page_checklist"],
  technical: ["technical_seo"],
  performance: ["on_page_checklist"],
  frameworks: ["technical_seo"],
  "launch-checklist": ["validation", "reporting"],
  geo: ["geo_checklist", "off_page_seo"],
  aeo: ["aeo_checklist"],
  local: ["local_seo"],
  // Ids used by data/layouts.json.
  "keywords-intent": ["on_page_checklist"],
  "meta-checklist": ["on_page_checklist"],
  "page-templates": ["on_page_checklist"],
  schema: ["on_page_checklist"],
  faq: ["aeo_checklist"],
  eeat: ["aeo_checklist", "geo_checklist"],
  "site-wide": ["technical_seo"],
};

function selectGuideSections(seoGuide, ruleIds) {
  if (!ruleIds?.length) return {};
  const keys = new Set(ruleIds.flatMap((id) => RULE_GROUPS[id] ?? []));
  return Object.fromEntries([...keys].filter((key) => seoGuide[key] !== undefined).map((key) => [key, seoGuide[key]]));
}

/** Keeps only the implementation note for the requested framework; auto keeps them all. */
function selectCommonFixes(commonFixes, framework) {
  if (!commonFixes) return undefined;
  return {
    description: commonFixes.description,
    order: commonFixes.order,
    fixes: commonFixes.fixes.map(({ frameworks = {}, ...fix }) => {
      if (framework === "auto") return Object.keys(frameworks).length ? { ...fix, frameworks } : fix;
      return frameworks[framework] ? { ...fix, frameworkNote: frameworks[framework] } : fix;
    }),
  };
}

/** Builds context from the current SEO Agent Rules schema. */
export function buildSeoGuideContext(seoGuide, { framework = "auto", ruleIds } = {}) {
  if (!seoGuide) return null;

  const selected = ruleIds?.length ? selectGuideSections(seoGuide, ruleIds) : {
    on_page_checklist: seoGuide.on_page_checklist,
    technical_seo: seoGuide.technical_seo,
    off_page_seo: seoGuide.off_page_seo,
    local_seo: seoGuide.local_seo,
    geo_checklist: seoGuide.geo_checklist,
    aeo_checklist: seoGuide.aeo_checklist,
    validation: seoGuide.validation,
    reporting: seoGuide.reporting,
  };

  const checklists = [
    ...(selected.on_page_checklist ?? []),
    ...(selected.geo_checklist ?? []),
    ...(selected.aeo_checklist ?? []),
  ];

  return {
    version: seoGuide.version,
    name: seoGuide.name,
    role: seoGuide.role,
    workflow: seoGuide.workflow,
    mode: seoGuide.mode,
    framework: {
      requested: framework,
      detectedFromProjectContext: framework === "auto",
      projectContextRequiredForDetection: framework === "auto",
      frameworkSpecificImplementation: "Follow the detected framework's existing metadata, rendering, routing, and asset conventions. common_fixes includes short framework notes where the fix differs; confirm them against the installed version.",
    },
    ...selected,
    // The page builder asks for rule groups and keeps its smaller response.
    ...(!ruleIds?.length && seoGuide.common_fixes && { common_fixes: selectCommonFixes(seoGuide.common_fixes, framework) }),
    // Kept for the page builder's existing response contract.
    seoRules: checklists,
    implementationSteps: seoGuide.workflow,
    safeImplementation: seoGuide.safe_implementation,
    validation: selected.validation ?? seoGuide.validation,
    reporting: selected.reporting ?? seoGuide.reporting,
    references: seoGuide.references,
    principle: seoGuide.principle,
  };
}

const SECTION_IDS = ["on-page", "technical", "geo", "aeo", "local", "launch-checklist", "common-fixes"];

/** The names of every check, so the assistant asks only for the parts it needs. */
function seoOverview(guide) {
  const names = (list = []) => list.map(({ name }) => name);
  return {
    workflow: guide.workflow,
    safeImplementation: guide.safe_implementation,
    sections: {
      "on-page": names(guide.on_page_checklist),
      technical: Object.keys(guide.technical_seo ?? {}),
      geo: names(guide.geo_checklist),
      aeo: names(guide.aeo_checklist),
      local: "Only for a business that serves a local area.",
      "launch-checklist": "Checks and tools to verify the result, and how to report it.",
      "common-fixes": (guide.common_fixes?.fixes ?? []).map(({ name, priority }) => `${name} (${priority})`),
    },
    nextStep: "Call again with sections set to the parts this page needs, usually on-page and common-fixes, for their full rules and fixes.",
  };
}

export function registerNeuctraUiSeoSetupTool(server, { seoGuide }) {
  server.registerTool(
    "neuctra-ui-seo-setup",
    {
      title: "Neuctra UI SEO setup guide",
      description:
        "Return the current SEO Agent Rules: a short overview first, then the full text of the sections you ask for. For planning or carrying out an evidence-based SEO review in a Neuctra UI project. Covers technical and on-page SEO, GEO, AEO, local and off-page SEO, safe implementation, validation, and reporting. Includes a prioritized common-fixes guide (empty initial HTML, lost social images, inaccurate claims, stale URLs, unsafe schema, and more) with detection, fix, and verification steps. The default mode is read-only audit; implementation should follow the guide and existing project conventions. It does not guarantee rankings, indexing, rich results, or AI citations.",
      inputSchema: {
        framework: z
          .enum(FRAMEWORK_OPTIONS)
          .default("auto")
          .describe("Project framework. With auto, inspect projectContext and repository files before choosing framework-specific implementation details."),
        projectContext: z
          .string()
          .optional()
          .describe("Optional package.json, framework/router configuration, or brief project details. Used as evidence when framework is auto."),
        sections: z
          .array(z.enum(SECTION_IDS))
          .optional()
          .describe("Only these parts of the guide, to save context: on-page, technical, geo, aeo, local, launch-checklist, common-fixes. Omit for a short overview of all of them."),
      },
    },
    async ({ framework, projectContext, sections }) => {
      if (seoGuide && !sections?.length) return { content: [{ type: "text", text: JSON.stringify(seoOverview(seoGuide)) }] };
      // "common-fixes" maps to no checklist group, so asking for it alone returns only the fixes.
      const built = buildSeoGuideContext(seoGuide, { framework, ruleIds: sections });
      // seoRules and implementationSteps repeat the checklists and workflow for the page builder; the tool sends them once.
      const { seoRules, implementationSteps, ...response } = built ?? {};
      if (sections?.includes("common-fixes") && seoGuide?.common_fixes) response.common_fixes = selectCommonFixes(seoGuide.common_fixes, framework);
      if (!built) {
        return {
          isError: true,
          content: [{ type: "text", text: "SEO guide data was not loaded into this server." }],
        };
      }
      response.framework.projectContext = projectContext ?? null;

      return {
        content: [{ type: "text", text: JSON.stringify(response) }],
      };
    },
  );
}
