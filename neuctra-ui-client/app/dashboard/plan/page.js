"use client";

import PlanTab from "@/components/account/PlanTab";
import { PageHeader, useDashboard } from "@/components/dashboard/DashboardShell";

export default function PlanPage() {
  const { account, credits, keys, sites, history } = useDashboard();
  return (
    <>
      <PageHeader title="Plan & usage" description="What your plan includes and how much of it you have used this month." />
      <PlanTab account={account} credits={credits} keys={keys} sites={sites} history={history} />
    </>
  );
}
