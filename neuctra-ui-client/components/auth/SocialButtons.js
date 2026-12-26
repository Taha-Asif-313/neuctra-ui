"use client";

import { useEffect, useState } from "react";
import { Divider, Spinner } from "@neuctra/ui";
import { API_URL, api } from "@/lib/account-api";

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const GitHubMark = () => (
  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
  </svg>
);

// Each provider's own brand colours, not the theme's. GitHub's brand is near-black and white.
const PROVIDERS = [
  { id: "google", label: "Google", Mark: GoogleMark, look: "border-border bg-background" },
  { id: "github", label: "GitHub", Mark: GitHubMark, look: "border-[#24292f] bg-[#24292f] text-white dark:border-white/20" },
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
        {PROVIDERS.map(({ id, label, Mark, look }) => {
          const off = enabled !== null && !enabled.includes(id);
          return (
            <a
              key={id}
              href={off ? undefined : `${API_URL}/auth/oauth/${id}?next=${encodeURIComponent(next)}`}
              onClick={() => !off && setGoing(id)}
              aria-disabled={off || undefined}
              title={off ? `${label} sign-in isn't set up yet` : undefined}
              className={`inline-flex h-9 items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${look} ${off ? "cursor-not-allowed opacity-50" : "hover:border-primary/50 hover:shadow-md"}`}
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
