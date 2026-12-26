"use client";

import Overview from "@/components/account/Overview";
import { useDashboard } from "@/components/dashboard/DashboardShell";

export default function DashboardOverviewPage() {
  const { account, keys, sites, credits, history, reload } = useDashboard();
  return <Overview account={account} keys={keys} sites={sites} credits={credits} history={history} onVerified={reload} />;
}
