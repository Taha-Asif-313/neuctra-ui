const BLOCK_NAMES = [
  "core",
  "layout",
  "components",
  "accessibilityInteraction",
  "modernDesign",
  "uxLaws",
  "antiAiDesignRules",
  "website",
];
/** "theme" holds the colour and anti-AI rules that come with every plan. */
export const RULE_GROUPS = ["theme", ...BLOCK_NAMES];

// Package components read these variables, so one block restyles the whole site.
const CORNERS = {
  smooth: ":root { --radius-sm: 0.5rem; --radius-md: 0.75rem; --radius-lg: 1rem; --radius-xl: 1.25rem; --radius-2xl: 1.75rem; --radius-3xl: 2rem; }",
  plain: ":root { --radius-xs: 0; --radius-sm: 0; --radius-md: 0; --radius-lg: 0; --radius-xl: 0; --radius-2xl: 0; --radius-3xl: 0; }",
  circular: ":root { --radius-sm: 0.75rem; --radius-md: 1.5rem; --radius-lg: 1.5rem; --radius-xl: 2rem; --radius-2xl: 2.5rem; --radius-3xl: 3rem; }",
};
export const CORNER_STYLES = Object.keys(CORNERS);

/** The rules every website (not an app screen) must follow, in full, with the CSS for the chosen corners. */
export function getWebsiteRules(aiDesignRules, { corners = "smooth" } = {}) {
  return {
    note: "Compulsory for every website page (app screens are exempt). Where another rule, layout or signature disagrees, these win.",
    rules: aiDesignRules.blocks?.website ?? [],
    corners: { style: corners, css: CORNERS[corners], where: "Put this in the global CSS after the Tailwind and @neuctra/ui imports, then use rounded-md, rounded-lg, rounded-xl and rounded-2xl as usual." },
  };
}

function makeProductDesignRules(aiDesignRules, blockNames, sectionNumbers) {
  const selected = sectionNumbers ? new Set(sectionNumbers) : null;
  return Object.fromEntries(
    blockNames
      .filter((name) => name !== "antiAiDesignRules")
      .map((name) => [
        name,
        (aiDesignRules.blocks?.[name] ?? []).filter((section) => !selected || selected.has(section.number)),
      ])
      .filter(([, sections]) => sections.length),
  );
}

export function getDesignRulesContext(theme, aiDesignRules, sectionNumbers, requestedBlocks) {
  const { rules, antiAiLookRules } = theme;
  const availableBlocks = aiDesignRules.blocks ?? {};
  const requested = requestedBlocks?.length
    ? requestedBlocks
    : sectionNumbers
      ? BLOCK_NAMES.filter((name) => name === "antiAiDesignRules" || (availableBlocks[name] ?? []).some((section) => sectionNumbers.includes(section.number)))
      : ["core", "antiAiDesignRules"];
  const blockNames = [...new Set(requested)];

  return {
    stylingRules: rules,
    antiAiDesignRules: {
      ...(availableBlocks.antiAiDesignRules?.length && { productDesign: availableBlocks.antiAiDesignRules }),
      theme: antiAiLookRules,
    },
    productDesignRules: makeProductDesignRules(aiDesignRules, blockNames, sectionNumbers),
    ...(aiDesignRules.goldenRule && { goldenRule: aiDesignRules.goldenRule }),
  };
}

/** What get-neuctra-ui-component returns for rules and ruleGroups. */
export function lookUpRules({ theme, aiDesignRules }, { rules, ruleGroups }) {
  const numbered = Object.values(aiDesignRules.blocks ?? {}).flat().filter(({ number }) => rules?.includes(number));
  const missing = (rules ?? []).filter((number) => !numbered.some((rule) => rule.number === number));
  return {
    ...(rules?.length && { rules: numbered }),
    ...(missing.length && { notFound: missing }),
    ...(ruleGroups?.length && Object.fromEntries(ruleGroups.map((name) => [name, name === "theme" ? [...theme.rules, ...theme.antiAiLookRules] : aiDesignRules.blocks?.[name] ?? []]))),
  };
}
