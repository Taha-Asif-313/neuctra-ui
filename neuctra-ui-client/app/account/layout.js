import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({ title: "Your account - Neuctra UI", description: "Your Neuctra UI dashboard.", path: "/account", noIndex: true });

export default function Layout({ children }) {
  return children;
}
