import { MotionPreferenceProvider } from "@/components/patterns/MotionPreference";
import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Web App Studio - Neuctra UI",
  description: "Build the pages of a web app or a dashboard, then give your AI assistant the link to get the code.",
  path: "/web-app-studio",
  noIndex: true,
});

export default function WebAppStudioLayout({ children }) {
  return (
    <MotionPreferenceProvider app startPaused={false}>
      {children}
    </MotionPreferenceProvider>
  );
}
