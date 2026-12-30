// Aceternity UI and React Bits are added as an effects layer on top of Neuctra UI,
// through shadcn registries. `shadcn init` is never run: its tokens share Neuctra's
// names (--background, --primary, ...) and would overwrite the Neuctra theme.
export const EFFECT_LIBRARIES = {
  aceternity: { registry: "@aceternity", url: "https://ui.aceternity.com/registry/{name}.json", example: "npx shadcn@latest add @aceternity/background-lines" },
  "react-bits": { registry: "@react-bits", url: "https://reactbits.dev/r/{name}.json", example: "npx shadcn@latest add @react-bits/SplitText-TS-TW" },
};

export const MCP_CLIENTS = ["claude", "cursor", "vscode", "codex", "none"];

export const EFFECTS_RULES = [
  "@neuctra/ui owns every reusable surface: forms and fields, buttons, cards, dialogs, tables, navigation, toasts, tours/onboarding, layout. Never replace one with an Aceternity or React Bits component.",
  "Aceternity UI and React Bits are only for effects: animated backgrounds of lines, dots or shapes, hover effects, text animations, scroll and motion reveals. Never gradients, glow or blur: remove them from an installed effect. Wrap or decorate Neuctra components with them; do not rebuild Neuctra components from them.",
  "Search and install them through the shadcn MCP server: registry @aceternity for Aceternity, @react-bits for React Bits. For React Bits pick the -TS-TW variant (or -JS-TW in JavaScript projects) so it uses Tailwind.",
  "Keep the Neuctra theme: colour effects with Neuctra tokens (bg-primary, text-foreground, var(--primary)) instead of the hex or neutral-* colours in the demos. Never add :root/.dark colour tokens to effects.css; delete any a component install adds.",
  "Never run `npx shadcn init`: it rewrites the global CSS with its own tokens and replaces the Neuctra theme.",
  "Aceternity components import from motion/react (the motion package), not framer-motion.",
  "React Bits web tools (reactbits.dev) make assets, not registry components. Point the user to them instead of hand-coding the result: Background Studio to tune a background preset and export its code (then swap its colours for Neuctra tokens), Shape Magic for a logo mark, favicons or a React logo (put the exports in public/), Center Stage for product shots and launch videos, Texture Lab for stylised images, videos and GIFs.",
];

/** { files, steps } of the effects layer. It never replaces the Neuctra theme. */
export function effectsSetup({ libraries, framework, language, mcpClient }) {
  if (!libraries.length) return { files: {}, steps: [] };
  const alias = framework === "remix" || framework === "react-router" ? "~" : "@";
  const config = {
    $schema: "https://ui.shadcn.com/schema.json",
    style: "new-york",
    rsc: framework === "nextjs",
    tsx: language !== "js",
    tailwind: { config: "", css: "<path of effects.css>", baseColor: "neutral", cssVariables: true, prefix: "" },
    iconLibrary: "lucide",
    aliases: { components: `${alias}/components`, ui: `${alias}/components/ui`, utils: `${alias}/lib/utils`, lib: `${alias}/lib`, hooks: `${alias}/hooks` },
    registries: Object.fromEntries(libraries.map((id) => [EFFECT_LIBRARIES[id].registry, EFFECT_LIBRARIES[id].url])),
  };
  return {
    files: { "components.json": `${JSON.stringify(config, null, 2)}\n` },
    steps: [
      'Create an empty effects.css next to the global stylesheet and add @import "./effects.css"; right after @import "tailwindcss"; (before the Neuctra theme block, so Neuctra tokens win). Component installs write their CSS there.',
      "components.json: set tailwind.css to the path of effects.css. When the file already exists, only add the registries to it.",
      ...(libraries.includes("aceternity") ? ['Aceternity Pro (optional): put ACETERNITY_PRO_TOKEN=<key> in .env.local, kept out of git, and use { "url": ..., "headers": { "Authorization": "Bearer ${ACETERNITY_PRO_TOKEN}" } } for @aceternity.'] : []),
      ...(mcpClient === "none" ? [] : [mcpClient === "codex"
        ? 'Add to ~/.codex/config.toml, then restart Codex: [mcp_servers.shadcn] command = "npx", args = ["shadcn@latest", "mcp"]'
        : `Add the shadcn MCP server to the project: npx shadcn@latest mcp init --client ${mcpClient}, then restart the assistant.`]),
      `Install effects when a page needs them, for example ${libraries.map((id) => EFFECT_LIBRARIES[id].example).join(" or ")}. Then call neuctra-ui-setup with action "fix-effects" and the names of the installed files.`,
    ],
  };
}
