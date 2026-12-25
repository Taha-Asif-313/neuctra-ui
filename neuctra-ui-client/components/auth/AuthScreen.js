"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import WavesBackdrop from "@/components/home/WavesBackdrop";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import ClickSpark from "@/components/ClickSpark";
import { useLiteEffects } from "@/lib/use-lite-effects";
import { useThemeColor } from "@/lib/use-theme-color";
import BuildShowcase from "./BuildShowcase";

const TABS = [
  { mode: "login", href: "/login", label: "Sign in" },
  { mode: "signup", href: "/signup", label: "Create account" },
];

/**
 * One-screen auth layout over React Bits waves: a glass form card (Aceternity
 * glowing border, React Bits click sparks) and, from lg up, a live "site building
 * itself" scene. `name` personalises the scene; `celebrate` plays the success moment.
 * Every control inside is Neuctra UI; the effects only decorate.
 */
export default function AuthScreen({ mode, title, subtitle, children, footer, name = "", celebrate = false }) {
  const lite = useLiteEffects();
  const spark = useThemeColor("--primary", "#00c214");
  const tabIndex = TABS.findIndex((tab) => tab.mode === mode);

  return (
    <div className="relative isolate grid h-dvh w-full overflow-hidden bg-background text-foreground font-primary lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <WavesBackdrop aurora={false} waveMask="[mask-image:radial-gradient(ellipse_at_30%_50%,black_20%,transparent_75%)]" />

      <main className="relative flex h-dvh flex-col overflow-hidden px-4 py-3 sm:px-8 sm:py-4 lg:px-10">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <img src="/logo.png" width={32} height={32} className="size-8 invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0" alt="" />
            <span className="text-base font-semibold tracking-tight">Neuctra UI</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs text-secondary backdrop-blur transition-colors hover:border-primary/50 hover:text-foreground">
            <ArrowLeft size={13} aria-hidden="true" /> Back to site
          </Link>
        </header>

        <div className="flex min-h-0 flex-1 items-center justify-center py-2">
          <ClickSpark sparkColor={spark} sparkCount={10} sparkRadius={26} sparkSize={9} disabled={lite} className="!h-auto w-full max-w-[23rem]">
            <div className="relative rounded-3xl border border-border bg-background/75 p-5 shadow-xl backdrop-blur-xl sm:p-6 [@media(max-height:760px)]:p-4">
              <GlowingEffect spread={42} glow proximity={72} inactiveZone={0.05} borderWidth={2} disabled={lite} />

              {tabIndex !== -1 && (
                <nav aria-label="Account" className="relative mb-5 grid [@media(max-height:760px)]:mb-4 grid-cols-2 rounded-xl bg-muted/70 p-1 text-xs font-medium">
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-background shadow-sm ring-1 ring-border transition-transform duration-300 ease-out motion-reduce:transition-none"
                    style={{ transform: `translateX(${tabIndex * 100}%)` }}
                  />
                  {TABS.map((tab) => (
                    <Link
                      key={tab.mode}
                      href={tab.href}
                      aria-current={tab.mode === mode ? "page" : undefined}
                      className={`relative z-10 rounded-lg py-1.5 text-center transition-colors ${tab.mode === mode ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      {tab.label}
                    </Link>
                  ))}
                </nav>
              )}

              <h1 className="sr-only">{title}</h1>
              {/* Sign in / sign up: the tabs name the page, so the title is for screen readers only. */}
              {tabIndex === -1 && (
                <div aria-hidden="true">
                  <TextGenerateEffect key={title} words={title} filter={!lite} duration={0.35} className="text-2xl font-semibold tracking-tight sm:text-[1.7rem]" />
                </div>
              )}
              {subtitle && <p className={`text-sm leading-6 text-secondary [@media(max-height:700px)]:hidden ${tabIndex === -1 ? "mt-1.5" : ""}`}>{subtitle}</p>}
              <div className="mt-5 [@media(max-height:760px)]:mt-4">{children}</div>
              {footer && <div className="mt-4 text-center text-sm text-secondary">{footer}</div>}
            </div>
          </ClickSpark>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          <Link href="/terms" className="hover:text-foreground">Terms</Link>
          <span aria-hidden="true"> · </span>
          <Link href="/privacypolicy" className="hover:text-foreground">Privacy</Link>
        </p>
      </main>

      <BuildShowcase name={name} celebrate={celebrate} />
    </div>
  );
}
