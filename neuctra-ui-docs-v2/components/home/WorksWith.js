"use client";

import FadeRule from "@/components/home/FadeRule";
import LogoLoop from "@/components/LogoLoop";
import { useLiteEffects } from "@/lib/use-lite-effects";

const STACK = [
  "React", "Next.js", "Vite", "React Router", "Remix", "Tailwind CSS v4", "TypeScript",
  "Claude Code", "Cursor", "VS Code", "Codex", "Aceternity UI", "React Bits",
];

/** Tools Neuctra UI works with. A compatibility list, not a customer list. */
export default function WorksWith() {
  const still = useLiteEffects();
  const logos = STACK.map((name) => ({
    title: name,
    node: <span className="whitespace-nowrap text-base font-medium text-secondary">{name}</span>,
  }));

  return (
    <section aria-labelledby="home-stack-heading" className="relative py-10">
      <FadeRule className="top-0" />
      <FadeRule className="bottom-0" />
      <h2 id="home-stack-heading" className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Works with your stack and your assistant
      </h2>
      <div className="mt-6">
        {still ? (
          <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-8 gap-y-3 px-4">
            {STACK.map((name) => (
              <li key={name} className="text-base font-medium text-secondary">{name}</li>
            ))}
          </ul>
        ) : (
          <LogoLoop logos={logos} speed={50} gap={48} logoHeight={24} pauseOnHover ariaLabel="Works with" />
        )}
      </div>
    </section>
  );
}
