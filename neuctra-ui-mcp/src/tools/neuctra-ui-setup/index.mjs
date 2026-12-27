import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { setupEffects, setupUtilities, manualEffectsSteps, MCP_CLIENTS } from "./effects.mjs";
import { manualSeoSteps, SEO_LEVELS, setupSeo } from "./seo.mjs";
import { SITE_TYPES, siteTypeQuestion } from "../neuctra-ui-page-builder/discovery.mjs";

// The user's project choices, kept so re-running setup (for example after shadcn add) never asks again.
const CONFIG_FILE = "neuctra.config.json";
const CONFIG_KEYS = ["siteType", "siteTypeDetails", "seo", "siteName", "siteUrl", "siteDescription", "primaryColor"];

async function readProjectConfig(projectPath) {
  try { return JSON.parse(await fs.readFile(path.join(projectPath, CONFIG_FILE), "utf8")); } catch { return {}; }
}

async function writeProjectConfig(projectPath, choices) {
  const config = Object.fromEntries(CONFIG_KEYS.filter((key) => choices[key] !== undefined).map((key) => [key, choices[key]]));
  if (!Object.keys(config).length) return null;
  await fs.writeFile(path.join(projectPath, CONFIG_FILE), `${JSON.stringify({ $comment: "Choices made with neuctra-ui-setup. Pass siteType to neuctra-ui-design.", ...config }, null, 2)}\n`);
  return CONFIG_FILE;
}

/** The theme configuration: semantic colour tokens, Tailwind mappings and how to start the theme. */
export function themeSetup(theme) {
  const { rules, antiAiLookRules, ...themeSetup } = theme ?? {};
  return { action: "theme", ...themeSetup, apply: "neuctra-ui-setup with action=setup writes these tokens into the project's global CSS; pass primaryColor to change the brand colour." };
}

const FRAMEWORKS = ["nextjs", "vite", "remix", "react-router"];
const ignored = new Set(["node_modules", ".git", ".next", "dist", "build", "out", "coverage"]);

async function walk(dir, depth = 0) {
  if (depth > 4) return [];
  let entries;
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return []; }
  const files = [];
  for (const entry of entries) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isFile()) files.push(path.relative(dir, full));
    else if (entry.isDirectory()) files.push(...(await walk(full, depth + 1)).map((f) => path.join(entry.name, f)));
  }
  return files;
}

async function analyze(projectPath) {
  const files = await walk(projectPath);
  let pkg = {};
  try { pkg = JSON.parse(await fs.readFile(path.join(projectPath, "package.json"), "utf8")); } catch {}
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const scripts = Object.values(pkg.scripts ?? {}).join(" ");
  const neuctraDep = deps["@neuctra/ui"] ?? deps["@neuctra/ui-mcp"] ?? null;
  const neuctraUiVersion = typeof neuctraDep === "string" ? neuctraDep.replace(/^[\^~]/, "") : null;
  const themeFiles = files
    .filter((file) => /(^|\/)(globals\.css|theme\.css|tokens\.css|app\.css|tailwind\.config\.[cm]?[jt]s)/i.test(file))
    .slice(0, 12);
  let framework = null;
  if (deps.next || files.some((f) => /(^|\/)next\.config\./.test(f))) framework = "nextjs";
  else if (deps["@remix-run/react"] || deps["@remix-run/dev"]) framework = "remix";
  else if (deps["react-router"] || deps["@react-router/dev"] || /react-router/.test(scripts)) framework = "react-router";
  else if (deps.vite && deps.react) framework = "vite";
  const rootItems = await fs.readdir(projectPath).catch(() => []);
  return {
    projectPath,
    framework,
    packageName: pkg.name ?? null,
    hasNeuctraUi: Boolean(neuctraUiVersion),
    neuctraUiVersion,
    themeFiles,
    hasPackageJson: Boolean(pkg.name || Object.keys(pkg).length),
    filesFound: files.length,
    rootItems: rootItems.filter((name) => name !== "node_modules" && name !== ".git").slice(0, 40),
    state: framework ? "framework-detected" : files.length ? "unrecognized-or-partial-project" : "empty-directory",
  };
}

async function emptyDirectory(projectPath) {
  const resolved = path.resolve(projectPath);
  if (resolved === path.parse(resolved).root || resolved === process.cwd()) {
    throw new Error("Refusing to clear a filesystem root or the MCP server working directory.");
  }
  for (const entry of await fs.readdir(resolved, { withFileTypes: true })) {
    await fs.rm(path.join(resolved, entry.name), { recursive: true, force: true });
  }
}


