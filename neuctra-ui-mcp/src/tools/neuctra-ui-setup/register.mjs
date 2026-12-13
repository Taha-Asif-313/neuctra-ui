import { z } from "zod";
import { setupNeuctraUi } from "./index.mjs";
import { SITE_TYPES } from "../neuctra-ui-page-builder/discovery.mjs";
import { SEO_LEVELS } from "./seo.mjs";

export function registerNeuctraUiSetupTool(server, data = {}) {
  server.registerTool(
    "neuctra-ui-setup",
    {
      title: "Set up a Neuctra UI project: framework, packages, theme, site type, utilities, effects and SEO",
      description: "Sets up everything a Neuctra UI project needs. action=analyze first (framework, Neuctra install, theme files); action=theme returns the theme tokens only; action=setup asks step by step (setupMode, then on a fresh setup the website type and SEO level: ask each needsInput and call again with the answer), then scaffolds the framework if needed, runs @neuctra/ui-cli init (theme, providers, Tailwind v4), adds utilities (cn(), motion, typography for content sites), the Aceternity UI / React Bits effects layer (not for classic sites; never shadcn init) and project SEO (basic or pro) without overwriting files, and saves choices in neuctra.config.json. Re-run after npx shadcn add to theme new effect files. Page SEO audits: neuctra-ui-seo-setup.",
      inputSchema: {
        action: z.enum(["analyze", "setup", "theme"]).default("analyze").describe("analyze first; setup performs the workflow; theme returns the theme tokens and mappings only."),
        projectPath: z.string().optional().describe("Project directory; defaults to the MCP client's current working directory."),
        framework: z.enum(["nextjs", "vite", "remix", "react-router"]).optional().describe("Framework selected by the user. With no preference, the recommended default is Next.js App Router with TypeScript and Tailwind CSS v4."),
        setupMode: z.enum(["cli", "manual"]).optional().describe("Use the setup CLI workflow, or return manual setup instructions."),
        language: z.enum(["ts", "js"]).optional().describe("TypeScript or JavaScript. Defaults to the project's language, or TypeScript for a new project."),
        primaryColor: z.string().optional().describe("Brand accent as a hex color (e.g. #2563eb). Defaults to the Neuctra green #00c214."),
        staticExport: z.boolean().optional().describe("Next.js only: add output: \"export\" to next.config (merged, not overwritten). Off by default because it disables API routes, server rendering and image optimization."),
        confirmClear: z.boolean().optional().describe("Explicit confirmation to remove files from a populated unrecognized directory before scaffolding."),
        effects: z.array(z.enum(["aceternity", "react-bits"])).optional().describe("Effect libraries to add on top of Neuctra UI. Defaults to both; pass [] for Neuctra UI only."),
        mcpClient: z.enum(["claude", "cursor", "vscode", "codex", "none"]).optional().describe("Agent to register the shadcn MCP server for (search/install Aceternity and React Bits). Defaults to claude (.mcp.json); codex returns the config.toml snippet."),
        reinitialize: z.boolean().optional().describe("Re-run the Neuctra CLI on a project that already has Neuctra UI. Off by default: existing projects keep their customised theme and providers and only get the effects layer. Passing primaryColor also re-runs it."),
        confirmReplace: z.boolean().optional().describe("Explicit confirmation to replace an existing detected framework with a different one."),
        siteType: z.enum(Object.keys(SITE_TYPES)).optional().describe("The user's answer to the website type question. Sets effects (none for classic), extra packages (typography for content sites) and the structured data type; saved for neuctra-ui-design."),
        siteTypeDetails: z.string().optional().describe("For siteType custom: the user's own description of the site."),
        seo: z.enum(Object.keys(SEO_LEVELS)).optional().describe("Project SEO to write: none, basic or pro. Page-level SEO stays in neuctra-ui-seo-setup."),
        siteName: z.string().optional().describe("Site or business name, for titles, the manifest and structured data. Needed for basic and pro SEO."),
        siteDescription: z.string().optional().describe("One-sentence site description for the meta description. Needed for basic and pro SEO; never invent it."),
        siteUrl: z.string().optional().describe("Live URL such as https://example.com, for canonical URLs, robots and the sitemap. Optional; a placeholder is used until it is set."),
      },
    },
    async (input) => {
      try {
        const result = await setupNeuctraUi(input, { theme: data.theme });
        return { content: [{ type: "text", text: JSON.stringify(result) }] };
      } catch (error) {
        return { isError: true, content: [{ type: "text", text: `Neuctra UI setup failed: ${error.message}` }] };
      }
    },
  )
}
