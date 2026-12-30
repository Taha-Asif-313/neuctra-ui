import { effectsSetup, EFFECTS_RULES } from "./effects.mjs";
import { effectFixes, FIXABLE } from "./patch-effects.mjs";
import { SEO_LEVELS, seoSetup } from "./seo.mjs";
import { SITE_TYPES, siteTypeQuestion } from "../neuctra-ui-page-builder/discovery.mjs";

// This server is remote: it must never touch files or run commands. It answers with the exact
// commands and files, and the user's assistant applies them in the user's project.

export const FRAMEWORKS = ["nextjs", "vite", "remix", "react-router"];
const CONFIG_KEYS = ["siteType", "siteTypeDetails", "seo", "siteName", "siteUrl", "siteDescription", "primaryColor"];
// MCP framework ids -> @neuctra/ui-cli ids.
const CLI_FRAMEWORK = { nextjs: "next", vite: "vite", remix: "remix", "react-router": "react-router" };

/** The theme configuration: semantic colour tokens, Tailwind mappings and how to start the theme. */
export function themeSetup(theme) {
  const { rules, antiAiLookRules, ...themeSetup } = theme ?? {};
  return { action: "theme", ...themeSetup, apply: "The CLI command from neuctra-ui-setup action=setup writes these tokens into the project's global CSS; pass primaryColor to change the brand colour." };
}

const scaffoldCommand = (framework, ts) => ({
  nextjs: `npx -y create-next-app@latest . ${ts ? "--ts" : "--js"} --tailwind --eslint --app --src-dir --use-npm --yes`,
  vite: `npm create -y vite@latest . -- --template ${ts ? "react-ts" : "react"} && npm install`,
  remix: "npx -y create-remix@latest . --template remix-run/remix/templates/spa --no-git-init --install --yes",
  "react-router": "npx -y create-react-router@latest . --no-git-init --install --yes",
})[framework];

const cnFile = (ts) => ts
  ? 'import { clsx, type ClassValue } from "clsx";\nimport { twMerge } from "tailwind-merge";\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs));\n}\n'
  : 'import { clsx } from "clsx";\nimport { twMerge } from "tailwind-merge";\n\nexport function cn(...inputs) {\n  return twMerge(clsx(inputs));\n}\n';

/** The same token CSS the CLI writes, built from data/theme.json, for manual setups. */
function buildManualCss(theme, primaryColor) {
  const tokens = theme?.tokens ?? [];
  const value = (token, mode) => {
    if (token.token === "primary" || token.token === "ring") return primaryColor ?? token[mode];
    return token[mode];
  };
  const block = (mode) => tokens.map((t) => `  --${t.token}: ${value(t, mode)};`).join("\n");
  const mapping = tokens.map((t) => `  --color-${t.token}: var(--${t.token});`).join("\n");
  return `@import "tailwindcss";
@source "../node_modules/@neuctra/ui"; /* path from THIS css file to node_modules/@neuctra/ui */

@custom-variant dark (&:where(.dark, .dark *));

/* NEUCTRA_THEME_START */
:root {
${block("light")}
}

.dark {
${block("dark")}
}

@theme inline {
${mapping}
}

@layer base {
  body {
    background-color: var(--background);
    color: var(--foreground);
  }
}
/* NEUCTRA_THEME_END */`;
}

/** What to do when the CLI cannot run. */
function withoutCli(framework, theme, primaryColor) {
  const provider = {
    nextjs: 'Create app/providers.tsx ("use client") exporting Providers that renders <ThemeProvider><ToastProvider>{children}</ToastProvider></ThemeProvider> (both from "@neuctra/ui"); wrap {children} in <Providers> inside <body> of app/layout.tsx; add suppressHydrationWarning to <html>; put <script dangerouslySetInnerHTML={{ __html: <getThemeScript() output> }} /> in <head>.',
    vite: 'In src/main.tsx wrap <App /> in <ThemeProvider><ToastProvider>…</ToastProvider></ThemeProvider> from "@neuctra/ui"; paste the getThemeScript() output into a <script> at the top of <head> in index.html.',
    remix: 'In app/root.tsx wrap <Outlet /> in <ThemeProvider><ToastProvider>…</ToastProvider></ThemeProvider> from "@neuctra/ui"; add suppressHydrationWarning to <html> and the getThemeScript() output as an inline <script> in <head>.',
    "react-router": 'In app/root.tsx wrap <Outlet /> in <ThemeProvider><ToastProvider>…</ToastProvider></ThemeProvider> from "@neuctra/ui"; add suppressHydrationWarning to <html> and the getThemeScript() output as an inline <script> in <head>.',
  }[framework];
  return {
    steps: [
      "npm install @neuctra/ui lucide-react (React 18+).",
      framework === "nextjs"
        ? "Tailwind CSS v4: npm install -D tailwindcss @tailwindcss/postcss, and postcss.config.mjs with the @tailwindcss/postcss plugin."
        : "Tailwind CSS v4: npm install -D tailwindcss @tailwindcss/vite, and tailwindcss() in the plugins of vite.config.",
      "Merge `css` into the global stylesheet, keeping the project's own rules. Set @source relative to that file.",
      `Theme provider: ${provider}`,
    ],
    css: buildManualCss(theme, primaryColor),
  };
}

