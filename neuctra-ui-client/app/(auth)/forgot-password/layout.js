import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Reset your password - Neuctra UI",
  description: "Reset the password of your Neuctra UI account.",
  path: "/forgot-password",
  noIndex: true,
});

export default function Layout({ children }) {
  return children;
}
