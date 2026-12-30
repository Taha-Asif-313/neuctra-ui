import { MotionPreferenceProvider } from "@/components/patterns/MotionPreference";
import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Mobile App Studio - Neuctra UI",
  description: "Edit the screens of a mobile app, then give your AI assistant the link to get the code.",
  path: "/app-studio",
  noIndex: true,
});

export default function AppStudioLayout({ children }) {
  return (
    <MotionPreferenceProvider app startPaused={false}>
      {children}
    </MotionPreferenceProvider>
  );
}
