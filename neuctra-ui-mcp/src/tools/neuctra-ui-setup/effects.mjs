import { patchInstalledEffects } from "./patch-effects.mjs";
import fs from "node:fs/promises";
import path from "node:path";

// Aceternity UI and React Bits are added as an effects layer on top of Neuctra UI,
// through shadcn registries. `shadcn init` is never run: its tokens share Neuctra's
// names (--background, --primary, ...) and would overwrite the Neuctra theme.
export const EFFECT_LIBRARIES = {
  aceternity: { registry: "@aceternity", url: "https://ui.aceternity.com/registry/{name}.json", example: "npx shadcn@latest add @aceternity/background-beams" },
  "react-bits": { registry: "@react-bits", url: "https://reactbits.dev/r/{name}.json", example: "npx shadcn@latest add @react-bits/SplitText-TS-TW" },
};

export const MCP_CLIENTS = ["claude", "cursor", "vscode", "codex", "none"];

const SHADCN_MCP = { command: "npx", args: ["shadcn@latest", "mcp"] };
const CODEX_TOML = '[mcp_servers.shadcn]\ncommand = "npx"\nargs = ["shadcn@latest", "mcp"]';

export const EFFECTS_RULES = [
  "@neuctra/ui owns every reusable surface: forms and fields, buttons, cards, dialogs, tables, navigation, toasts, tours/onboarding, layout. Never replace one with an Aceternity or React Bits component.",
  "Aceternity UI and React Bits are only for effects: animated backgrounds, hover/spotlight effects, text animations, scroll and motion reveals. Wrap or decorate Neuctra components with them; do not rebuild Neuctra components from them.",
  "Search and install them through the shadcn MCP server: registry @aceternity for Aceternity, @react-bits for React Bits. For React Bits pick the -TS-TW variant (or -JS-TW in JavaScript projects) so it uses Tailwind.",
  "Keep the Neuctra theme: colour effects with Neuctra tokens (bg-primary, text-foreground, var(--primary)) instead of the hex or neutral-* colours in the demos. Never add :root/.dark colour tokens to effects.css; delete any a component install adds.",
  "Never run `npx shadcn init`: it rewrites the global CSS with its own tokens and replaces the Neuctra theme.",
  "Aceternity components import from motion/react (the motion package), not framer-motion.",
  "React Bits web tools (reactbits.dev) make assets, not registry components. Point the user to them instead of hand-coding the result: Background Studio to tune a background preset and export its code (then swap its colours for Neuctra tokens), Shape Magic for a logo mark, favicons or a React logo (put the exports in public/), Center Stage for product shots and launch videos, Texture Lab for stylised images, videos and GIFs.",
];

function parseJsonLoose(text) {
  return JSON.parse(text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/,(\s*[}\]])/g, "$1"));
}

async function readJson(file) {
  try { return parseJsonLoose(await fs.readFile(file, "utf8")); } catch (error) { return error.code === "ENOENT" ? undefined : null; }
}

const exists = (file) => fs.access(file).then(() => true, () => false);

/** The project's path alias (`@/*` in Next.js, `~/*` in React Router/Remix) and the folder it points at. */
async function findAlias(projectPath) {
  for (const name of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"]) {
    const config = await readJson(path.join(projectPath, name));
    const options = config?.compilerOptions ?? {};
    const key = Object.keys(options.paths ?? {}).find((k) => /^[@~][^*]*\/\*$/.test(k));
    if (!key) continue;
    const target = String(options.paths[key][0] ?? "./*").replace(/\/?\*$/, "");
    return { alias: key.slice(0, -2), baseDir: path.resolve(projectPath, options.baseUrl ?? ".", target) };
  }
  return null;
}