// The MCP server talks JSON-RPC over stdout, so child processes must never
// inherit it: their output is captured and returned instead.
function run(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: ["ignore", "pipe", "pipe"],
      shell: process.platform === "win32",
      env: { ...process.env, CI: "1", npm_config_yes: "true" },
    });
    let output = "";
    const collect = (chunk) => { output = (output + chunk.toString()).slice(-20000); };
    child.stdout.on("data", collect);
    child.stderr.on("data", collect);
    child.once("error", reject);
    child.once("close", (code) => {
      const clean = output.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "");
      if (code === 0) resolve(clean);
      else reject(new Error(`${command} ${args.join(" ")} exited with code ${code}\n${clean.split("\n").slice(-25).join("\n")}`));
    });
  });
}

// MCP framework ids -> @neuctra/ui-cli ids.
const CLI_FRAMEWORK = { nextjs: "next", vite: "vite", remix: "remix", "react-router": "react-router" };

async function createFramework(projectPath, framework, language) {
  const ts = language !== "js";
  if (framework === "nextjs") {
    await run("npx", ["-y", "create-next-app@latest", ".", ts ? "--ts" : "--js", "--tailwind", "--eslint", "--app", "--src-dir", "--use-npm", "--yes", "--disable-git"], projectPath);
  } else if (framework === "vite") {
    await run("npm", ["create", "-y", "vite@latest", ".", "--", "--template", ts ? "react-ts" : "react"], projectPath);
    await run("npm", ["install", "--no-audit", "--no-fund"], projectPath);
  } else if (framework === "remix") {
    await run("npx", ["-y", "create-remix@latest", ".", "--template", "remix-run/remix/templates/spa", "--no-git-init", "--install", "--yes"], projectPath);
  } else {
    await run("npx", ["-y", "create-react-router@latest", ".", "--no-git-init", "--install", "--yes"], projectPath);
  }
}

/**
 * Adds `output: "export"` to an existing next.config without discarding the
 * rest of it (Next.js 16 templates keep their Tailwind Turbopack rule there).
 */
