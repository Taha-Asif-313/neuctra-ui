/*
 * Text and outline colours that stay readable with any theme. The raw tokens are
 * picked as fills: used as text, or on their own 10% tint, most of them miss the
 * 4.5:1 WCAG minimum. Mixing in the foreground darkens them on light pages and
 * lightens them on dark ones, so no extra theme token is needed.
 *
 * Whole class names, because Tailwind only finds classes written out in full.
 */
export const toneText = {
  primary: "text-[color:color-mix(in_oklab,var(--primary)_70%,var(--foreground))]",
  success: "text-[color:color-mix(in_oklab,var(--success)_85%,var(--foreground))]",
  warning: "text-[color:color-mix(in_oklab,var(--warning)_85%,var(--foreground))]",
  info: "text-[color:color-mix(in_oklab,var(--info)_85%,var(--foreground))]",
  destructive: "text-[color:color-mix(in_oklab,var(--destructive)_85%,var(--foreground))]",
} as const;

/** Outline of a form control, at least 3:1 against the page (WCAG 1.4.11). */
export const controlBorder =
  "border-[color:color-mix(in_oklab,var(--foreground)_45%,var(--background))]";
