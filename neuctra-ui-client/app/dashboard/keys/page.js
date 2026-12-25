"use client";

import ApiKeys from "@/components/account/ApiKeys";
import { PageHeader, useDashboard } from "@/components/dashboard/DashboardShell";

export default function KeysPage() {
  const { account, keys, reloadKeys } = useDashboard();
  return (
    <>
      <PageHeader title="API keys" description="Connect Claude Code, Cursor or any MCP client to the hosted Neuctra UI MCP." />
      <ApiKeys keys={keys} reload={reloadKeys} canCreate={account.user.isVerified} />
    </>
  );
}
