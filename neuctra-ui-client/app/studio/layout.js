import { MotionPreferenceProvider } from "@/components/patterns/MotionPreference";
import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Website Studio - Neuctra UI",
  description: "Drag ready-made sections onto a page, then give your AI assistant the link to get the code.",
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
