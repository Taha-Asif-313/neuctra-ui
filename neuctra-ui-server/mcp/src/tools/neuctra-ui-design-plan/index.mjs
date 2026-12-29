import { z } from "zod";
import { DESIGN_THINKING } from "../../utils/craft-rules.mjs";
import { PREFERENCES } from "../neuctra-ui-design/index.mjs";
import { catalogByType } from "../neuctra-ui-design/sections.mjs";
import { getDiscovery } from "../neuctra-ui-page-builder/index.mjs";
import { siteTypeBrief } from "../neuctra-ui-page-builder/discovery.mjs";

const PLAN_STEPS = [
  "Write the design note first (designThinking): context, metaphor, and what only this site can say.",
  "List the pages. Use only pages the user asked for or clearly needs.",
  "For each page, choose sections from the catalogue by matching the user's real need with the text beside each id. That text says when to use the item; follow it when it names a better one.",
  "Whole website: one template may be the base if it truly fits. Otherwise combine blocks. App screens: start from a dashboard, web app or mobile app template. Pages that need sign-in or invoices: use the wired sections.",
  "A normal page has one navigation, one hero, 3 to 7 sections that each do a different job, one closing action and one footer. Never use two sections for the same job.",
  "Leave out anything that needs facts, photos, videos or quotes the user does not have.",
  "Where nothing in the catalogue fits, write \"custom\" as the id and describe the section. Never invent an id.",
];

const PLAN_FORMAT = `## Design note
Context, metaphor, colour, type and motion, in a few lines.

## Page: <name> (<route>)
Goal: <the one thing a visitor does here>

| # | Section id | Why it is here | Content (the user's real facts) | What to change |
|---|---|---|---|---|

## Still needed from the user
Photos, numbers, texts and links that are missing.`;

/** Questions first, then everything the assistant needs to write a full design plan. */
export async function planDesign(data, { request, preferences = {}, skipQuestions = false }) {
  const discovery = getDiscovery(data, { request, pageType: "auto", preferences, skipQuestions });
  if (discovery) return discovery;
  const siteType = siteTypeBrief(preferences);
  return {
    status: "write-the-plan",
    instruction: "Write the complete design plan now, following steps and planFormat. Show it to the user and wait for their approval or changes before writing code. If the user asked you to just build it, show the plan and continue.",
    request,
    preferences,
    ...(siteType && { siteType }),
    designThinking: DESIGN_THINKING,
    steps: PLAN_STEPS,
    planFormat: PLAN_FORMAT,
    catalogue: await catalogByType(data),
    nextStep: [
      "After approval, for each page call neuctra-ui-design with output: \"plan\", a request that describes the page, and the same preferences. It returns the components, rules, effects and image list. The sections in your approved plan win over its layout.",
      "Then call neuctra-ui-design with sections: [the page's ids, in order] to get their code, and build the page.",
    ],
  };
}

export function registerNeuctraUiDesignPlanTool(server, data) {
  server.registerTool(
    "neuctra-ui-design-plan",
    {
      title: "Plan a website or app with Neuctra UI",
      description:
        "Call this first for any new website, page or app screen. First returns questions (context, website type, then style, animation, visuals, audience, brand colour): ask them and pass every answer on each later call. Then returns the catalogue of ready-made blocks, templates and wired sections, with when to use each, plus the steps and format for a full design plan. Write that plan, get the user's approval, then build it with neuctra-ui-design.",
      inputSchema: {
        request: z.string().trim().min(8).describe("What to design: the product or business, who it is for, and what it should achieve."),
        preferences: PREFERENCES,
        skipQuestions: z.boolean().default(false).describe("Only when the user explicitly asked to skip questions or to just build it."),
      },
      annotations: { readOnlyHint: true },
    },
    async (input) => ({ content: [{ type: "text", text: JSON.stringify(await planDesign(data, input)) }] }),
  );
}
