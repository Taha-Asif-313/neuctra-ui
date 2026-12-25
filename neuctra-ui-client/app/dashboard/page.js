"use client";

import Overview from "@/components/account/Overview";
import { useDashboard } from "@/components/dashboard/DashboardShell";

export default function DashboardOverviewPage() {
  const { account, keys, sites, credits, reload } = useDashboard();
  return <Overview account={account} keys={keys} sites={sites} credits={credits} onVerified={reload} />;
}
