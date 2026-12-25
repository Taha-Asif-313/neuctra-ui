import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Pricing - Neuctra UI",
  description: "Neuctra UI is free and open source. Pro unlocks the hosted MCP's premium sections, wired to Neuctra Authix and Finance, with higher monthly limits.",
  path: "/pricing",
});

export default function PricingLayout({ children }) {
  return children;
}
