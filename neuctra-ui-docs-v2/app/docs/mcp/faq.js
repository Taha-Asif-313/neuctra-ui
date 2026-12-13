// Shared by page.js (visible FAQ) and layout.js (FAQPage schema) so they never drift.
export const mcpFaq = [
  {
    question: "How do I connect Neuctra UI MCP to my AI coding assistant?",
    answer:
      "Add https://mcp.ui.neuctra.com/mcp as a remote MCP server in your AI tool's MCP settings, or run it locally with npx -y @neuctra/ui-mcp. In Claude Code: claude mcp add --scope user neuctra-ui --transport http https://mcp.ui.neuctra.com/mcp.",
  },
  {
    question: "What can the AI do once Neuctra UI MCP is connected?",
    answer:
      "It can set up a project with Neuctra UI and the Aceternity UI and React Bits effects layer, ask you about style and goals, plan complete pages with components, design rules, SEO and per-section effects, look up exact component props, and validate the code it writes. The server has 10 tools, including neuctra-ui-setup, neuctra-ui-page-builder, get-neuctra-ui-component and validate-ui-code.",
  },
  {
    question: "Do I need the local MCP server or the hosted one?",
    answer:
      "Use the local server (npx -y @neuctra/ui-mcp) when you want the assistant to set up your project, because setup installs packages and edits files on your computer. Every other tool works the same on the hosted server at https://mcp.ui.neuctra.com/mcp.",
  },
  {
    question: "Why does the assistant ask me questions before building a page?",
    answer:
      "The page planning tools first ask what kind of website you are building (product landing page, services, business, WordPress-style, classic, e-commerce store or product page, web app, or custom), then about style, animation, the main action, the audience and brand colour, before they return a plan, so the site matches what you want instead of a default template. Say \"just build it\" to skip them; the assistant then states the assumptions it made.",
  },
  {
    question: "Will Aceternity UI or React Bits change my Neuctra theme?",
    answer:
      "No. Setup never runs shadcn init, sends component CSS to a separate effects.css that the Neuctra theme overrides, and the effects are coloured with Neuctra tokens. Neuctra UI stays the source of forms, buttons, cards, dialogs, navigation and tours.",
  },
];
