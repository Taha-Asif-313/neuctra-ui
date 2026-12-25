// Prices are placeholders to test, not final. Limits must match neuctra-ui-server/src/plans.js.
export const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    summary: "The open-source library, CLI and local MCP, plus the hosted MCP to try.",
    features: ["Every @neuctra/ui component", "Local MCP and CLI", "Hosted MCP: 300 tool calls a month", "Free sections and landing signatures"],
    cta: { label: "Create a free account", href: "/signup" },
  },
  {
    id: "pro",
    name: "Pro",
    price: "$19",
    period: "per month",
    summary: "For developers shipping real products with AI.",
    features: ["Everything in Free", "Pro sections wired to Neuctra Authix and Finance", "Hosted MCP: 20,000 tool calls a month", "Studio: 30 AI website credits a month", "New Pro sections as they ship"],
    cta: { label: "Get Pro", href: "mailto:contact@neuctraui.com?subject=Neuctra%20UI%20Pro" },
    featured: true,
  },
  {
    id: "team",
    name: "Team",
    price: "$49",
    period: "per month",
    summary: "For agencies and teams building many sites.",
    features: ["Everything in Pro", "Hosted MCP: 100,000 tool calls a month", "Studio: 150 AI website credits a month", "Priority support"],
    cta: { label: "Talk to us", href: "mailto:contact@neuctraui.com?subject=Neuctra%20UI%20Team" },
  },
];
