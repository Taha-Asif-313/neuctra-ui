"use client";

import React, {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

const HostContext = createContext<HTMLElement | null>(null);

/** Set by `<ThemeProvider applyTo="wrapper">`, whose class would not reach a portal. */
export const ThemeScopeContext = createContext<{
  className?: string;
  "data-theme"?: string;
  style: React.CSSProperties;
} | null>(null);

const noop = () => () => {};
/** False on the server and while hydrating, true from then on. */
export const useIsClient = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

const stop = (event: React.SyntheticEvent) => event.stopPropagation();

/**
 * Renders at the end of <body>, or inside the surrounding dialog's
 * `PortalHost`: `position: fixed` breaks inside an ancestor with a transform or
 * filter, and an ancestor's stacking context would put the panel under later
 * content. React would still send clicks on to whatever wraps the component, so
 * they stop here.
 */
export function Portal({ children }: { children: ReactNode }) {
  const host = useContext(HostContext);
  const scope = useContext(ThemeScopeContext);
  if (!useIsClient()) return null;
  return createPortal(
    <div
      {...scope}
      style={{ ...scope?.style, display: "contents" }}
      onClick={stop}
      onSubmit={stop}
    >
      {children}
    </div>,
    host ?? document.body,
  );
}

/**
 * Wrap the content of a modal dialog in this, inside the element that has the
 * focus trap: menus and calendars opened in there then render inside the
 * dialog, where Tab and screen readers can reach them.
 */
export function PortalHost({ children }: { children: ReactNode }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  return (
    <HostContext.Provider value={host}>
      {children}
      <div ref={setHost} style={{ display: "contents" }} />
    </HostContext.Provider>
  );
}
