"use client";

import { createContext, useContext, useId } from "react";
import { MotionConfig, motion } from "framer-motion";

// Studio's stand-in for `Phones` of the mobile app templates (lib/studio/pages.js swaps it in).
// The gallery shows a phone per screen; here one app shows the screen that is open.
// value: { id, go, items: [id, name, Icon][], screen }. `screen(show)` returns the open screen,
// and `show(name)` draws one of the template's own.
export const AppScreens = createContext(null);

export function Phones({ render, tabs }) {
  const { id, go, items, screen } = useContext(AppScreens);
  const nav = useId();
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto flex h-dvh w-full max-w-xl flex-col overflow-hidden bg-background text-foreground">
        <motion.div key={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="flex min-h-0 flex-1 flex-col">
          {screen((name) => render({ id: name, go }))}
        </motion.div>
        {items.length > 0 && (
          <div data-tabs="" style={{ "--tabs": items.length }} className="shrink-0 [&_nav.grid]:grid-cols-[repeat(var(--tabs),minmax(0,1fr))]">
            {tabs({ id, go, items, nav, label: "Main" })}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