async function enableStaticExport(projectPath) {
  for (const name of ["next.config.ts", "next.config.mjs", "next.config.js"]) {
    const file = path.join(projectPath, name);
    let content;
    try { content = await fs.readFile(file, "utf8"); } catch { continue; }
    if (/output\s*:\s*["']export["']/.test(content)) return { file: name, changed: false };
    const updated = content.replace(/(const\s+nextConfig[^=]*=\s*\{)/, `$1\n  output: "export",`);
    if (updated === content) return { file: name, changed: false, manual: `Add output: "export" to ${name} to enable static export.` };
    await fs.writeFile(file, updated);
    return { file: name, changed: true };
  }
  await fs.writeFile(path.join(projectPath, "next.config.mjs"), 'const nextConfig = { output: "export" };\n\nexport default nextConfig;\n');
  return { file: "next.config.mjs", changed: true };
}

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

@theme {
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

function manualInstructions(framework, theme, primaryColor) {
  const tailwind = framework === "nextjs"
    ? 'Next.js: npm install -D tailwindcss @tailwindcss/postcss, then postcss.config.mjs = export default { plugins: { "@tailwindcss/postcss": {} } }. (Next.js 16 templates that already use @tailwindcss/turbopack in next.config need nothing more.)'
    : 'Vite / React Router / Remix: npm install -D tailwindcss @tailwindcss/vite, then add `import tailwindcss from "@tailwindcss/vite"` and `tailwindcss()` to the plugins array in vite.config.';
  const provider = {
    nextjs: 'Create app/providers.tsx ("use client") exporting Providers that renders <ThemeProvider><ToastProvider>{children}</ToastProvider></ThemeProvider> (both from "@neuctra/ui"); wrap {children} in <Providers> inside <body> of app/layout.tsx; add suppressHydrationWarning to <html>; put <script dangerouslySetInnerHTML={{ __html: <getThemeScript() output> }} /> in <head>.',
    vite: 'In src/main.tsx wrap <App /> in <ThemeProvider><ToastProvider>…</ToastProvider></ThemeProvider> from "@neuctra/ui"; paste the getThemeScript() output into a <script> at the top of <head> in index.html.',
    remix: 'In app/root.tsx wrap <Outlet /> in <ThemeProvider><ToastProvider>…</ToastProvider></ThemeProvider> from "@neuctra/ui"; add suppressHydrationWarning to <html> and the getThemeScript() output as an inline <script> in <head>.',
    "react-router": 'In app/root.tsx wrap <Outlet /> in <ThemeProvider><ToastProvider>…</ToastProvider></ThemeProvider> from "@neuctra/ui"; add suppressHydrationWarning to <html> and the getThemeScript() output as an inline <script> in <head>.',
  }[framework];
  return {
    steps: [
      "Install: npm install @neuctra/ui lucide-react (React 18+ required).",
      `Tailwind CSS v4: ${tailwind}`,
      "Global CSS: make sure the app root imports your global stylesheet, then merge in `css` below (keep your own rules; set @source relative to the CSS file).",
      `Theme provider: ${provider}`,
      'Theme toggle: <ThemeToggleButton /> from "@neuctra/ui" reads the provider; no props needed.',
      'getThemeScript() is exported by "@neuctra/ui" (call it in a script or copy its output). It sets the .dark class before paint so there is no theme flash.',
    ],
    css: buildManualCss(theme, primaryColor),
    recommended: "Running `npx @neuctra/ui-cli@latest init` performs all of these steps automatically and keeps existing CSS (backups end in .neuctra-backup).",
  };
}

/** Analyze first; setup actions require a subsequent explicit call with framework and choices. */
export async function setupNeuctraUi(input, { theme } = {}) {
  if (input.action === "theme") return themeSetup(theme);
  const projectPath = path.resolve(input.projectPath || process.cwd());
  const report = await analyze(projectPath);
  if (input.action !== "setup") {
    return { ...report, nextStep: report.framework ? "Choose whether to use CLI setup or manual setup." : "Choose a framework; if clearing is required, explicitly confirm it." };
  }

  const framework = input.framework ?? report.framework ?? "nextjs";
  if (!FRAMEWORKS.includes(framework)) {
    return { ...report, needsInput: "framework", allowedFrameworks: FRAMEWORKS, message: "Select a supported framework before setup can continue." };
  }
  // Existing projects keep their language; new projects default to TypeScript.
  const hasTsconfig = await fs.access(path.join(projectPath, "tsconfig.json")).then(() => true, () => false);
  const language = input.language ?? (hasTsconfig || !report.hasPackageJson ? "ts" : "js");
  const primaryColor = input.primaryColor;
  if (primaryColor && !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(primaryColor)) {
    return { ...report, needsInput: "primaryColor", message: "primaryColor must be a 3- or 6-digit hex color such as #2563eb." };
  }
  const mcpClient = input.mcpClient ?? "claude";
  if (!MCP_CLIENTS.includes(mcpClient)) throw new Error(`mcpClient must be one of ${MCP_CLIENTS.join(", ")}.`);
  if (!input.setupMode) {
    return { ...report, selectedFramework: framework, needsInput: "setupMode", allowedSetupModes: ["cli", "manual"], message: "Choose whether to run the Neuctra UI CLI setup or get manual setup instructions." };
  }
  const setupMode = input.setupMode;
  if (!["cli", "manual"].includes(setupMode)) throw new Error("setupMode must be cli or manual.");

  // Website type and SEO level: asked on a fresh setup (or reinitialize), then saved.
  const saved = await readProjectConfig(projectPath);
  const choices = { ...saved, ...Object.fromEntries(CONFIG_KEYS.filter((key) => input[key] !== undefined).map((key) => [key, input[key]])) };
  const asking = !saved.siteType && (!report.hasNeuctraUi || input.reinitialize);
  if (asking && !SITE_TYPES[choices.siteType]) {
    return {
      ...report, selectedFramework: framework, setupMode, needsInput: "siteType",
      message: "Ask the user what kind of website this is (show every option), then call setup again with siteType. It sets the effects layer, extra packages and the structured data type, and is saved for neuctra-ui-design.",
      question: siteTypeQuestion(input.siteTypeDetails ?? ""),
    };
  }
  if (asking && !SEO_LEVELS[choices.seo]) {
    return {
      ...report, selectedFramework: framework, setupMode, siteType: choices.siteType, needsInput: "seo",
      message: "Ask the user which SEO setup the project should start with, then call setup again with seo (and siteName, siteDescription and, if known, siteUrl for basic or pro).",
      options: Object.entries(SEO_LEVELS).map(([value, description]) => ({ value, label: value === "basic" ? "Basic SEO (suggested)" : value === "pro" ? "Pro SEO" : "No SEO for now", description })),
    };
  }
  if (choices.seo && choices.seo !== "none" && (!choices.siteName || !choices.siteDescription)) {
    return {
      ...report, selectedFramework: framework, setupMode, needsInput: "siteDetails",
      message: "Ask for the site name, a one-sentence description (used as the meta description) and the live URL if there is one, then call setup again with siteName, siteDescription and siteUrl. Do not invent them.",
    };
  }
  if (choices.siteUrl && !/^https?:\/\/[^\s/]+/i.test(choices.siteUrl)) {
    return { ...report, needsInput: "siteUrl", message: "siteUrl must be a full URL such as https://example.com." };
  }
  // Classic sites are plain on purpose: no effects layer unless asked for.
  const effects = input.effects ?? (choices.siteType === "classic" ? [] : ["aceternity", "react-bits"]);
  if (setupMode === "manual") {
    const manual = manualInstructions(framework, theme, primaryColor);
    const utilities = `Utilities: npm install motion clsx tailwind-merge${choices.siteType === "content-site" ? ' @tailwindcss/typography (and add @plugin "@tailwindcss/typography"; after @import "tailwindcss")' : ""}, and add lib/utils with cn() = twMerge(clsx(inputs)).`;
    return {
      ...report, selectedFramework: framework, setupMode, ...manual,
      ...(choices.siteType && { siteType: choices.siteType }),
      steps: [...manual.steps, utilities, ...manualEffectsSteps(effects), ...manualSeoSteps(choices.seo, framework)],
    };
  }

  const projectExists = report.filesFound > 0;
  if (report.framework && report.framework !== framework && !input.confirmReplace) {
    return { ...report, needsInput: "confirmReplace", message: `Detected ${report.framework}. Confirm replacing this project before selecting ${framework}.` };
  }
  const replaceProject = projectExists && (!report.framework || report.framework !== framework);
  if (replaceProject && !input.confirmClear) {
    return { ...report, needsInput: "confirmClear", message: "This directory contains files. Explicitly confirm clearing it to initialize a new framework." };
  }

  if (replaceProject) await emptyDirectory(projectPath);
  await fs.mkdir(projectPath, { recursive: true });
  const scaffolded = !report.framework || replaceProject;
  if (scaffolded) await createFramework(projectPath, framework, language);

  // A project that already has Neuctra UI and its theme block keeps them: re-running
  // the CLI would reset customised token values and rewire the providers. Only the
  // effects layer is added, unless the caller asks to re-initialize or change the colour.
  let hasThemeBlock = false;
  for (const file of (await walk(projectPath)).filter((f) => f.endsWith(".css"))) {
    if ((await fs.readFile(path.join(projectPath, file), "utf8").catch(() => "")).includes("NEUCTRA_THEME_START")) { hasThemeBlock = true; break; }
  }
  const keepExisting = !scaffolded && report.hasNeuctraUi && hasThemeBlock && !primaryColor && !input.reinitialize;

  // The CLI installs @neuctra/ui and lucide-react, configures Tailwind v4,
  // merges the theme tokens into the global CSS and wires the providers.
  let cliOutput = "";
  if (!keepExisting) {
    const cliArgs = ["-y", "@neuctra/ui-cli@latest", "init", "--yes", `--framework=${CLI_FRAMEWORK[framework]}`, `--language=${language}`];
    if (primaryColor) cliArgs.push(`--primary-color=${primaryColor}`);
    cliOutput = await run("npx", cliArgs, projectPath);
  }

  let staticExport = null;
  if (framework === "nextjs" && input.staticExport) staticExport = await enableStaticExport(projectPath);

  // Utilities (alias, cn(), motion) for every project, then the effects layer on top.
  const utilitiesResult = await setupUtilities({ projectPath, framework, language, siteType: choices.siteType, files: await walk(projectPath), run });
  const effectsResult = await setupEffects({ projectPath, framework, language, libraries: effects, mcpClient, files: await walk(projectPath), run });
  const seoResult = choices.seo && choices.seo !== "none"
    ? await setupSeo({ projectPath, framework, language, level: choices.seo, siteName: choices.siteName, siteDescription: choices.siteDescription, siteUrl: choices.siteUrl, siteType: choices.siteType, primaryColor: choices.primaryColor })
    : { level: choices.seo ?? "none", changes: [], manual: [] };
  const configFile = await writeProjectConfig(projectPath, choices);

  const summary = cliOutput.split("\n").filter((line) => /^\s*[•→]/.test(line)).map((line) => line.trim());
  return {
    ...(await analyze(projectPath)),
    setupMode,
    setupComplete: true,
    scaffolded,
    themeInitializedBy: keepExisting
      ? "kept: Neuctra UI was already set up, so its theme and providers were not touched (pass reinitialize: true to re-run the CLI)"
      : "@neuctra/ui-cli init",
    ...(keepExisting ? {} : { cliSummary: summary }),
    ...(staticExport ? { staticExport } : {}),
    ...(choices.siteType && { siteType: { value: choices.siteType, label: SITE_TYPES[choices.siteType]?.label } }),
    utilities: utilitiesResult,
    effects: effectsResult,
    seo: seoResult,
    ...(configFile && { savedChoices: configFile }),
    nextSteps: [
      ...(choices.siteType ? [`Plan pages with neuctra-ui-design-plan and pass preferences.siteType "${choices.siteType}" so it skips asking the website type again.`] : []),
      'Use components from "@neuctra/ui"; <ThemeToggleButton /> works with no props inside the ThemeProvider.',
      ...(effects.length ? ["Restart the agent so it loads the shadcn MCP server, then search the @aceternity / @react-bits registries for effects only (see effects.rules)."] : []),
      "Run the dev server and check the page in light and dark mode.",
    ],
  };
}
