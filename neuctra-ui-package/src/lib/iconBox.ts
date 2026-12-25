import { cn } from "./cn";

/**
 * How a decorative icon is drawn, shared by every component with an `iconVariant` prop:
 * - plain: the icon alone, in the tone's colour
 * - soft:  a rounded square tinted with the tone (bg-tone/10)
 * - solid: a rounded square filled with the tone, icon in its foreground colour
 */
export type IconVariant = "plain" | "soft" | "solid";

/** The colour an icon box takes: the brand colour, a status colour, or a neutral grey. */
export type IconTone = "primary" | "success" | "warning" | "destructive" | "info" | "neutral";

/** Box sizes; each also sizes the svg inside. */
export type IconBoxSize = "sm" | "md" | "lg";

const PLAIN: Record<IconTone, string> = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
  neutral: "text-muted-foreground",
};

const SOFT: Record<IconTone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive",
  info: "bg-info/10 text-info",
  neutral: "bg-muted text-muted-foreground",
};

const SOLID: Record<IconTone, string> = {
  primary: "bg-primary text-primary-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
  info: "bg-info text-info-foreground",
  neutral: "bg-foreground text-background",
};

const SVG: Record<IconBoxSize, string> = { sm: "[&_svg]:size-3.5", md: "[&_svg]:size-4", lg: "[&_svg]:size-6" };
const BOX: Record<IconBoxSize, string> = { sm: "size-7", md: "size-9", lg: "size-12" };

/**
 * Classes for an icon wrapper. Plain gives the colour and icon size (no box); soft and
 * solid give a centred rounded-square box of `size`.
 * Pass the consumer's `iconClassName` as `className` so it wins.
 */
export function iconBoxClass(
  variant: IconVariant,
  { tone = "primary", size = "md", className }: { tone?: IconTone; size?: IconBoxSize; className?: string } = {},
): string {
  // Plain sizes the icon like the boxed variants do, so switching variant never resizes it.
  if (variant === "plain") return cn("inline-flex shrink-0 items-center", SVG[size], PLAIN[tone], className);
  return cn(
    "inline-flex shrink-0 items-center justify-center rounded-lg",
    BOX[size],
    SVG[size],
    variant === "solid" ? SOLID[tone] : SOFT[tone],
    className,
  );
}
