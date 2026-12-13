import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { loadDataFromDisk } from "./load-data.mjs";
import { registerNeuctraUiSetupTool } from "./tools/neuctra-ui-setup/register.mjs";
import { registerGetNeuctraUiComponentTool } from "./tools/get-neuctra-ui-component/index.mjs";
import { registerNeuctraUiDesignTool } from "./tools/neuctra-ui-design/index.mjs";
import { registerValidateUiCodeTool } from "./tools/validate-ui-code/index.mjs";
import { registerCheckNeuctraUiRegistryTool } from "./tools/check-neuctra-ui-registry/index.mjs";
import { registerGetDesignRulesTool } from "./tools/get-design-rules/index.mjs";
import { registerNeuctraUiSeoSetupTool } from "./tools/neuctra-ui-seo-setup/index.mjs";

// Component design rules now live with the components. Expose them to the
// design-rules tools under the legacy "components" block so callers that ask
// for that block (including the page builder) keep receiving the same rules.
function withEmbeddedComponentRules(data) {
  const componentRules = data.registry?.search?.componentRules ?? [];
  if (!componentRules.length || data.aiDesignRules?.blocks?.components?.length) return data;
  return {
    ...data,
    aiDesignRules: {
      ...data.aiDesignRules,
      blocks: {
        ...(data.aiDesignRules?.blocks ?? {}),
        components: componentRules,
      },
    },
  };
}

const SERVER_INSTRUCTIONS = `Neuctra UI is a design agent for React websites and app UIs: it plans and builds professional, animated, responsive pages that look designed by a person, not generated.
Use it whenever the user wants a website, landing page, homepage, dashboard or any page designed, built or made to look modern or premium, even if Neuctra is not named.
Workflow: neuctra-ui-setup (action=analyze, then setup: asks the website type and SEO level, then installs @neuctra/ui, its theme, utilities, the Aceternity UI + React Bits effects layer and project SEO; action=theme returns the theme tokens) -> neuctra-ui-design (questions, then the full plan; landing-style sites also get a story plan and section code through signatures; output=code adds a starting skeleton) or output=plan for a lighter page plan -> get-neuctra-ui-component for exact props -> build -> validate-ui-code.
Neuctra UI components are the source of every control and surface (forms, buttons, cards, dialogs, navigation, toasts, tours) and its theme tokens colour everything. Aceternity UI and React Bits (through the shadcn MCP server) are only for backgrounds, text, hover and motion effects, following the effectsPlan neuctra-ui-design returns. Never run shadcn init in a Neuctra project. After every npx shadcn add, call neuctra-ui-setup again: it keeps the theme and patches the installed effect files. Follow the craftRules in the brief and the pageSpeed rules in every plan: the site must score Lighthouse mobile 90+, desktop 95+, and 100 on accessibility, best practices and SEO, so no effect, image or script may cost those scores.
Always ask before designing, in three steps. Step 1, before anything else: get the full context of what the user wants to create (what it is and for whom, what they offer, why customers choose them, pages needed, existing assets, reference sites). neuctra-ui-design returns these open questions first; ask them in a plain message, confirm what the request already says, and pass the answers as preferences.context on every later call. Never invent facts the user did not give. Step 2: ask what kind of website it is (product landing page, services website, business landing page, WordPress-style content site, classic traditional non-modern design, e-commerce store, e-commerce product landing page, web app or dashboard, or something custom). neuctra-ui-setup and neuctra-ui-design both return this question first; show every option, wait for the answer, and pass it as siteType on every later setup and design call. If setup already has the answer (its result or neuctra.config.json shows siteType), pass that to neuctra-ui-design instead of asking again. Step 3: they then return questions about style and reference sites, animation level, visuals (image placeholders, animated workflow diagrams built with Neuctra UI + Framer Motion and Aceternity UI / React Bits effects, a mix, or the user's own images), main action, audience and brand colour. With placeholders or a mix, the next call asks whether the user wants image-generation prompts. Ask those, wait for the answers, and pass them back as preferences. Design to the user's stated taste, not a default template. Every plan returns designThinking: before building, write its design note (context, metaphor, and per section your own pattern, interaction and UI elements) and show it to the user. Signatures, layouts and effect picks are references to adapt or drop, never a template to paste; invent the page's patterns from the site's context. Skip the questions only when the user says to just build it. When the plan has visuals.images, show the user every prompt (if any) with its exact file path, tell them to put the files in public/assets/, and render each slot with a themed placeholder at that path so added files appear without code changes.

Context budget: keep Neuctra UI under about 20% of your context window. Plan each page once and reuse that plan; do not re-plan a page you already have. Call get-neuctra-ui-component only for components you actually use (componentName), pass includeFoundation: false on signature calls after the first, and sharedRules: false when planning a second page. If your context window is small (about 64k tokens or less) or is filling up, pass budget: "small", build one section at a time, and keep short notes (layout id, components, signature ids, image paths) instead of re-reading old responses. Use budget: "full" only with a very large window.`;

export function createServer(inputData = loadDataFromDisk()) {
  const data = withEmbeddedComponentRules(inputData);
  const server = new McpServer({ name: "neuctra-ui", version: "0.5.0" }, { instructions: SERVER_INSTRUCTIONS });

  registerNeuctraUiSetupTool(server, data);
  registerGetNeuctraUiComponentTool(server, data.registry);
  registerNeuctraUiDesignTool(server, data);
  registerValidateUiCodeTool(server, data);
  registerCheckNeuctraUiRegistryTool(server, data);
  registerGetDesignRulesTool(server, {
    theme: data.theme,
    aiDesignRules: data.aiDesignRules,
  });
  registerNeuctraUiSeoSetupTool(server, { seoGuide: data.seoGuide });

  return server;
}
