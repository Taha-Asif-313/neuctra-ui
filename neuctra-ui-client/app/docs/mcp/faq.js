import { MCP_ADDRESS } from "@/lib/mcp";

// Shared by page.js (visible FAQ) and layout.js (FAQPage schema) so they never drift.
export const mcpFaq = [
  {
    question: "How do I connect Neuctra UI MCP to my AI coding assistant?",
    answer:
      `Create a free API key in the dashboard, then add ${MCP_ADDRESS} as a remote MCP server in your AI tool, with the header Authorization: Bearer YOUR_API_KEY. The API keys page shows the ready command for Claude Code and Cursor.`,
  },
  {
    question: "What can the AI do once Neuctra UI MCP is connected?",
    answer:
      "It can set up a project with Neuctra UI and the Aceternity UI and React Bits effects layer, ask you about style and goals, plan complete pages with components, design rules, SEO and per-section effects, look up exact component props, and validate the code it writes. The server has 8 tools, including open-neuctra-ui-link, neuctra-ui-setup, neuctra-ui-design-plan, neuctra-ui-design, get-neuctra-ui-component and validate-ui-code.",
  },
  {
    question: "Do I need to install anything to use the MCP?",
    answer:
      "No. The MCP is hosted, so there is no package to install or update. It cannot see or change your files: for project setup it returns the exact commands and files, and your assistant applies them. The older @neuctra/ui-mcp package gets no more updates.",
  },
  {
    question: "Why does the assistant ask me questions before building a page?",
    answer:
      "neuctra-ui-design-plan first asks for the full context (what you are building, for whom, your offer, pages, existing assets and sites you like), then what kind of website it is (product landing page, services, business, WordPress-style, classic, e-commerce store or product page, web app, or custom), then about style, corners, animation, visuals, the main action, the audience and brand colour. If you choose image placeholders, it offers image-generation prompts and tells you where to put each file. The site then matches what you want instead of a default template. Say \"just build it\" to skip the questions; the assistant then states the assumptions it made.",
  },
  {
    question: "How much of the AI's context does Neuctra UI MCP use?",
    answer:
      "About 35k tokens for a full landing page (questions, plan, section code, components and validation), under 20% of a 200k context window. Models with 64k tokens or less should use budget: \"small\" (about 22k for the same page) and build one section at a time. On later pages, sharedRules: false and includeFoundation: false avoid sending the same rules and code again.",
  },
  {
    question: "Will Aceternity UI or React Bits change my Neuctra theme?",
    answer:
      "No. Setup never runs shadcn init, sends component CSS to a separate effects.css that the Neuctra theme overrides, and the effects are coloured with Neuctra tokens. Neuctra UI stays the source of forms, buttons, cards, dialogs, navigation and tours.",
  },
];
