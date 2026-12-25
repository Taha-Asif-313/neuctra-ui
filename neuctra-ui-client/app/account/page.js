"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@neuctra/ui";

// The old /account#tab links now live at /dashboard/*. A static export has no server
// redirects, so this page forwards in the browser (the hash never reaches a server anyway).
const MOVED = { studio: "/dashboard/websites", keys: "/dashboard/keys", plan: "/dashboard/plan" };

export default function AccountRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace(MOVED[window.location.hash.slice(1).split("/")[0]] || "/dashboard");
  }, [router]);
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <Spinner label="Opening your dashboard" />
    </main>
  );
}
