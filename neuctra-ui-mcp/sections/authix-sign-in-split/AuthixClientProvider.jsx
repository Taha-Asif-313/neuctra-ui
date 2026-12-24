"use client";

import { useState } from "react";
import { NeuctraAuthix } from "@neuctra/authix";
import { AuthixProvider } from "@neuctra/authix-react";

// Publishable key only: it is safe in the browser and reaches just the signed-in user's own data.
export default function AuthixClientProvider({ children }) {
  const [authix] = useState(
    () =>
      new NeuctraAuthix({
        baseUrl: process.env.NEXT_PUBLIC_AUTHIX_URL,
        appId: process.env.NEXT_PUBLIC_AUTHIX_APP_ID,
        apiKey: process.env.NEXT_PUBLIC_AUTHIX_KEY,
      }),
  );
  return <AuthixProvider authix={authix}>{children}</AuthixProvider>;
}
