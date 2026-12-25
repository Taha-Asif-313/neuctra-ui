"use client";

import { useEffect, useState } from "react";
import { Divider, Spinner } from "@neuctra/ui";
import { API_URL, api } from "@/lib/account-api";

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
    <path d="M12.24 10.29v3.67h5.12c-.22 1.32-1.56 3.87-5.12 3.87-3.08 0-5.6-2.55-5.6-5.7s2.52-5.7 5.6-5.7c1.75 0 2.93.75 3.6 1.39l2.46-2.37C16.72 3.98 14.68 3 12.24 3 7.27 3 3.24 7.03 3.24 12s4.03 9 9 9c5.2 0 8.64-3.65 8.64-8.8 0-.59-.06-1.04-.14-1.49H12.24z" />
  </svg>
);

const GitHubMark = () => (
  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
  </svg>
);

const PROVIDERS = [
  { id: "google", label: "Google", Mark: GoogleMark },
  { id: "github", label: "GitHub", Mark: GitHubMark },
];

// The codes the server's OAuth callback sends back to /login?error=…
export const OAUTH_ERRORS = {
  cancelled: "Sign-in was cancelled. Pick a provider again, or use your email.",
  expired: "That sign-in link expired. Please try again.",
  email_unverified: "That account has no verified email. Verify it with the provider, or sign up with your email.",
  provider_unavailable: "That provider isn't available right now. Use your email instead.",
  disabled: "This account is disabled. Contact support if that's unexpected.",
  failed: "We couldn't finish signing you in. Please try again.",
};

/** "Continue with Google / GitHub": full-page links to the server, which runs the OAuth flow. */
export default function SocialButtons({ next = "/dashboard", dividerLabel = "or use your email" }) {
  const [enabled, setEnabled] = useState(null); // null = still checking
  const [going, setGoing] = useState(null);

  useEffect(() => {
    api("/auth/providers").then((data) => setEnabled(data.providers ?? []), () => setEnabled([]));
  }, []);

  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        {PROVIDERS.map(({ id, label, Mark }) => {
          const off = enabled !== null && !enabled.includes(id);
          return (
            <a
              key={id}
              href={off ? undefined : `${API_URL}/auth/oauth/${id}?next=${encodeURIComponent(next)}`}
              onClick={() => !off && setGoing(id)}
              aria-disabled={off || undefined}
              title={off ? `${label} sign-in isn't set up yet` : undefined}
              className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-background text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${off ? "cursor-not-allowed opacity-50" : "hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md motion-reduce:hover:translate-y-0"}`}
            >
              {going === id ? <Spinner size="xs" /> : <Mark />}
              {going === id ? "Redirecting" : label}
            </a>
          );
        })}
      </div>
      <Divider label={dividerLabel} className="my-4 [@media(max-height:760px)]:my-3" labelClassName="text-xs text-muted-foreground" />
    </div>
  );
}
