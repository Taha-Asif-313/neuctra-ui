import { z } from "zod";
import { SITES, normalizeAny } from "./studio.js";

// Private Studio projects over the hosted MCP: only the owner of the API key can open them.

const MAX_ALL = 60_000; // more code than this in one answer gets cut off by many assistants
const HOOKS = ["useState", "useEffect", "useRef", "useMemo", "useCallback", "useId", "Fragment", "createContext", "useContext", "useSyncExternalStore", "useLayoutEffect", "useReducer"]; // what Studio gives every section
const SITE = "https://ui.neuctra.com";

/** The project id from a Studio link, or the id itself. Null for anything else. */
export function projectId(link) {
  return String(link).trim().match(/^(?:https?:\/\/[^/\s]+\/(?:(?:web-)?app-)?studio\/?#)?([\w-]{1,80})$/)?.[1] ?? null;
}

const fence = (code, language) => `\`\`\`\`${language}\n${code.trim()}\n\`\`\`\``; // four backticks: code may hold three

function sectionCode({ code, uses }) {
  const hooks = HOOKS.filter((name) => new RegExp(`\\b${name}\\b`).test(code));
  const imports = [[hooks, "react"], [uses.ui, "@neuctra/ui"], [uses.icons, "lucide-react"], [uses.motion ?? [], "framer-motion"]].filter(([names]) => names.length);
  return `${imports.map(([names, from]) => `import { ${names.join(", ")} } from "${from}";\n`).join("")}\n${code.replace(/(?<=["'`(])\/gallery\//g, `${SITE}/gallery/`)}`;
}

const SITE_PAGE = "Show them on one page, in order. Menu links point to section ids: where a section's code does not have its own id, put an empty `<span id=\"...\">` right before it. Do not wrap a header in its own element, or a sticky one stops sticking.";
const APP_PAGE = "A part with no screen named is a screen; the others go on their screen, below its own code. Screens get a `go(screenId)` prop that changes screen. The tabs go in a `BottomNavigation`.";

const WEB_PAGE = "This is a web app for desktop and phone. A part with no screen named is a page; the others go on their page, below its own code. The pages marked tab are the side menu, in this order: a narrow column with an icon over each name from 768px, a row at the top on phones. In Next.js or React Router give each page its own route and put the menu in the shared layout. Pages get a `go(pageId)` prop that opens another page. If a page sets the theme in a `<style>` with `html:root{...}` and a `page-font-...` class, move both to the shared layout, so every page has its colours and font.";
const SHELL_PAGE = "The part marked app shell is the code all screens share: state, theme, tab bar and the original screens. Every other part with no screen named is a screen; the parts that name a screen go below it, in its scroll area. A screen whose code is `show(\"name\")` is the shell's own `PAGES.name`: use that component. The list below wins over the shell's `SCREENS` and `TABS`: keep its names, order, tabs and icons, add the new screens, and leave out original screens that are not listed, with the buttons that open them. The shell's `app` prop is `{ id, go, items, screen }`: the open screen, `go(screenId)`, the tabs as `[id, name, Icon]`, and a function that draws the open screen. Replace it with the app's own router or state. Screens get `go` too.";

/** A saved project as Markdown. Large ones list their sections first, to be fetched by id. */
export function projectMarkdown({ name, updatedAt, spec: raw }, wanted = []) {
  const spec = normalizeAny(raw);
  const head = `# ${name}\n\nThe user's own Neuctra Studio project (${spec.studio === "web" ? "web app" : spec.kind ?? "site"}). Last saved: ${updatedAt ?? "unknown"}. They designed this page themselves.`;
  if (spec.format !== "html") return `${head}\n\n## Plan\n\n${fence(JSON.stringify(spec, null, 2), "json")}\n`;

  const unknown = wanted.filter((id) => !spec.sections.some((section) => section.id === id));
  if (unknown.length) return `No section ${unknown.join(", ")} in this project. It has: ${spec.sections.map(({ id }) => id).join(", ")}.`;
  const size = spec.sections.reduce((sum, { code }) => sum + code.length, 0);
  const shown = wanted.length ? spec.sections.filter(({ id }) => wanted.includes(id)) : size <= MAX_ALL ? spec.sections : [];
  const list = spec.sections.map(({ id, name: title, screen, shell, inNav, icon }) => `- \`${id}\`: ${title}${shell ? " (app shell)" : ""}${screen ? ` (on screen \`${screen}\`)` : ""}${inNav ? ` (tab, icon ${icon})` : ""}`).join("\n");
  return `${head}
${spec.summary ? `\n${spec.summary}\n` : ""}
## How to build it

Build this design as it is: the same sections, order, words, photos and colours. Do not redesign it, add or drop sections, or ask design questions, unless the user asks for a change.

1. If the project does not have Neuctra UI yet, run \`npx @neuctra/ui-cli@latest init\`. It installs the package, Tailwind CSS v4 and the theme. Install the other packages the code imports too.
2. Add the look below, and use the \`${spec.style.theme}\` theme.
3. Put each section in its own file. The code names every one \`Section\`: give each its own name. In Next.js, start files that use hooks or event handlers with \`"use client"\`.
4. ${spec.kind !== "app" ? SITE_PAGE : spec.studio === "web" ? WEB_PAGE : spec.sections.some(({ shell }) => shell) ? SHELL_PAGE : APP_PAGE}
5. Download the photos into the project's public folder and use those copies.
6. Run validate-ui-code, build the project, then compare the page with the section list.

## Look

${spec.style.own ? "The page carries its own colours and font in its code: keep them. Its fonts load from Google Fonts; in Next.js use `next/font/google` instead.\n\n" : ""}${spec.css ? `Put this after the Neuctra theme in the main CSS file (an \`@import\` line goes at the very top of the file):\n\n${fence(spec.css, "css")}` : fence(JSON.stringify(spec.style, null, 2), "json")}
${spec.design ? `\n${spec.design}\n` : ""}
## Sections, in order

${list || "None yet."}
${shown.length ? `
## Code

${shown.map((section) => `### ${section.name} (\`${section.id}\`)\n\n${section.code ? fence(sectionCode(section), "jsx") : "No code yet."}`).join("\n\n")}
` : spec.sections.length ? "\nThis project is large, so its code is not included here. Call this tool again with `sections`: a few of the ids above at a time.\n" : ""}`;
}

export function registerStudioProjectTool(server, { authix, userId }) {
  server.registerTool(
    "open-neuctra-studio-project",
    {
      title: "Open a Neuctra Studio project",
      description:
        "Open a page or app the user designed in Neuctra Studio, to turn it into real code. Call this first when the user pastes a link like https://ui.neuctra.com/studio#abc123, /app-studio#abc123 or /web-app-studio#abc123. Returns the latest saved version as Markdown: how to build it, its theme CSS, its sections in order and their React code. Read only.",
      inputSchema: {
        link: z.string().describe("The pasted Studio project link, or just its id."),
        sections: z.array(z.string()).max(24).optional().describe("Section ids to return code for, when the project is too large for one answer."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ link, sections }) => {
      const refuse = (text) => ({ content: [{ type: "text", text }], isError: true });
      const id = projectId(link);
      if (!id) return refuse(`Not a Studio project link. Copy it from "Connect to AI" on a project in the dashboard: ${SITE}/dashboard/websites, /dashboard/web-apps or /dashboard/apps.`);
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
