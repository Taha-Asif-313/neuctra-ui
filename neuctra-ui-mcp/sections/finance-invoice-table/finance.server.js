import { NeuctraFinance } from "@neuctra/finance";

// Server key: never import this file from a "use client" component.
export const finance = new NeuctraFinance({
  serverUrl: process.env.NEUCTRA_FINANCE_URL,
  apiKey: process.env.NEUCTRA_FINANCE_KEY,
});