/** Vite templates ship without an import alias; add `@/*` -> src to the tsconfigs (or jsconfig) and vite.config. */
async function addViteAlias(projectPath, language) {
  const changes = [];
  const configs = language === "js" ? ["jsconfig.json"] : ["tsconfig.json", "tsconfig.app.json"];
  for (const name of configs) {
    const file = path.join(projectPath, name);
    let text = await fs.readFile(file, "utf8").catch(() => null);
    if (text === null) {
      if (name !== "jsconfig.json") continue;
      text = "{}\n";
    }
    if (/"@\/\*"/.test(text)) continue;
    if (/"paths"\s*:/.test(text)) return { manual: `${name} already has "paths" without "@/*"; add "@/*": ["./src/*"] to it.` };
    // Text insert keeps the comments Vite's tsconfigs carry; paths resolve from the config's folder, so no baseUrl.
    const paths = '"paths": { "@/*": ["./src/*"] }';
    text = /"compilerOptions"\s*:\s*\{/.test(text)
      ? text.replace(/"compilerOptions"\s*:\s*\{/, (m) => `${m}\n    ${paths},`)
      : text.replace(/\{/, `{\n  "compilerOptions": { ${paths} },`);
    await fs.writeFile(file, text.replace(/,(\s*\})/, "$1"));
    changes.push(`Added the @/* alias to ${name}`);
  }
  let viteConfig = null;
  for (const name of ["vite.config.ts", "vite.config.mts", "vite.config.js", "vite.config.mjs"]) {
    const text = await fs.readFile(path.join(projectPath, name), "utf8").catch(() => null);
    if (text !== null) { viteConfig = { name, text }; break; }
  }
  if (!viteConfig) return { changes, manual: 'vite.config not found; add resolve.alias { "@": "./src" } to it.' };
  if (/["']@["']\s*:/.test(viteConfig.text)) return { changes };
  if (/\bresolve\s*:/.test(viteConfig.text) || !/defineConfig\(\s*\{/.test(viteConfig.text)) {
    return { changes, manual: `Add resolve.alias { "@": fileURLToPath(new URL("./src", import.meta.url)) } to ${viteConfig.name}.` };
  }
  const updated = `import { fileURLToPath, URL } from "node:url";\n${viteConfig.text.replace(/defineConfig\(\s*\{/, (m) => `${m}\n  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },`)}`;
  await fs.writeFile(path.join(projectPath, viteConfig.name), updated);
  changes.push(`Added the @ alias to ${viteConfig.name}`);
  return { changes };
}

/** Pro registry when ACETERNITY_PRO_TOKEN is set (env or .env.local/.env), otherwise the free registry. */
async function aceternityRegistry(projectPath) {
  if (process.env.ACETERNITY_PRO_TOKEN) return { pro: true };
  for (const name of [".env.local", ".env"]) {
    const text = await fs.readFile(path.join(projectPath, name), "utf8").catch(() => "");
    if (/^\s*ACETERNITY_PRO_TOKEN\s*=\s*\S/m.test(text)) return { pro: true };
  }
  return { pro: false };
}

function installCommand(projectPath, lockfiles) {
  if (lockfiles.includes("pnpm-lock.yaml")) return ["pnpm", ["add"]];
  if (lockfiles.includes("yarn.lock")) return ["yarn", ["add"]];
  if (lockfiles.some((f) => f.startsWith("bun.lock"))) return ["bun", ["add"]];
  return ["npm", ["install", "--no-audit", "--no-fund"]];
}

async function mergeMcpConfig(projectPath, client) {
  if (client === "none") return null;
  if (client === "codex") return { manual: `Codex: add this to ~/.codex/config.toml, then restart Codex:\n${CODEX_TOML}` };
  const file = { claude: ".mcp.json", cursor: ".cursor/mcp.json", vscode: ".vscode/mcp.json" }[client];
  const key = client === "vscode" ? "servers" : "mcpServers";
  const full = path.join(projectPath, file);
  const config = await readJson(full);
  if (config === null) return { manual: `${file} is not valid JSON; add the shadcn server (npx shadcn@latest mcp) to it by hand.` };
  const next = config ?? {};
  if (next[key]?.shadcn) return { change: `${file} already has the shadcn MCP server` };
  next[key] = { ...next[key], shadcn: SHADCN_MCP };
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, `${JSON.stringify(next, null, 2)}\n`);
  return { change: `Added the shadcn MCP server to ${file} (restart ${client} to load it)` };
}

/**
 * Runs after the Neuctra CLI and setupUtilities: registries in components.json, an effects.css
 * that the Neuctra theme overrides, and the shadcn MCP server.
 */
export async function setupEffects({ projectPath, framework, language, libraries, mcpClient, files, run }) {
  const changes = [];
  const manual = [];
  if (!libraries.length) return { changes, manual, skipped: true };

  const aliasInfo = await findAlias(projectPath);
  if (!aliasInfo) {
    manual.push('No import alias found. Add "paths": { "@/*": ["./src/*"] } to tsconfig (and resolve.alias in vite.config), then run neuctra-ui-setup again to add Aceternity UI and React Bits.');
    return { changes, manual };
  }
  const { alias, baseDir } = aliasInfo;
  const rel = (p) => path.relative(projectPath, p).split(path.sep).join("/");

  // 1. effects.css next to the Neuctra stylesheet, imported before the theme block so Neuctra tokens win.
  const globalCss = await findThemeCss(projectPath, files);
  if (!globalCss) {
    manual.push("Neuctra theme stylesheet not found; finish the Neuctra UI setup first.");
    return { changes, manual };
  }
  const effectsCss = path.join(path.dirname(globalCss.file), "effects.css");
  if (!(await exists(effectsCss))) {
    await fs.writeFile(effectsCss, "/* Styles added by Aceternity UI / React Bits installs (keyframes, utilities).\n   Imported before the Neuctra theme block, so Neuctra colour tokens always win.\n   Do not add :root or .dark colour tokens here. */\n");
    changes.push(`Created ${rel(effectsCss)}`);
  }
  if (!/@import\s+["']\.\/effects\.css["']/.test(globalCss.content)) {
    const line = '@import "./effects.css";';
    const updated = /@import\s+["']tailwindcss["'];?/.test(globalCss.content)
      ? globalCss.content.replace(/(@import\s+["']tailwindcss["'];?)/, `$1\n${line}`)
      : `${line}\n${globalCss.content}`;
    await fs.writeFile(globalCss.file, updated);
    changes.push(`Imported effects.css in ${rel(globalCss.file)}`);
  }

  // Fix Aceternity files already installed (re-running setup after `shadcn add` lands here).
  changes.push(...(await patchInstalledEffects({ baseDir, alias, effectsCss, rel })));

  // 2. components.json: registries only. An existing file keeps everything else.
  const registries = Object.fromEntries(libraries.map((id) => [EFFECT_LIBRARIES[id].registry, EFFECT_LIBRARIES[id].url]));
  let aceternityPro = false;
  if (registries["@aceternity"]) {
    aceternityPro = (await aceternityRegistry(projectPath)).pro;
    // The key itself never goes in components.json: the CLI and MCP read it from the environment.
    if (aceternityPro) registries["@aceternity"] = { url: EFFECT_LIBRARIES.aceternity.url, headers: { Authorization: "Bearer ${ACETERNITY_PRO_TOKEN}" } };
    changes.push(aceternityPro
      ? "Aceternity Pro registry enabled (ACETERNITY_PRO_TOKEN found; blocks, pages and Pro components available)"
      : "Aceternity free registry (no ACETERNITY_PRO_TOKEN; add it to .env.local and run setup again for Pro blocks and pages)");
  }
  const componentsFile = path.join(projectPath, "components.json");
  const existing = await readJson(componentsFile);
  if (existing === null) {
    manual.push("components.json is not valid JSON; add the @aceternity and @react-bits registries to it by hand.");
  } else if (existing) {
    existing.registries = { ...existing.registries, ...registries };
    await fs.writeFile(componentsFile, `${JSON.stringify(existing, null, 2)}\n`);
    changes.push(`Added ${Object.keys(registries).join(" and ")} to the existing components.json`);
    if (!/effects\.css$/.test(existing.tailwind?.css ?? "")) manual.push(`components.json writes component CSS to ${existing.tailwind?.css}. Point "tailwind.css" at ${rel(effectsCss)} so installs cannot overwrite the Neuctra theme.`);
  } else {
    const config = {
      $schema: "https://ui.shadcn.com/schema.json",
      style: "new-york",
      rsc: framework === "nextjs",
      tsx: language !== "js",
      tailwind: { config: "", css: rel(effectsCss), baseColor: "neutral", cssVariables: true, prefix: "" },
      iconLibrary: "lucide",
      aliases: { components: `${alias}/components`, ui: `${alias}/components/ui`, utils: `${alias}/lib/utils`, lib: `${alias}/lib`, hooks: `${alias}/hooks` },
      registries,
    };
    await fs.writeFile(componentsFile, `${JSON.stringify(config, null, 2)}\n`);
    changes.push(`Created components.json (Aceternity installs into ${alias}/components/ui, React Bits into ${alias}/components; component CSS goes to ${rel(effectsCss)})`);
  }

  // 3. cn(), clsx, tailwind-merge and motion come from setupUtilities, which runs first.

  // 5. shadcn MCP server, so the agent can search and install from both registries.
  const mcp = await mergeMcpConfig(projectPath, mcpClient);
  if (mcp?.change) changes.push(mcp.change);
  if (mcp?.manual) manual.push(mcp.manual);

  return {
    changes,
    manual,
    registries,
    aceternityPro,
    installFolders: { aceternity: `${alias}/components/ui`, reactBits: `${alias}/components` },
    examples: libraries.map((id) => EFFECT_LIBRARIES[id].example),
    rules: EFFECTS_RULES,
  };
}

/** The project's import alias, adding `@/*` to Vite projects that ship without one. */
async function ensureAlias(projectPath, framework, language) {
  const changes = [];
  const manual = [];
  let aliasInfo = await findAlias(projectPath);
  if (!aliasInfo && framework === "vite") {
    const vite = await addViteAlias(projectPath, language);
    changes.push(...(vite.changes ?? []));
    if (vite.manual) manual.push(vite.manual);
    else aliasInfo = await findAlias(projectPath);
  }
  return { aliasInfo, changes, manual };
}

/** The global stylesheet holding the Neuctra theme block, if setup has written it. */
export async function findThemeCss(projectPath, files) {
  for (const file of files.filter((f) => f.endsWith(".css"))) {
    const content = await fs.readFile(path.join(projectPath, file), "utf8").catch(() => "");
    if (content.includes("NEUCTRA_THEME_START")) return { file: path.join(projectPath, file), content };
  }
  return null;
}

/**
 * Utilities every Neuctra project gets, with or without effects: the import alias,
 * cn() (clsx + tailwind-merge) and motion for the design tool's motion presets.
 * Content sites also get @tailwindcss/typography for article text.
 */
export async function setupUtilities({ projectPath, framework, language, siteType, files, run }) {
  const { aliasInfo, changes, manual } = await ensureAlias(projectPath, framework, language);
  const packages = ["motion", "clsx", "tailwind-merge", ...(siteType === "content-site" ? ["@tailwindcss/typography"] : [])];

  if (aliasInfo) {
    const rel = (p) => path.relative(projectPath, p).split(path.sep).join("/");
    const utilsFile = path.join(aliasInfo.baseDir, "lib", language === "js" ? "utils.js" : "utils.ts");
    const utils = await fs.readFile(utilsFile, "utf8").catch(() => null);
    if (utils === null) {
      await fs.mkdir(path.dirname(utilsFile), { recursive: true });
      await fs.writeFile(utilsFile, language === "js"
        ? 'import { clsx } from "clsx";\nimport { twMerge } from "tailwind-merge";\n\nexport function cn(...inputs) {\n  return twMerge(clsx(inputs));\n}\n'
        : 'import { clsx, type ClassValue } from "clsx";\nimport { twMerge } from "tailwind-merge";\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs));\n}\n');
      changes.push(`Created ${rel(utilsFile)} with cn()`);
    } else if (!/\bcn\b/.test(utils)) {
      manual.push(`${rel(utilsFile)} exists without a cn() export; add one: twMerge(clsx(inputs)).`);
    }
  } else {
    manual.push('No import alias found. Add "paths": { "@/*": ["./src/*"] } to tsconfig, then run neuctra-ui-setup again for cn() and the effects layer.');
  }

  const [command, args] = installCommand(projectPath, await fs.readdir(projectPath));
  await run(command, [...args, ...packages], projectPath);
  changes.push(`Installed ${packages.join(", ")}`);

  if (siteType === "content-site") {
    const css = await findThemeCss(projectPath, files);
    const plugin = '@plugin "@tailwindcss/typography";';
    if (css && !css.content.includes("@tailwindcss/typography")) {
      const updated = /@import\s+["']tailwindcss["'];?/.test(css.content)
        ? css.content.replace(/(@import\s+["']tailwindcss["'];?)/, `$1\n${plugin}`)
        : `${plugin}\n${css.content}`;
      await fs.writeFile(css.file, updated);
      changes.push(`Enabled the typography plugin in ${path.relative(projectPath, css.file)} (use className="prose dark:prose-invert" on article bodies)`);
    } else if (!css) manual.push(`Add ${plugin} to the global stylesheet after @import "tailwindcss".`);
  }
  return { changes, manual, packages };
}

export function manualEffectsSteps(libraries) {
  if (!libraries.length) return [];
  const registries = Object.fromEntries(libraries.map((id) => [EFFECT_LIBRARIES[id].registry, EFFECT_LIBRARIES[id].url]));
  return [
    "Effects layer (after Neuctra UI is set up). Do NOT run `npx shadcn init`: it replaces the Neuctra theme tokens.",
    'Create effects.css next to the global stylesheet and add `@import "./effects.css";` right after `@import "tailwindcss";` (before the Neuctra theme block).',
    `Create components.json with "tailwind.css" pointing at effects.css, aliases.components = "@/components", aliases.ui = "@/components/ui", aliases.utils = "@/lib/utils", and "registries": ${JSON.stringify(registries)}.`,
    "Aceternity Pro (optional): put ACETERNITY_PRO_TOKEN=<key> in .env.local (kept out of git) and use the registry form { url, headers: { Authorization: \"Bearer ${ACETERNITY_PRO_TOKEN}\" } }. Without a key, the free registry string above is used.",
    "Vite: add \"paths\": { \"@/*\": [\"./src/*\"] } to tsconfig.json and tsconfig.app.json, and resolve.alias { \"@\": fileURLToPath(new URL(\"./src\", import.meta.url)) } to vite.config.",
    "Add the shadcn MCP server: npx shadcn@latest mcp init --client claude (or cursor / vscode), then restart the agent.",
    ...EFFECTS_RULES,
  ];
}
