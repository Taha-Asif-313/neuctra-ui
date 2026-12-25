import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Sign in - Neuctra UI",
  description: "Sign in to your Neuctra UI account to manage API keys and your plan.",
  path: "/login",
  noIndex: true,
});

export default function Layout({ children }) {
  return children;
}
