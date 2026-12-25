import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Create your account - Neuctra UI",
  description: "Create a free Neuctra UI account and get an API key for the hosted MCP.",
  path: "/signup",
  noIndex: true,
});

export default function Layout({ children }) {
  return children;
}
