// Turns a Studio plan into a download (.zip): a website or an app becomes a ready-to-run
// Vite + React + Neuctra UI project; an architecture becomes an SVG, a write-up and the plan.
// The zip library and the templates load only when someone downloads.

const slugify = (text) => text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "my-site";
const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export const kindOf = (spec) => spec.kind ?? "site";
const projectName = (spec) => (kindOf(spec) === "app" ? spec.app.name : kindOf(spec) === "architecture" ? spec.system.name : spec.business.name);

export function projectFiles(spec, templates) {
  const app = kindOf(spec) === "app";
  const name = slugify(projectName(spec));
  const title = escapeHtml(projectName(spec));
  const description = escapeHtml(app ? spec.app.tagline || spec.app.name : spec.hero.subheadline || spec.business.tagline || spec.hero.headline);
  return {
    "package.json": JSON.stringify(
      {
        name,
        private: true,
        version: "0.1.0",
        type: "module",
        scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
        dependencies: { "@neuctra/ui": "^1.1.6", "lucide-react": "^0.548.0", react: "^19.2.0", "react-dom": "^19.2.0" },
        devDependencies: { "@tailwindcss/vite": "^4.3.0", "@vitejs/plugin-react": "^6.0.0", tailwindcss: "^4.3.0", vite: "^8.4.0" },
      },
      null,
      2,
    ),
    "vite.config.js": `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [react(), tailwindcss()] });
`,
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`,
    "src/main.jsx": `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
${app ? 'import App from "./app/AppScreens.jsx";\nimport spec from "./app.json";' : 'import Site from "./site/Site.jsx";\nimport spec from "./site.json";'}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    ${app ? "<App spec={spec} />" : "<Site spec={spec} />"}
  </StrictMode>,
);
`,
    "src/index.css": templates.css[spec.style.accent] ?? templates.css.green,
    [app ? "src/app.json" : "src/site.json"]: `${JSON.stringify(spec, null, 2)}\n`,
    // Vite only compiles JSX in .jsx files.
    ...(app ? { "src/app/AppScreens.jsx": templates.files["app/AppScreens.js"] } : { "src/site/Site.jsx": templates.files["Site.js"] }),
    "src/site/options.js": templates.files["options.js"],
    ".gitignore": "node_modules\ndist\n",
    "README.md": `# ${projectName(spec)}

Made with Neuctra Studio, built on [Neuctra UI](https://ui.neuctra.com).

\`\`\`bash
npm install
npm run dev      # local preview
npm run build    # static site in dist/, ready for any static host
\`\`\`

${app ? "- Change the screens in `src/app.json`, or how they look in `src/app/AppScreens.jsx`." : "- Change the words in `src/site.json`, or the layout in `src/site/Site.jsx`."}
- Colours are theme tokens in \`src/index.css\` (between the NEUCTRA_THEME markers).
`,
  };
}


const LAYER_NAMES = { clients: "Clients", edge: "Edge", services: "Services", data: "Data", external: "External" };

/** A readable write-up of an architecture plan, for the README of its download. */
export function archMarkdown(spec) {
  const label = Object.fromEntries(spec.nodes.map((node) => [node.id, node.label]));
  const parts = Object.entries(LAYER_NAMES)
    .map(([layer, title]) => {
      const nodes = spec.nodes.filter((node) => node.layer === layer);
      return nodes.length ? `### ${title}\n\n${nodes.map((node) => `- **${node.label}**${node.tech ? ` (${node.tech})` : ""}${node.description ? `: ${node.description}` : ""}`).join("\n")}` : "";
    })
    .filter(Boolean)
    .join("\n\n");
  const flows = spec.edges.map((edge) => `- ${label[edge.from]} → ${label[edge.to]}${edge.label ? `: ${edge.label}` : ""}${edge.kind === "async" ? " (async)" : ""}`).join("\n");
  const notes = spec.notes.map((note) => `### ${note.title}\n\n${note.body}`).join("\n\n");
  return [`# ${spec.system.name} architecture`, spec.system.summary, "![Architecture diagram](architecture.svg)", "## Components", parts, flows && `## Connections\n\n${flows}`, notes && `## Decisions and trade-offs\n\n${notes}`, "Made with Neuctra Studio."].filter(Boolean).join("\n\n") + "\n";
}

async function archFiles(spec) {
  const [{ createElement }, { renderToStaticMarkup }, { default: ArchDiagram }] = await Promise.all([import("react"), import("react-dom/server"), import("@/components/studio/architecture/ArchDiagram")]);
  const svg = renderToStaticMarkup(createElement(ArchDiagram, { spec }));
  return { "architecture.svg": `<?xml version="1.0" encoding="UTF-8"?>\n${svg}\n`, "README.md": archMarkdown(spec), "architecture.json": `${JSON.stringify(spec, null, 2)}\n` };
}

function saveFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Downloads a Studio project: an HTML-mode website or app as its single index.html
 * (open it in a browser, it needs an internet connection for the CDN); older plans as a .zip.
 */
export async function downloadProject(spec) {
  if (spec.format === "html") {
    const { buildHtml, loadThemes } = await import("./html");
    const themes = await loadThemes();
    return saveFile(new Blob([buildHtml(spec, themes[spec.style.accent] ?? themes.green)], { type: "text/html" }), `${slugify(spec.title)}.html`);
  }
  const architecture = kindOf(spec) === "architecture";
  const [{ zipSync, strToU8 }, files] = await Promise.all([
    import("fflate"),
    architecture ? archFiles(spec) : import("./templates.json").then((m) => projectFiles(spec, m.default)),
  ]);
  const folder = slugify(projectName(spec));
  const entries = Object.fromEntries(Object.entries(files).map(([file, text]) => [`${folder}/${file}`, strToU8(text)]));
  saveFile(new Blob([zipSync(entries)], { type: "application/zip" }), `${folder}.zip`);
}
