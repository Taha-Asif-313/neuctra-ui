"use client";

import { ReactSignedIn, ReactSignedOut, ReactUserButton, useAuthix } from "@neuctra/authix-react";

/**
 * Top bar that switches between the Authix account menu and a Sign in button.
 * Must render inside <AuthixClientProvider>.
 */
export default function AppHeader({ logo, links = [], signInHref = "/login", darkMode = true }) {
  const authix = useAuthix();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <a href="/" className="flex min-h-11 items-center font-semibold text-foreground">
          {logo}
        </a>
        <nav aria-label="Main" className="hidden flex-1 md:block">
          <ul className="flex gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="flex min-h-11 items-center rounded-md px-3 text-sm text-secondary hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto">
          <ReactSignedIn>
            {/* logoutUser clears the session cookie and reloads the page. */}
            <ReactUserButton darkMode={darkMode} onLogout={() => authix.logoutUser()} />
          </ReactSignedIn>
          <ReactSignedOut>
            <a
              href={signInHref}
              className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Sign in
            </a>
          </ReactSignedOut>
        </div>
      </div>
    </header>
  );
}
