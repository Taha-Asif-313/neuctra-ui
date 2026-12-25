"use client";

import StudioTab from "@/components/account/StudioTab";
import { PageHeader, useDashboard } from "@/components/dashboard/DashboardShell";

export default function WebsitesPage() {
  const { account, credits, sites, reloadSites } = useDashboard();
  return (
    <>
      <PageHeader title="Projects" description="Websites, app designs and architectures made with Studio. Open one to edit it full screen, or start a new one." />
      <StudioTab account={account} credits={credits} sites={sites} reloadSites={reloadSites} />
    </>
  );
}
