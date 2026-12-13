import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { loadDataFromDisk } from "./load-data.mjs";
import { registerNeuctraUiSetupTool } from "./tools/neuctra-ui-setup/register.mjs";
import { registerGetNeuctraUiComponentTool } from "./tools/get-neuctra-ui-component/index.mjs";
import { registerNeuctraUiPageBuilderTool } from "./tools/neuctra-ui-page-builder/index.mjs";
import { registerNeuctraUiDesignFromPromptTool } from "./tools/neuctra-ui-design-from-prompt/index.mjs";
import { registerValidateUiCodeTool } from "./tools/validate-ui-code/index.mjs";
import { registerCheckNeuctraUiRegistryTool } from "./tools/check-neuctra-ui-registry/index.mjs";
import { registerNeuctraUiThemeSetupTool } from "./tools/neuctra-ui-theme-setup/index.mjs";
import { registerGetDesignRulesTool } from "./tools/get-design-rules/index.mjs";
import { registerNeuctraUiSeoSetupTool } from "./tools/neuctra-ui-seo-setup/index.mjs";
import { registerNeuctraUiLandingDesignTool } from "./tools/neuctra-ui-landing-design/index.mjs";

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
Workflow: neuctra-ui-setup (action=analyze, then setup: installs @neuctra/ui, its theme and the Aceternity UI + React Bits effects layer) -> neuctra-ui-page-builder for app and content pages, or neuctra-ui-landing-design for story-led marketing pages (neuctra-ui-design-from-prompt does planning and a code skeleton in one call) -> get-neuctra-ui-component for exact props -> build -> validate-ui-code.
Neuctra UI components are the source of every control and surface (forms, buttons, cards, dialogs, navigation, toasts, tours) and its theme tokens colour everything. Aceternity UI and React Bits (through the shadcn MCP server) are only for backgrounds, text, hover and motion effects, following the effectsPlan the page builder returns. Never run shadcn init in a Neuctra project. After every npx shadcn add, call neuctra-ui-setup again: it keeps the theme and patches the installed effect files. Follow the craftRules in the brief.
Always ask before designing, in two steps. Step 1, before anything else: ask what kind of website it is (product landing page, services website, business landing page, WordPress-style content site, classic traditional non-modern design, e-commerce store, e-commerce product landing page, web app or dashboard, or something custom). The page builder, design-from-prompt and landing-design tools return this question first; show every option, wait for the answer, and pass it as siteType on every later design call. Step 2: they then return questions about style and reference sites, animation level, main action, audience and brand colour. Ask those, wait for the answers, and pass them back as preferences. Design to the user's stated taste, not a default template. Skip the questions only when the user says to just build it.`;

export function createServer(inputData = loadDataFromDisk()) {
  const data = withEmbeddedComponentRules(inputData);
  const server = new McpServer({ name: "neuctra-ui", version: "0.5.0" }, { instructions: SERVER_INSTRUCTIONS });

  registerNeuctraUiSetupTool(server, data);
  registerGetNeuctraUiComponentTool(server, data.registry);
  registerNeuctraUiPageBuilderTool(server, data);
  registerNeuctraUiDesignFromPromptTool(server, data);
  registerValidateUiCodeTool(server, data);
  registerCheckNeuctraUiRegistryTool(server, data);
  registerNeuctraUiThemeSetupTool(server, { theme: data.theme });
  registerGetDesignRulesTool(server, {
    theme: data.theme,
    aiDesignRules: data.aiDesignRules,
  });
  registerNeuctraUiSeoSetupTool(server, { seoGuide: data.seoGuide });

  // Callers that pass imported data, such as the hosted Worker, may not supply
  // these two files yet. Skip the tool rather than failing every request.
  if (data.landingDesign && data.landingPatterns) {
    registerNeuctraUiLandingDesignTool(server, {
      landingDesign: data.landingDesign,
      landingPatterns: data.landingPatterns,
    });
  }

  return server;
}
