import fs from "node:fs";
import path from "node:path";
import registry from "@neuctra/ui/registry/components.json";
import gallery from "@/lib/gallery/items";
import { sidebarSections } from "@/lib/docs-pages";
import { readSource } from "@/lib/gallery/source";
import { SITE_URL } from "@/lib/seo/site";

// Build time only: the page behind each "Connect to AI" link, /connect/<id>.md.
// Written from the same files the previews and the Studio builder use, so an edited
// block and its link never differ.

const slugOf = (name) => name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
const DOCS_NAMES = { radio: "RadioGroup", "theme-toggle": "ThemeToggleButton" }; // docs pages not named after their component
const byName = new Map(registry.components.map((component) => [component.name, component]));
const bySlug = new Map(registry.components.map((component) => [slugOf(component.name), component]));

const components = new Map(
  sidebarSections
    .flatMap((section) => section.links.map((link) => link.href.split("/").pop()))
    .map((slug) => [slug, byName.get(DOCS_NAMES[slug]) ?? bySlug.get(slug)])
    .filter(([, component]) => component),
);

export const componentIds = [...components.keys()];
export const connectIds = [...gallery.items.map(({ id }) => id), ...componentIds];
if (new Set(connectIds).size !== connectIds.length) throw new Error("A gallery item and a component share a connect id");

const SETUP = "If the project does not have Neuctra UI yet, run `npx @neuctra/ui-cli@latest init` first. It installs the package, Tailwind CSS v4 and the theme.";
const fence = (code, language = "jsx") => `\`\`\`\`${language}\n${code.trim()}\n\`\`\`\``; // four backticks: code may hold three

function packagesIn(files) {
  const targets = files.flatMap(({ code }) => [...code.matchAll(/^import\s(?:[^;"']*\sfrom\s)?\s*["']([^"']+)["']/gm)].map(([, target]) => target));
  const names = targets.filter((target) => !/^(\.|@\/)/.test(target)).map((target) => target.split("/").slice(0, target.startsWith("@") ? 2 : 1).join("/"));
  return [...new Set(names)].filter((name) => !["react", "next"].includes(name)).sort();
}

// A few animated blocks use classes from the site's own stylesheets: hand over those rules too.
const stylesheet = ["app/globals.css", "app/effects.css"].map((file) => fs.readFileSync(path.join(process.cwd(), file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")).join("\n");
const cssRules = [];
for (let start = 0, depth = 0, i = 0; i < stylesheet.length; i += 1) {
  if (stylesheet[i] === "{") depth += 1;
  else if (stylesheet[i] === "}" && (depth -= 1) === 0) cssRules.push(stylesheet.slice(start, (start = i + 1)).trim());
  else if (stylesheet[i] === ";" && depth === 0) start = i + 1;
}

function cssFor(files) {
  const code = files.map((file) => file.code).join("\n");
  const uses = (name) => new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(code);
  const rules = cssRules.filter((rule) => !rule.startsWith("@keyframes") && [...rule.matchAll(/\.((?:aurora|nx)-[\w-]+)/g)].some(([, name]) => uses(name)));
  // Stops the nx- animations for people who prefer reduced motion.
  if (rules.some((rule) => rule.startsWith(".nx-"))) rules.push(...cssRules.filter((rule) => rule.includes('[class*="nx-"]')));
  const keyframes = cssRules.filter((rule) => rule.startsWith("@keyframes") && rules.some((used) => new RegExp(`animation:[^;]*(?<![\\w-])${rule.match(/@keyframes ([\w-]+)/)[1]}(?![\\w-])`).test(used)));
  return [...rules, ...keyframes].join("\n");
}

function blockPage(item) {
  const files = readSource(item.src);
  const packages = packagesIn(files);
  const css = cssFor(files);
  const steps = [
    SETUP,
    packages.length > 0 && "Install any package above that is missing.",
    `Create ${files.length > 1 ? `the ${files.length} files below. Keep their paths: they import each other, and \`@/\` is the project root` : "the file below, in the project's own components folder"}.`,
    css && "Add the CSS at the end to the project's global stylesheet. The animation needs it.",
    "Replace the sample names, prices, people and text with the user's own. Keep the Neuctra UI components and theme colours.",
    files.some(({ code }) => /from ["']next\//.test(code)) && "Outside Next.js, replace the `next/*` imports with the project's own link and image.",
  ].filter(Boolean);
  return `# ${item.title}

${item.description}

- Type: Neuctra UI ${gallery.AREAS[item.area].title.toLowerCase().replace(/s$/, "")} (${item.group})
- Preview: ${SITE_URL}${gallery.hrefOf(item)}
- Packages: ${packages.map((name) => `\`${name}\``).join(", ") || "none"}

## How to use it

${steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}

## Code

${files.map(({ name, code }) => `### ${name}\n\n${fence(code)}`).join("\n\n")}
${css ? `\n## CSS\n\n${fence(css, "css")}\n` : ""}`;
}

const cell = (value) => String(value ?? "").replace(/\s+/g, " ").replaceAll("|", "\\|");

function componentPage(slug, main) {
  const all = [main, ...registry.components.filter((component) => component.partOf === main.name)];
  return `# ${main.name}

${main.description}

- Type: Neuctra UI component
- Docs: ${SITE_URL}/docs/${slug}
- Import: \`import { ${main.name} } from "${main.importFrom}";\`

## How to use it

${SETUP} Import the component; do not copy or rebuild it. Use only the props listed here.
${all.map((component) => `
## ${component.name}
${component.example ? `\n${fence(component.example)}\n` : ""}${component.props?.length ? `
| Prop | Type | Default | What it does |
|---|---|---|---|
${component.props.map(({ name, type, required, default: initial, description }) => `| ${name}${required ? " (required)" : ""} | ${cell(type)} | ${cell(initial)} | ${cell(description)} |`).join("\n")}
` : ""}`).join("")}`;
}

export function connectPage(id) {
  const item = gallery.items.find((entry) => entry.id === id);
  return item ? blockPage(item) : componentPage(id, components.get(id));
}
