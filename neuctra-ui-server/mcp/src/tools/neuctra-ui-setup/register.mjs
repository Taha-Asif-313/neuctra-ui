import { z } from "zod";
import { setupNeuctraUi } from "./index.mjs";
import { SITE_TYPES } from "../neuctra-ui-page-builder/discovery.mjs";
import { SEO_LEVELS } from "./seo.mjs";

export function registerNeuctraUiSetupTool(server, data = {}) {
  server.registerTool(
    "neuctra-ui-setup",
    {
      title: "Set up a Neuctra UI project: framework, packages, theme, site type, utilities, effects and SEO",
      description: "How to set up a Neuctra UI project. This server cannot see or change files: it returns the exact commands, files and steps, and you apply them in the user's project. action=analyze first (what to check in the project); action=setup asks what is missing (website type, SEO level: ask each needsInput and call again with the answer), then returns everything: framework, @neuctra/ui-cli init (theme, providers, Tailwind v4), utilities, the Aceternity UI / React Bits effects layer (not for classic sites; never shadcn init) and project SEO. action=fix-effects after npx shadcn add returns the fixes for the installed files. action=theme returns the theme tokens only. Page SEO audits: neuctra-ui-seo-setup.",
      inputSchema: {
        action: z.enum(["analyze", "setup", "fix-effects", "theme"]).default("analyze").describe("analyze first; setup returns the whole setup; fix-effects returns edits for installed effect files; theme returns the theme tokens only."),
        project: z.enum(["empty", "existing", "has-neuctra"]).optional().describe("What you found in the user's folder. has-neuctra keeps its theme and providers and only adds what is missing."),
        installed: z.array(z.string()).max(30).optional().describe("For fix-effects: names of the installed files in components/ui without extension, such as compare or meteors."),
        framework: z.enum(["nextjs", "vite", "remix", "react-router"]).optional().describe("The project's framework, or the user's choice for an empty folder. Default to recommend: Next.js App Router with TypeScript and Tailwind CSS v4."),
        language: z.enum(["ts", "js"]).optional().describe("TypeScript or JavaScript. Defaults to the project's language, or TypeScript for a new project."),
        primaryColor: z.string().optional().describe("Brand accent as a hex color (e.g. #2563eb). Defaults to the Neuctra orange #f25c0a."),
        staticExport: z.boolean().optional().describe("Next.js only: add output: \"export\" to next.config (merged, not overwritten). Off by default because it disables API routes, server rendering and image optimization."),
        effects: z.array(z.enum(["aceternity", "react-bits"])).optional().describe("Effect libraries to add on top of Neuctra UI. Defaults to both; pass [] for Neuctra UI only."),
        mcpClient: z.enum(["claude", "cursor", "vscode", "codex", "none"]).optional().describe("Agent the user works in, for the shadcn MCP server step. Defaults to claude."),
        siteType: z.enum(Object.keys(SITE_TYPES)).optional().describe("The user's answer to the website type question. Sets effects (none for classic), extra packages (typography for content sites) and the structured data type; saved for neuctra-ui-design."),
        siteTypeDetails: z.string().optional().describe("For siteType custom: the user's own description of the site."),
        seo: z.enum(Object.keys(SEO_LEVELS)).optional().describe("Project SEO to add: none, basic or pro. Page-level SEO stays in neuctra-ui-seo-setup."),
        siteName: z.string().optional().describe("Site or business name, for titles, the manifest and structured data. Needed for basic and pro SEO."),
        siteDescription: z.string().optional().describe("One-sentence site description for the meta description. Needed for basic and pro SEO; never invent it."),
        siteUrl: z.string().optional().describe("Live URL such as https://example.com, for canonical URLs, robots and the sitemap. Optional; a placeholder is used until it is set."),
      },
    },
    (input) => {
      try {
        const result = setupNeuctraUi(input, { theme: data.theme });
        return { content: [{ type: "text", text: JSON.stringify(result) }] };
      } catch (error) {
        return { isError: true, content: [{ type: "text", text: `Neuctra UI setup failed: ${error.message}` }] };
      }
    },
  )
}
