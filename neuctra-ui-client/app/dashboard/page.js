"use client";

import Overview from "@/components/account/Overview";
import { useDashboard } from "@/components/dashboard/DashboardShell";

export default function DashboardOverviewPage() {
  const { account, keys, history, reload } = useDashboard();
  return <Overview account={account} keys={keys} history={history} onVerified={reload} />;
}
