"use client";

import { useState } from "react";
import { Button, Input } from "@neuctra/ui";

export default function CtaNewsletter() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <section className="px-5 py-16">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-foreground px-6 py-16 text-background sm:px-14 sm:py-20">
        <img src="/gallery/photos/workshop.webp" alt="" width={1200} height={800} loading="lazy" className="absolute inset-y-0 right-0 hidden h-full w-2/5 object-cover lg:block" />
        <div className="relative max-w-xl">
          <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">One good idea, every second Friday</h2>
          <p className="mt-5 leading-7 opacity-80">A short letter on running a small studio. No tracking, one click to leave.</p>
          {sent ? (
            <p role="status" className="mt-8 text-lg font-medium">Thanks. Check {email} to confirm.</p>
          ) : (
            <form onSubmit={(event) => { event.preventDefault(); setSent(true); }} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Input type="email" required aria-label="Email address" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} wrapperClassName="flex-1" inputClassName="bg-background text-foreground placeholder:text-secondary dark:bg-background" />
              <Button type="submit" size="lg">Join the list</Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
