// The look a Studio user picks: any brand colour, a background tone, corners and a font.
// Returned as CSS that overrides the theme tokens, so every component follows it.
// Keep the option names in sync with neuctra-ui-server/src/studio-html.js.
import { ACCENTS } from "@/components/studio/site/options";

export const TONES = { plain: "Plain", warm: "Warm", cool: "Cool", brand: "Brand" };
export const RADII = { sharp: "Sharp", soft: "Soft", round: "Round" };
export const FONTS = {
  system: { label: "System", stack: "ui-sans-serif, system-ui, sans-serif" },
  inter: { label: "Inter", google: "Inter:wght@400..700", stack: '"Inter", sans-serif' },
  poppins: { label: "Poppins", google: "Poppins:wght@400;500;600;700", stack: '"Poppins", sans-serif' },
  grotesk: { label: "Space Grotesk", google: "Space+Grotesk:wght@400..700", stack: '"Space Grotesk", sans-serif' },
  serif: { label: "Lora", google: "Lora:wght@400..700", stack: '"Lora", serif' },
  mono: { label: "JetBrains Mono", google: "JetBrains+Mono:wght@400..700", stack: '"JetBrains Mono", monospace' },
};

const toRgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const toHex = (rgb) => `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
const mix = (hex, other, share) => toHex(toRgb(hex).map((value, i) => value * (1 - share) + toRgb(other)[i] * share));
const light = (hex) => toRgb(hex).map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)).reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => {
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

/** The nearest shade of the colour that is readable as text on the background (4.5:1). */
export function readable(hex, background) {
  const towards = light(background) > 0.5 ? "#000000" : "#ffffff";
  let shade = hex;
  for (let share = 0; contrast(shade, background) < 4.5 && share < 1; share += 0.01) shade = mix(hex, towards, share);
  return shade;
}

const BASE = {
  light: { background: "#fafafa", card: "#ffffff", popover: "#ffffff", muted: "#f4f4f5", accent: "#f4f4f5", input: "#f4f4f5", border: "#e4e4e7" },
  dark: { background: "#000000", card: "#121214", popover: "#18181b", muted: "#27272a", accent: "#1c1c1f", input: "#1c1c1f", border: "#27272a" },
};
const TINT = { background: 0.04, card: 0.015, popover: 0.015, muted: 0.08, accent: 0.08, input: 0.06, border: 0.14 };
const CORNERS = {
  sharp: { sm: 0, md: 0, lg: 0, xl: 0, "2xl": 0, "3xl": 0 },
  round: { sm: 0.5, md: 0.75, lg: 1, xl: 1.25, "2xl": 1.75, "3xl": 2.25 },
};

export const brandOf = (style) => style.color || ACCENTS[style.accent] || ACCENTS.green;

/** A finished page brings its own colours and font: only what the user picked goes on top of them. */
function ownCss(style) {
  const all = lookCss({ ...style, own: false }, (name) => (/primary|ring/.test(name) ? style.color : style.tone));
  // The page sets its tokens the same way, later in the document, so these selectors must weigh more.
  // Some pages set them on a wrapper instead of the root, under both the plain and the --color- name.
  const wrapper = '[class*="[--background:"]';
  return all
    .replace(/--((?:primary|ring|background|card|popover|muted|accent|input|border)[a-z-]*):([^;]+);/g, "--$1:$2;--color-$1:$2;")
    .replaceAll("html:root{", `html:root:root,html:root:root ${wrapper}{`)
    .replaceAll("html.dark{", `html.dark:root:root,html.dark:root:root ${wrapper}{`)
    .replace("html body{", `html:root body,html:root body [class*="page-font"],html:root body ${wrapper}{`);
}

export const styleCss = (style) => (style.own ? ownCss(style) : lookCss(style));

function lookCss(style, wanted = () => true) {
  const brand = brandOf(style);
  const tint = { warm: "#c2410c", cool: "#1d4ed8", brand }[style.tone];
  const tokens = (theme) => {
    // A dark page stays pure black; its tone shows on cards, fields and borders.
    const surface = Object.fromEntries(Object.entries(BASE[theme]).map(([name, hex]) => [name, tint && hex !== "#000000" ? mix(hex, tint, TINT[name]) : hex]));
    // The ready-made accents were chosen by hand; only a colour the user picked is adjusted.
    // In the dark it must read on black and still carry white text, so it settles near 4.5:1 with both.
    const primary = !style.color ? brand : theme === "light" ? readable(brand, surface.muted) : readable(readable(brand, "#ffffff"), "#000000");
    const all = { ...surface, primary, ring: primary, "primary-foreground": "#ffffff" };
    return Object.entries(all).filter(([name]) => wanted(name)).map(([name, value]) => `--${name}:${value};`).join("");
  };
  const font = FONTS[style.font];
  const corners = Object.entries(CORNERS[style.radius] ?? {}).map(([name, rem]) => `--radius-${name}:${rem}rem;`).join("");
  return [
    font?.google && `@import url("https://fonts.googleapis.com/css2?family=${font.google}&display=swap");`,
    `html:root{${tokens("light")}${corners}}`,
    `html.dark{${tokens("dark")}}`,
    font && `html body{font-family:${font.stack};}`,
  ].filter(Boolean).join("\n");
}

/** Studio's own toggles mark the chosen option with the solid brand colour. */
export const SOLID_TOGGLE = "aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:focus-visible:ring-primary-foreground";
