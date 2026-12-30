/*
 * Published as `@neuctra/ui/theme-script`. No "use client" here: a server file
 * can only call functions from a module without it.
 */

/** Theme mode supported by `ThemeProvider`. */
export type ThemeMode = "light" | "dark" | "system";

/** Storage key used by `ThemeProvider` and `getThemeScript` unless you pass another. */
export const DEFAULT_THEME_STORAGE_KEY = "neuctra-theme";

export interface ThemeScriptOptions {
  /** Storage key to read; must match the `ThemeProvider` `storageKey`. */
  storageKey?: string;
  /** Mode used when nothing is stored yet; must match the `ThemeProvider` `defaultMode`. */
  defaultMode?: ThemeMode;
  /** How the dark theme is marked; must match the `ThemeProvider` `attribute`. */
  attribute?: "class" | "data-theme" | "both";
}

// "</script>" inside a string would end the script element.
const quote = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c");

/**
 * Returns a tiny inline script that applies the saved (or system) theme to
 * `<html>` before the first paint, so returning dark-mode visitors never see a
 * light flash. Put it in a `<script>` in `<head>`: in the Next.js root layout
 * import it from `@neuctra/ui/theme-script` (this function can't be called from
 * a server file through `@neuctra/ui`), use `dangerouslySetInnerHTML` and add
 * `suppressHydrationWarning` to `<html>`; in Vite paste its result into
 * `index.html`.
 */
export function getThemeScript({
  storageKey = DEFAULT_THEME_STORAGE_KEY,
  defaultMode = "system",
  attribute = "class",
}: ThemeScriptOptions = {}): string {
  const useClass = attribute === "class" || attribute === "both";
  const useData = attribute === "data-theme" || attribute === "both";
  return `(function(){try{var m=null;try{m=localStorage.getItem(${quote(storageKey)})}catch(e){}if(m!=="light"&&m!=="dark"&&m!=="system")m=${quote(defaultMode)};var d=m==="dark"||(m==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;${useClass ? 'r.classList.toggle("dark",d);' : ""}${useData ? 'r.setAttribute("data-theme",d?"dark":"light");' : ""}r.style.colorScheme=d?"dark":"light"}catch(e){}})();`;
}