/** Asks for the missing choices one at a time, then returns the whole setup as commands, files and steps. */
export function setupNeuctraUi(input, { theme } = {}) {
  if (input.action === "theme") return themeSetup(theme);
  if (input.action === "fix-effects") {
    return input.installed?.length ? effectFixes(input.installed, input.language) : { needsInput: "installed", message: `Pass the names of the installed effect files. Known fixes: ${FIXABLE.join(", ")}.` };
  }
  if (input.action !== "setup") {
    return {
      action: "analyze",
      look: [
        "framework: package.json has next (nextjs), @remix-run/react (remix), react-router (react-router), or vite with react (vite). None: ask the user, Next.js is the default.",
        "language: ts when tsconfig.json exists, or for a new project; otherwise js.",
        "project: \"empty\" when the folder has no files, \"has-neuctra\" when @neuctra/ui is a dependency and a stylesheet holds NEUCTRA_THEME_START, otherwise \"existing\".",
        "neuctra.config.json: pass the choices saved in it, so nothing is asked twice.",
      ],
      nextStep: "Check these in the user's project, then call neuctra-ui-setup with action=setup and what you found.",
    };
  }

  const { framework, project, primaryColor } = input;
  if (!framework || !project) return { needsInput: framework ? "project" : "framework", allowedFrameworks: FRAMEWORKS, message: "Check the project first (action=analyze says what to look for), then pass framework and project." };
  if (primaryColor && !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(primaryColor)) return { needsInput: "primaryColor", message: "primaryColor must be a 3- or 6-digit hex color such as #2563eb." };
  const asking = project !== "has-neuctra";
  if (asking && !input.siteType) {
    return { needsInput: "siteType", message: "Ask the user what kind of website this is (show every option), then call setup again with siteType. It sets the effects layer, extra packages and the structured data type.", question: siteTypeQuestion(input.siteTypeDetails ?? "") };
  }
  if (asking && !input.seo) {
    return {
      needsInput: "seo",
      message: "Ask the user which SEO setup the project should start with, then call setup again with seo (and siteName, siteDescription and, if known, siteUrl for basic or pro).",
      options: Object.entries(SEO_LEVELS).map(([value, description]) => ({ value, label: value === "basic" ? "Basic SEO (suggested)" : value === "pro" ? "Pro SEO" : "No SEO for now", description })),
    };
  }
  if (input.seo && input.seo !== "none" && (!input.siteName || !input.siteDescription)) {
    return { needsInput: "siteDetails", message: "Ask for the site name, a one-sentence description (used as the meta description) and the live URL if there is one, then call setup again with siteName, siteDescription and siteUrl. Do not invent them." };
  }
  if (input.siteUrl && !/^https?:\/\/[^\s/]+/i.test(input.siteUrl)) return { needsInput: "siteUrl", message: "siteUrl must be a full URL such as https://example.com." };

  const language = input.language ?? "ts";
  const ts = language !== "js";
  const content = input.siteType === "content-site";
  // Classic sites are plain on purpose: no effects layer unless asked for.
  const libraries = input.effects ?? (input.siteType === "classic" ? [] : ["aceternity", "react-bits"]);
  const effects = effectsSetup({ libraries, framework, language, mcpClient: input.mcpClient ?? "claude" });
  const seo = seoSetup({ ...input, framework, language, level: input.seo });
  const choices = Object.fromEntries(CONFIG_KEYS.filter((key) => input[key] !== undefined).map((key) => [key, input[key]]));
  // A project that already has the theme keeps its own token values, unless the colour changes.
  const runCli = asking || primaryColor;
  return {
    action: "setup",
    apply: "Run the commands in the project folder, in order. Then write the files (never overwrite one that exists: merge it) and do the steps. Never empty or delete a folder that has files: ask the user for an empty one.",
    commands: [
      ...(project === "empty" ? [scaffoldCommand(framework, ts)] : []),
      ...(runCli ? [`npx -y @neuctra/ui-cli@latest init --yes --framework=${CLI_FRAMEWORK[framework]} --language=${language}${primaryColor ? ` "--primary-color=${primaryColor}"` : ""}`] : []),
      `npm install motion clsx tailwind-merge${content ? " @tailwindcss/typography" : ""}`,
    ],
    files: {
      [`src/lib/utils.${ts ? "ts" : "js"}`]: cnFile(ts),
      ...effects.files,
      ...seo.files,
      ...(Object.keys(choices).length && { "neuctra.config.json": `${JSON.stringify({ $comment: "Choices made with neuctra-ui-setup. Pass siteType to neuctra-ui-design.", ...choices }, null, 2)}\n` }),
    },
    steps: [
      "Use the project's own package manager instead of npm when it has a pnpm, yarn or bun lockfile.",
      ...(framework === "vite" ? ['Add the import alias: "paths": { "@/*": ["./src/*"] } in tsconfig.json and tsconfig.app.json (or jsconfig.json), and resolve.alias { "@": fileURLToPath(new URL("./src", import.meta.url)) } in vite.config.'] : []),
      "Put lib/utils where the import alias points (src/, app/ or the root).",
      ...(content ? ['Add @plugin "@tailwindcss/typography"; after @import "tailwindcss"; and use className="prose dark:prose-invert" on article bodies.'] : []),
      ...(input.staticExport && framework === "nextjs" ? ['Add output: "export" to next.config, keeping its other settings. Remove cacheComponents and partialPrefetching if they are on: the static robots, sitemap and manifest files need them off.'] : []),
      ...effects.steps,
      ...seo.steps,
      "Run the dev server and check the page in light and dark mode. Then plan pages with neuctra-ui-design-plan, passing the same siteType.",
    ],
    ...(libraries.length && { effectsRules: EFFECTS_RULES }),
    ...(runCli && { ifTheCliFails: withoutCli(framework, theme, primaryColor) }),
  };
}
