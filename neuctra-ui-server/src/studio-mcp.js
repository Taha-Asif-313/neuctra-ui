import { z } from "zod";
import { SITES, normalizeAny } from "./studio.js";

// Private Studio projects over the hosted MCP: only the owner of the API key can open them.

const MAX_ALL = 60_000; // more code than this in one answer gets cut off by many assistants
const HOOKS = ["useState", "useEffect", "useRef", "useMemo", "useCallback", "useId", "Fragment"]; // what Studio gives every section
const SITE = "https://ui.neuctra.com";

/** The project id from a Studio link, or the id itself. Null for anything else. */
export function projectId(link) {
  return String(link).trim().match(/^(?:https?:\/\/[^/\s]+\/studio\/?#)?([\w-]{1,80})$/)?.[1] ?? null;
}

const fence = (code, language) => `\`\`\`\`${language}\n${code.trim()}\n\`\`\`\``; // four backticks: code may hold three

function sectionCode({ code, uses }) {
  const hooks = HOOKS.filter((name) => new RegExp(`\\b${name}\\b`).test(code));
  const imports = [[hooks, "react"], [uses.ui, "@neuctra/ui"], [uses.icons, "lucide-react"]].filter(([names]) => names.length);
  return `${imports.map(([names, from]) => `import { ${names.join(", ")} } from "${from}";\n`).join("")}\n${code.replaceAll("/gallery/photos/", `${SITE}/gallery/photos/`)}`;
}

/** A saved project as Markdown. Large ones list their sections first, to be fetched by id. */
export function projectMarkdown({ name, updatedAt, spec: raw }, wanted = []) {
  const spec = normalizeAny(raw);
  const head = `# ${name}\n\nThe user's own Neuctra Studio project (${spec.kind ?? "site"}). Last saved: ${updatedAt ?? "unknown"}. Use it as the reference for its content, structure and look.`;
  if (spec.format !== "html") return `${head}\n\n## Plan\n\n${fence(JSON.stringify(spec, null, 2), "json")}\n`;

  const unknown = wanted.filter((id) => !spec.sections.some((section) => section.id === id));
  if (unknown.length) return `No section ${unknown.join(", ")} in this project. It has: ${spec.sections.map(({ id }) => id).join(", ")}.`;
  const size = spec.sections.reduce((sum, { code }) => sum + code.length, 0);
  const shown = wanted.length ? spec.sections.filter(({ id }) => wanted.includes(id)) : size <= MAX_ALL ? spec.sections : [];
  const list = spec.sections.map(({ id, name: title, screen }) => `- \`${id}\`: ${title}${screen ? ` (on screen \`${screen}\`)` : ""}`).join("\n");
  return `${head}
${spec.summary ? `\n${spec.summary}\n` : ""}
## Look

${fence(JSON.stringify(spec.style, null, 2), "json")}
${spec.design ? `\n${spec.design}\n` : ""}
## Sections, in order

${list || "None yet."}
${shown.length ? `
## Code

Each part is a React component named \`Section\`: give it its own name and file. It uses \`@neuctra/ui\`, \`lucide-react\` and the Neuctra theme (\`npx @neuctra/ui-cli@latest init\`).${spec.kind === "app" ? " App screens get a `go(screenId)` prop that changes screen." : ""}

${shown.map((section) => `### ${section.name} (\`${section.id}\`)\n\n${section.code ? fence(sectionCode(section), "jsx") : "No code yet."}`).join("\n\n")}
` : spec.sections.length ? "\nThis project is large, so its code is not included here. Call this tool again with `sections`: a few of the ids above at a time.\n" : ""}`;
}

export function registerStudioProjectTool(server, { authix, userId }) {
  server.registerTool(
    "open-neuctra-studio-project",
    {
      title: "Open a Neuctra Studio project",
      description:
        "Open one of the user's own saved Neuctra Studio projects as a reference. Call this when the user pastes a link like https://ui.neuctra.com/studio#abc123. Returns the latest saved version as Markdown: its look, its sections and their React code. Read only.",
      inputSchema: {
        link: z.string().describe("The pasted Studio project link, or just its id."),
        sections: z.array(z.string()).max(24).optional().describe("Section ids to return code for, when the project is too large for one answer."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ link, sections }) => {
      const refuse = (text) => ({ content: [{ type: "text", text }], isError: true });
      const id = projectId(link);
      if (!id) return refuse(`Not a Studio project link. Copy it from "Connect to AI" on a project in the dashboard: ${SITE}/dashboard/websites.`);
      try {
        const { data } = await authix.getSingleUserData({ userId, dataId: id });
        // The same store holds API key records: only ever answer with a Studio project.
        if (data?.dataCategory === SITES) return { content: [{ type: "text", text: projectMarkdown(data, sections) }] };
      } catch (error) {
        if (!(error?.status >= 400 && error.status < 500)) {
          console.error("Authix call failed:", error?.message ?? error);
          return refuse("The account service is unavailable. Try again in a moment.");
        }
      }
      return refuse("No such project in this account. It may be deleted, or the API key belongs to another account.");
    },
  );
}
