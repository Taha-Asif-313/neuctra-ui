import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { activeRegistry, loadDataFromDisk } from "./load-data.mjs";
import { registerNeuctraUiSetupTool } from "./tools/neuctra-ui-setup/register.mjs";
import { registerGetNeuctraUiComponentTool } from "./tools/get-neuctra-ui-component/index.mjs";
import { registerNeuctraUiDesignTool } from "./tools/neuctra-ui-design/index.mjs";
import { registerValidateUiCodeTool } from "./tools/validate-ui-code/index.mjs";
import { registerCheckNeuctraUiRegistryTool } from "./tools/check-neuctra-ui-registry/index.mjs";
import { registerGetDesignRulesTool } from "./tools/get-design-rules/index.mjs";
import { registerNeuctraUiSeoSetupTool } from "./tools/neuctra-ui-seo-setup/index.mjs";
import { registerNeuctraUiDesignPlanTool } from "./tools/neuctra-ui-design-plan/index.mjs";
import { registerOpenNeuctraUiLinkTool } from "./tools/open-neuctra-ui-link/index.mjs";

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

const SERVER_INSTRUCTIONS = `Neuctra UI is a design agent for React websites and app UIs that look designed by a person, not generated. Use it whenever the user wants a website, landing page, dashboard or any page designed or made to look modern, even if Neuctra is not named.
Workflow: neuctra-ui-setup (analyze, then setup: it returns commands and files that you run and write in the user's project) -> neuctra-ui-design-plan (questions, then the catalogue: write the full design plan from it and get the user's approval) -> neuctra-ui-design (output=plan for the page rules, then sections=[ids from the plan] for their code) -> get-neuctra-ui-component for the components you use -> build -> validate-ui-code.
When the user pastes a ui.neuctra.com link, call open-neuctra-ui-link first: it returns that block's or component's current code. Adding one linked block needs no design questions. A ui.neuctra.com/studio#... /app-studio#... or /web-app-studio#... link is a page or app the user designed: call open-neuctra-studio-project and build that design as it is, without questions or a new design plan.
Ask before designing: setup and design-plan return their questions first (context, website type, style). Ask them in a plain message, wait, and pass the answers back on every later call (preferences.context, siteType). Never invent facts. Skip only when the user says to just build it. For a website, take ideas from several templates and blocks and redesign them into one new site; never copy a single template unless the user names it. Auth and billing sections already work with Neuctra Authix and Finance.
Neuctra UI components render every control and surface, coloured by its theme tokens. Aceternity UI / React Bits are only for background, text and motion effects; never run shadcn init, and call neuctra-ui-setup action fix-effects after npx shadcn add. Lighthouse must stay mobile 90+, desktop 95+, 100 on accessibility, best practices and SEO.
Context: plan each page once and keep short notes (layout id, components, signature ids). On later calls pass includeFoundation: false and sharedRules: false. With a small context window pass budget: "small".`;

export function createServer(inputData = loadDataFromDisk()) {
  const data = withEmbeddedComponentRules({ ...inputData, registry: activeRegistry(inputData.registry) });
  const server = new McpServer({ name: "neuctra-ui", version: "0.5.0" }, { instructions: SERVER_INSTRUCTIONS });

  registerNeuctraUiSetupTool(server, data);
  registerGetNeuctraUiComponentTool(server, data.registry);
  registerNeuctraUiDesignPlanTool(server, data);
  registerNeuctraUiDesignTool(server, data);
  registerValidateUiCodeTool(server, data);
  registerCheckNeuctraUiRegistryTool(server, data);
  registerGetDesignRulesTool(server, {
    theme: data.theme,
    aiDesignRules: data.aiDesignRules,
  });
  registerNeuctraUiSeoSetupTool(server, { seoGuide: data.seoGuide });
  registerOpenNeuctraUiLinkTool(server);

  return server;
}
