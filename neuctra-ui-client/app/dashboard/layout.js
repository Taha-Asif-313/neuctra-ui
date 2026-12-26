import DashboardShell from "@/components/dashboard/DashboardShell";
import { MotionPreferenceProvider } from "@/components/patterns/MotionPreference";
import { buildMetadata } from "@/lib/seo/buildMetadata";

export const metadata = buildMetadata({
  title: "Dashboard - Neuctra UI",
  description: "Your Neuctra UI websites, API keys, plan and usage.",
  path: "/dashboard",
  noIndex: true,
});

// Outside the (site) group on purpose: the dashboard has its own shell, not the public Navbar and Footer.
export default function DashboardLayout({ children }) {
  return (
    <MotionPreferenceProvider app>
      <DashboardShell>{children}</DashboardShell>
    </MotionPreferenceProvider>
  );
}
