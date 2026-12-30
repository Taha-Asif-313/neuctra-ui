import { z } from "zod";
import { DESIGN_THINKING } from "../../utils/craft-rules.mjs";
import { PREFERENCES } from "../neuctra-ui-design/index.mjs";
import { catalogFor } from "../neuctra-ui-design/sections.mjs";
import { getDiscovery } from "../neuctra-ui-page-builder/index.mjs";
import { siteTypeBrief } from "../neuctra-ui-page-builder/discovery.mjs";

const PLAN_STEPS = [
  "Write the design note first (designThinking): context, metaphor, and what only this site can say.",
  "List the pages. Use only pages the user asked for or clearly needs.",
  "For each page, choose sections from the catalogue by matching the user's real need with the text beside each id. That text says when to use the item; follow it when it names a better one.",
  "The words in [brackets] are the looks an item suits: technical, elegant, playful, trust or modern, the same values as preferences.effectsMood. First match the need, then prefer items with the chosen look. Shortlist two or three headers and footers, pick the header and footer as a pair that shares a look, and say in the plan why they fit this business.",
  "Whole website: never rebuild one template. Before writing the plan, open 2 or 3 website templates with open-neuctra-ui-link: the closest business, plus others that solve a similar need (a cleaning service can learn from home repair, moving and gardening). Compare their sections with the blocks and take the strongest idea for each job. Use at most 2 sections from any one template. Only when the user names or links a template is that one the base.",
  "Redesign every section you take: keep the idea and the working logic, and change the layout and the visual treatment, plus the interaction where a better one fits this business. Say in the plan what makes it better than the source. Give the page one type scale, spacing, corner style and motion style, so sections from different sources read as one new site. Nobody who knows the source should see a copy.",
  "Websites: plan two or three solid panels in the brand colour, never next to each other, and a real photo where it says more than words. No gradients, glow or blur. neuctra-ui-design returns the full website rules.",
  "App screens: start from a dashboard, web app or mobile app template. Pages that need sign-in or invoices: use the wired sections.",
  "A normal page has one navigation, one hero, sections that each do a different job, one closing action and one footer. A home or landing page gets 8 to 12 sections between the hero and the closing action, other website pages 4 to 8. Never use two sections for the same job, and never invent facts to fill one.",
  "Leave out anything that needs facts, photos, videos or quotes the user does not have.",
  "Where nothing in the catalogue fits, write \"custom\" as the id and describe the section. Never invent an id.",
];

const PLAN_FORMAT = `## Design note
Context, metaphor, colour, type and motion, in a few lines.

## Page: <name> (<route>)
Goal: <the one thing a visitor does here>

| # | Source (block id, or template id: part) | Why it is here | Content (the user's real facts) | Redesign (new layout, look, interaction) |
|---|---|---|---|---|

## Still needed from the user
Photos, numbers, texts and links that are missing.`;

/** Questions first, then everything the assistant needs to write a full design plan. */
export async function planDesign(data, { request, preferences = {}, skipQuestions = false, fullCatalogue = false }) {
  const discovery = getDiscovery(data, { request, pageType: "auto", preferences, skipQuestions });
  if (discovery) return discovery;
  const siteType = siteTypeBrief(preferences);
  const { catalogue, leftOut } = await catalogFor(data, fullCatalogue ? {} : preferences);
  return {
    status: "write-the-plan",
    instruction: "Write the complete design plan now, following steps and planFormat. Show it to the user and wait for their approval or changes before writing code. If the user asked you to just build it, show the plan and continue.",
    request,
    preferences,
    ...(siteType && { siteType }),
    designThinking: DESIGN_THINKING,
    steps: PLAN_STEPS,
    planFormat: PLAN_FORMAT,
    catalogue,
    ...(leftOut && { leftOut }),
    nextStep: [
      "After approval, for each page call neuctra-ui-design with output: \"plan\", a request that describes the page, and the same preferences. It returns the components, rules, effects and image list. The sections in your approved plan win over its layout.",
      "Then call neuctra-ui-design with sections: [the page's block ids, in order] to get their code. You already have the code of the templates you opened. Build the page from the redesign column, not from the source layout.",
    ],
  };
}

export function registerNeuctraUiDesignPlanTool(server, data) {
  server.registerTool(
    "neuctra-ui-design-plan",
    {
      title: "Plan a website or app with Neuctra UI",
      description:
        "Call this first for any new website, page or app screen. First returns questions (context, website type, then style, corners, animation, visuals, audience, brand colour): ask them and pass every answer on each later call. Then returns the catalogue of ready-made blocks, templates and wired sections, with when to use each, plus the steps and format for a full design plan. Write that plan, get the user's approval, then build it with neuctra-ui-design.",
      inputSchema: {
        request: z.string().trim().min(8).describe("What to design: the product or business, who it is for, and what it should achieve."),
        preferences: PREFERENCES,
        fullCatalogue: z.boolean().default(false).describe("true also lists the templates and blocks left out because they suit another kind of site or look."),
        skipQuestions: z.boolean().default(false).describe("Only when the user explicitly asked to skip questions or to just build it."),
      },
      annotations: { readOnlyHint: true },
    },
    async (input) => ({ content: [{ type: "text", text: JSON.stringify(await planDesign(data, input)) }] }),
  );
}
