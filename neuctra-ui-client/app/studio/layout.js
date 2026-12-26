import { MotionPreferenceProvider } from "@/components/patterns/MotionPreference";
import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Studio - Neuctra UI",
  description: "Describe your business and get a finished website built with Neuctra UI.",
  path: "/studio",
  noIndex: true,
});

export default function StudioLayout({ children }) {
  return (
    <MotionPreferenceProvider app startPaused={false}>
      {children}
    </MotionPreferenceProvider>
  );
}
