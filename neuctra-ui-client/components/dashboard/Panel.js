"use client";

import { GlowingEffect } from "@/components/ui/glowing-effect";
import { useLiteEffects } from "@/lib/use-lite-effects";

/** A dashboard card whose border lights up near the pointer. */
export default function Panel({ as: Tag = "section", className = "p-5", children, ...rest }) {
  const lite = useLiteEffects();
  return (
    <Tag className={`relative min-w-0 rounded-2xl border border-border ${className}`} {...rest}>
      <GlowingEffect disabled={lite} proximity={48} spread={36} inactiveZone={0.01} borderWidth={2} />
      {children}
    </Tag>
  );
}
