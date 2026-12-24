"use client";

import { ReactUserLogin } from "@neuctra/authix-react";
import { Check } from "lucide-react";

/**
 * Sign-in page: brand panel + working Authix login. Must render inside <AuthixClientProvider>.
 */
export default function SignInSplit({
  brand,
  headline,
  points = [],
  signupUrl = "/signup",
  primaryColor,
  darkMode = true,
  onSuccess,
}) {
  return (
    <main className="grid min-h-dvh bg-background lg:grid-cols-2">
      <section
        aria-labelledby="sign-in-brand"
        className="flex flex-col justify-center border-b border-border px-6 py-12 sm:px-12 lg:border-b-0 lg:border-r lg:px-16"
      >
        <p className="text-sm font-semibold text-primary">{brand}</p>
        <h1 id="sign-in-brand" className="mt-3 max-w-md text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {headline}
        </h1>
        <ul className="mt-8 max-w-md space-y-5">
          {points.slice(0, 3).map((point) => (
            <li key={point.title} className="flex gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check size={14} aria-hidden="true" />
              </span>
              <span>
                <span className="block font-medium text-foreground">{point.title}</span>
                <span className="mt-1 block text-sm leading-6 text-secondary">{point.desc}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Sign in" className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <ReactUserLogin
            title={`Sign in to ${brand}`}
            signupUrl={signupUrl}
            primaryColor={primaryColor}
            darkMode={darkMode}
            onSuccess={onSuccess}
          />
        </div>
      </section>
    </main>
  );
}
