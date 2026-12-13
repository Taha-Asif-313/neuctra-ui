import { CRAFT_RULES, EFFECTS_POST_INSTALL } from "../../utils/craft-rules.mjs";

// Effects layer for page briefs: Aceternity UI + React Bits on top of Neuctra UI.
// Names were checked against https://ui.aceternity.com/registry/{name}.json and
// https://reactbits.dev/r/{Name}-TS-TW.json (Dec 2026).
// shortcut: hand-kept catalog, re-check names when either registry renames items.

const A = "aceternity";
const R = "react-bits";
// Application screens only get quiet, state-confirming motion.
const APP_SAFE = new Set(["FadeContent", "AnimatedContent", "CountUp", "SpotlightCard", "glowing-effect", "GlareHover"]);
const MOODS = ["technical", "elegant", "playful", "trust", "modern"];

// [library, name, roles, moods ("*" = any), flags]  flags: w = WebGL/canvas (heavy), g = gsap
const CATALOG = [
  // Hero / section backgrounds
  [A, "aurora-background", ["heroBackground"], ["elegant", "modern", "playful"]],
  [A, "background-beams", ["heroBackground"], ["technical", "modern"]],
  [A, "background-beams-with-collision", ["heroBackground"], ["playful", "technical"]],
  [A, "spotlight-new", ["heroBackground", "ctaBackground"], ["*"]],
  [A, "lamp", ["heroBackground"], ["modern", "technical"]],
  [A, "wavy-background", ["heroBackground"], ["playful", "elegant"]],
  [A, "background-lines", ["heroBackground"], ["trust", "elegant", "modern"]],
  [A, "background-gradient-animation", ["heroBackground"], ["playful", "modern"]],
  [A, "shooting-stars", ["heroBackground"], ["technical", "playful"]],
  [A, "vortex", ["heroBackground"], ["playful"], "w"],
  [R, "Aurora", ["heroBackground"], ["elegant", "modern"], "w"],
  [R, "LightRays", ["heroBackground"], ["modern", "elegant", "technical"], "w"],
  [R, "DarkVeil", ["heroBackground"], ["technical", "modern"], "w"],
  [R, "Threads", ["heroBackground"], ["technical", "elegant"], "w"],
  [R, "Silk", ["heroBackground"], ["elegant"], "w"],
  [R, "DotGrid", ["heroBackground"], ["technical", "modern", "trust"], "w"],
  [R, "Galaxy", ["heroBackground"], ["playful", "technical"], "w"],
  [R, "Beams", ["heroBackground"], ["technical"], "w"],
  [R, "Iridescence", ["heroBackground"], ["playful", "elegant"], "w"],
  [R, "Orb", ["heroBackground"], ["modern", "technical"], "w"],
  [R, "Particles", ["heroBackground", "ctaBackground"], ["technical", "playful"], "w"],
  [R, "Waves", ["heroBackground", "ctaBackground"], ["technical", "modern", "elegant", "trust"], "w"],
  [A, "background-ripple-effect", ["heroBackground"], ["technical", "modern", "playful"]],
  [A, "dotted-glow-background", ["heroBackground", "ctaBackground"], ["technical", "trust", "modern"]],
  [A, "glowing-stars", ["heroBackground"], ["technical", "playful"]],
  [A, "stars-background", ["heroBackground"], ["technical", "elegant"]],
  [A, "noise-background", ["heroBackground", "ctaBackground"], ["elegant", "trust", "modern"]],
  [A, "background-cubes-grid", ["heroBackground"], ["technical", "playful"]],
  [A, "canvas-reveal-effect", ["heroBackground"], ["technical", "modern"], "w"],
  [A, "dither-shader", ["heroBackground"], ["technical", "modern"], "w"],
  [A, "cloud-shader", ["heroBackground"], ["elegant", "trust"], "w"],
  [R, "SoftAurora", ["heroBackground"], ["elegant", "trust"], "w"],
  [R, "LiquidEther", ["heroBackground"], ["playful", "modern"], "w"],
  [R, "FloatingLines", ["heroBackground"], ["modern", "elegant", "technical"], "w"],
  [R, "LightPillar", ["heroBackground"], ["modern", "elegant"], "w"],
  [R, "ColorBends", ["heroBackground"], ["playful", "modern"], "w"],
  [R, "Grainient", ["heroBackground"], ["elegant", "modern", "trust"], "w"],
  [R, "Topography", ["heroBackground"], ["trust", "elegant"], "w"],
  [R, "GradientBlinds", ["heroBackground"], ["modern", "elegant"], "w"],
  [R, "FaultyTerminal", ["heroBackground"], ["technical"], "w"],
  [R, "LetterGlitch", ["heroBackground"], ["technical"], "w"],
  [R, "GridScan", ["heroBackground"], ["technical"], "w"],
  [R, "Radar", ["heroBackground"], ["technical", "trust"], "w"],
  [R, "RippleGrid", ["heroBackground"], ["technical", "modern"], "w"],
  [R, "ShapeGrid", ["heroBackground"], ["modern", "trust", "technical"], "w"],
  [R, "PixelBlast", ["heroBackground"], ["playful", "technical"], "w"],
  [R, "Dither", ["heroBackground"], ["technical", "playful"], "w"],
  [R, "Hyperspeed", ["heroBackground"], ["playful", "technical"], "w"],
  [R, "Plasma", ["heroBackground"], ["playful", "modern"], "w"],
  [R, "Prism", ["heroBackground"], ["modern", "elegant"], "w"],
  [R, "LiquidChrome", ["heroBackground"], ["elegant", "playful"], "w"],
  [R, "Balatro", ["heroBackground"], ["playful"], "w"],
  [R, "Ballpit", ["heroBackground"], ["playful"], "w"],
  // Hero interaction: the page answers the pointer (desktop only, never replaces the native cursor)
  [A, "following-pointer", ["interaction"], ["playful", "modern"]],
  [A, "svg-mask-effect", ["interaction"], ["elegant", "modern", "technical"]],
  [A, "text-hover-effect", ["interaction"], ["modern", "elegant", "technical"]],
  [A, "gravity-trail", ["interaction"], ["playful"]],
  [A, "matrix-trail", ["interaction"], ["technical"]],
  [R, "MagnetLines", ["interaction"], ["technical", "modern"]],
  [R, "Crosshair", ["interaction"], ["technical"]],
  [R, "CursorGrid", ["interaction"], ["technical", "modern"]],
  [R, "GlowCursor", ["interaction"], ["modern", "elegant", "technical"]],
  [R, "GhostCursor", ["interaction"], ["elegant"]],
  [R, "Ribbons", ["interaction"], ["playful", "elegant"], "w"],
  [R, "PixelTrail", ["interaction"], ["technical", "playful"], "w"],
  [R, "SplashCursor", ["interaction"], ["playful"], "w"],
  [R, "BlobCursor", ["interaction"], ["playful"]],
  [R, "Cubes", ["interaction"], ["technical", "playful"]],
  [R, "VariableProximity", ["interaction"], ["elegant", "trust", "modern"]],
  [R, "TextPressure", ["interaction"], ["playful", "modern"]],
  [A, "background-boxes", ["ctaBackground"], ["playful", "technical", "modern"]],
  [A, "sparkles", ["ctaBackground"], ["playful", "elegant"]],
  [A, "meteors", ["ctaBackground"], ["technical", "playful"]],
  // Headline and accent text
  [R, "SplitText", ["headline"], ["*"], "g"],
  [R, "BlurText", ["headline"], ["elegant", "trust", "modern"]],
  [A, "text-generate-effect", ["headline", "reveal"], ["modern", "elegant", "trust"]],
  [R, "DecryptedText", ["headline", "accentWord"], ["technical"]],
  [R, "TextType", ["headline"], ["technical", "playful"], "g"],
  [A, "typewriter-effect", ["headline"], ["technical", "playful"]],
  [R, "TrueFocus", ["headline"], ["modern", "technical"]],
  [A, "flip-words", ["accentWord"], ["*"]],
  [R, "RotatingText", ["accentWord"], ["playful", "modern", "technical"]],
  [R, "ShinyText", ["accentWord"], ["elegant", "modern", "technical"]],
  [R, "GradientText", ["accentWord"], ["playful", "modern"]],
  [A, "hero-highlight", ["accentWord"], ["trust", "modern"]],
  [A, "pointer-highlight", ["accentWord"], ["trust", "modern", "elegant"]],
  [A, "colourful-text", ["accentWord"], ["playful"]],
  // Scroll reveal
  [R, "FadeContent", ["reveal"], ["*"], "g"],
  [R, "AnimatedContent", ["reveal"], ["*"], "g"],
  [R, "ScrollReveal", ["reveal"], ["elegant", "modern", "trust"], "g"],
  [R, "ScrollFloat", ["reveal"], ["playful", "modern"], "g"],
  // Card hover
  [A, "card-spotlight", ["cardHover"], ["technical", "modern"]],
  [R, "SpotlightCard", ["cardHover"], ["*"]],
  [R, "GlareHover", ["cardHover"], ["elegant", "modern", "trust"]],
  [A, "glowing-effect", ["cardHover"], ["technical", "modern"]],
  [A, "3d-card", ["cardHover"], ["playful", "modern"]],
  [R, "TiltedCard", ["gallery"], ["playful", "elegant"]],
  [A, "evervault-card", ["cardHover"], ["technical"]],
  [A, "wobble-card", ["cardHover"], ["playful"]],
  // CTA buttons and cursor
  [A, "hover-border-gradient", ["cta"], ["*"]],
  [A, "moving-border", ["cta"], ["technical", "modern", "playful"]],
  [R, "StarBorder", ["cta"], ["elegant", "technical", "modern"]],
  [R, "ElectricBorder", ["cta"], ["technical", "playful"]],
  [R, "Magnet", ["cta"], ["*"]],
  [R, "ClickSpark", ["cta"], ["playful"]],
  // Logos, testimonials, stats
  [R, "LogoLoop", ["marquee"], ["*"]],
  [A, "infinite-moving-cards", ["marquee"], ["*"]],
  [R, "CountUp", ["stats"], ["*"]],
  // Product / workflow showcase
  [A, "sticky-scroll-reveal", ["showcase"], ["*"]],
  [A, "tracing-beam", ["showcase"], ["technical", "trust", "modern"]],
  [A, "container-scroll-animation", ["showcase"], ["modern", "technical", "playful"]],
  [R, "ScrollStack", ["showcase"], ["modern", "playful", "elegant"]],
  [A, "lens", ["showcase", "gallery"], ["elegant", "playful"]],
  // Galleries
  [R, "CircularGallery", ["gallery"], ["playful", "elegant"], "w"],
  [A, "parallax-scroll", ["gallery"], ["elegant", "modern"]],
  [A, "focus-cards", ["gallery"], ["elegant", "modern", "playful"]],
].map(([library, name, roles, moods, flags = ""]) => ({
  library,
  name,
  roles,
  moods,
  heavy: flags.includes("w"),
  install: library === A ? `npx shadcn@latest add @aceternity/${name}` : `npx shadcn@latest add @react-bits/${name}-TS-TW`,
}));

const ROLE_USE = {
  heroBackground: "Choose from options by what the site is about (its product, story and audience), not by habit: aurora is one choice among many. Decorative layer: absolute inset-0 -z-10, pointer-events-none, aria-hidden, behind the Neuctra Container holding the hero copy and Buttons.",
  ctaBackground: "Decorative layer behind the final CTA band; the CTA copy and Neuctra Button sit on top.",
  headline: "Animate the hero H1 once on load. Keep the full sentence in the DOM (aria-label or visually hidden copy) for SEO and screen readers.",
  accentWord: "One accent word or phrase inside the headline or eyebrow, never a whole paragraph.",
  reveal: "Wrap a section's content so it eases in once (once: true) on first scroll into view.",
  cardHover: "Wrap the Neuctra Card (the content stays Neuctra); strip the effect's own background, border and padding so the Neuctra Card shows through.",
  interaction: "One pointer-driven moment in the hero that shows the product's idea (e.g. a mask that reveals, lines that turn to the cursor). Desktop and fine pointers only; keep the native cursor; static under reduced motion and on touch.",
  cta: "Wrap the primary Neuctra Button only. Never more than one decorated button per view.",
  marquee: "Logo strip or real testimonials. Pause on hover, and render a static row under reduced motion.",
  stats: "Count up real numbers once when the stat enters the viewport; the final value is the rendered text.",
  showcase: "Product, workflow or before/after proof. Screens and text inside stay Neuctra components or real screenshots. For before/after, use the before-after-wipe signature of neuctra-ui-design (keyboard accessible); Aceternity compare is not.",
  gallery: "Image or project gallery. Images keep alt text and dimensions.",
};

const SECTION_ROLES = [
  [/hero|value proposition|above the fold/i, ["heroBackground", "interaction", "headline", "accentWord", "cta"]],
  [/logo|trusted|social proof|partners?|clients?/i, ["marquee"]],
  [/testimonial|reviews?|quotes?/i, ["marquee"]],
  [/\bstats?\b|statistics|metric|numbers?|kpi|results|impact/i, ["stats", "reveal"]],
  [/workflow|how it works|steps?|process|demo|showcase|before|walkthrough|product (or|proof)|proof/i, ["showcase"]],
  [/gallery|portfolio|projects?|case stud|selected work|menu|rooms|listings/i, ["gallery", "reveal"]],
  [/pricing|plans?/i, ["cardHover", "reveal"]],
  [/feature|benefit|capabilit|services?|why |values?|bento/i, ["cardHover", "reveal"]],
  [/final cta|call to action|\bcta\b|sign ?up|waitlist|get started|book|contact/i, ["ctaBackground", "cta"]],
  [/faq|questions/i, ["reveal"]],
  [/form|checkout|settings|table|filters?|navigation|header|footer|sidebar|nav\b|loading|empty|error|states?\b|chart/i, []],
];

const MOOD_PATTERNS = [
  ["technical", /\b(dev|developer|api|ai|ml|data|cloud|security|cyber|crypto|web3|saas|infra|devtools?|open source|code|platform|startup)\b/i],
  ["elegant", /\b(luxury|fashion|hotel|resort|beauty|spa|wellness|jewel|interior|architect|wedding|boutique|wine|fine dining|premium|editorial|minimal)\b/i],
  ["playful", /\b(kids?|game|gaming|fun|creative|agency|studio|music|festival|event|party|toy|bold|vibrant|colorful|colourful)\b/i],
  ["trust", /\b(law|legal|finance|bank|insurance|clinic|health|medical|dental|hospital|accounting|government|school|education|university|nonprofit|charity|real estate|corporate|consult)\b/i],
];

const INTENSITY_ROLES = {
  none: [],
  subtle: ["reveal", "stats", "cardHover"],
  balanced: ["heroBackground", "headline", "accentWord", "reveal", "stats", "cardHover", "cta", "marquee", "showcase", "gallery"],
  expressive: ["heroBackground", "interaction", "headline", "accentWord", "reveal", "stats", "cardHover", "cta", "marquee", "showcase", "gallery", "ctaBackground"],
};

function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Alternates Aceternity and React Bits so a shortlist shows both libraries.
function mixLibraries(items) {
  const [a, r] = [items.filter((item) => item.library === A), items.filter((item) => item.library === R)];
  return Array.from({ length: Math.max(a.length, r.length) }, (_, i) => [a[i], r[i]]).flat().filter(Boolean);
}

// Text that says what the site is: the user's context answers weigh as much as the request.
function contextText(request, preferences = {}) {
  const context = preferences.context ?? {};
  return [request, context.summary, context.offer, context.differentiator, context.references, preferences.audience, preferences.siteTypeDetails].filter(Boolean).join(" ");
}

export function detectMood(request, visualDirection = "") {
  const text = `${visualDirection} ${request}`;
  return MOOD_PATTERNS.find(([, pattern]) => pattern.test(visualDirection))?.[0]
    ?? MOOD_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0]
    ?? "modern";
}

const THEME_COLOR_HELPER = `"use client";
import { useEffect, useState } from "react";

// Neuctra token value for effects that need a real colour string (WebGL, canvas).
// Re-reads when ThemeProvider toggles .dark on <html>.
export function useThemeColor(token = "--primary") {
  const [color, setColor] = useState("");
  useEffect(() => {
    const read = () => setColor(getComputedStyle(document.documentElement).getPropertyValue(token).trim());
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [token]);
  return color;
}`;

/**
 * Plan of Aceternity UI / React Bits effects per layout section. Deterministic per
 * request (same brief, same picks), different across requests and moods.
 */
export function buildEffectsPlan({ request, layout, pageKind, preferences = {}, variation = 0, avoid = [] }) {
  const described = contextText(request, preferences);
  const mood = MOODS.includes(preferences.effectsMood) ? preferences.effectsMood : detectMood(described, preferences.visualDirection);
  const intensity = preferences.effects && preferences.effects !== "auto"
    ? preferences.effects
    : pageKind === "app" ? "subtle" : mood === "trust" ? "balanced" : "expressive";
  if (intensity === "none") return { intensity, mood, sections: [], note: "Effects disabled for this page." };

  const allowedRoles = new Set(INTENSITY_ROLES[intensity]);
  const allowHeavy = intensity === "expressive" && pageKind !== "app";
  // avoid takes effect names too, so a second page or a retry gets a different backdrop.
  const used = new Set(avoid);
  let heavyUsed = false;

  const pick = (role, section) => {
    const options = CATALOG.filter((item) => item.roles.includes(role)
      && (pageKind !== "app" || APP_SAFE.has(item.name))
      && (item.moods.includes("*") || item.moods.includes(mood))
      && (allowHeavy || !item.heavy)
      && !used.has(item.name));
    if (!options.length) return null;
    const start = (hash(`${described}|${role}|${section}`) + variation) % options.length;
    const ordered = [...options.slice(start), ...options.slice(0, start)];
    const choice = ordered.find((item) => !(item.heavy && heavyUsed));
    if (!choice) return null;
    const heavyTaken = heavyUsed;
    used.add(choice.name);
    if (choice.heavy) heavyUsed = true;
    return {
      role,
      use: ROLE_USE[role],
      pick: { library: choice.library, component: choice.name, install: choice.install, ...(choice.heavy ? { heavy: "WebGL/canvas: lazy-load, one per page, static token gradient on mobile and reduced motion" } : {}) },
      // The hero backdrop and interaction set the page's character, so offer a real shortlist from both libraries.
      alternatives: mixLibraries(ordered.filter((item) => item !== choice && !(item.heavy && heavyTaken))).slice(0, role === "heroBackground" || role === "interaction" ? 6 : 2).map((item) => `${item.library}/${item.name}`),
    };
  };

  const sections = [];
  let textEffects = 0;
  for (const outlineItem of layout.outline ?? []) {
    const roles = (SECTION_ROLES.find(([pattern]) => pattern.test(outlineItem))?.[1] ?? (pageKind === "app" ? [] : ["reveal"])).filter((role) => allowedRoles.has(role));
    const effects = [];
    for (const role of roles) {
      // One animated text effect per viewport: hero gets a headline OR an accent word on balanced pages.
      if ((role === "headline" || role === "accentWord") && (textEffects >= (intensity === "expressive" ? 2 : 1))) continue;
      const effect = pick(role, outlineItem);
      if (!effect) continue;
      if (role === "headline" || role === "accentWord") textEffects += 1;
      effects.push(effect);
    }
    sections.push({ section: outlineItem, effects: effects.length ? effects : "none: let Neuctra components and spacing carry this section" });
  }

  return {
    source: "Aceternity UI (@aceternity) and React Bits (@react-bits) via the shadcn MCP server; Aceternity files install into @/components/ui, React Bits files into @/components",
    requires: "neuctra-ui-setup with the effects layer (components.json registries). If the registries are missing, run neuctra-ui-setup first.",
    postInstall: EFFECTS_POST_INSTALL,
    intensity,
    mood,
    signatureMoment: pageKind === "app"
      ? "No signature effect on application screens: motion only confirms state (reveal, counts, hover)."
      : "Spend the boldest effect on the hero; every later section is quieter so the page has rhythm, not noise.",
    sections,
    install: [...new Set(sections.flatMap((s) => (Array.isArray(s.effects) ? s.effects.map((e) => e.pick.install) : [])))],
    rules: [
      "Neuctra UI renders every real control and surface (Button, Card, Input, Form fields, Dialog, Tabs, Accordion, Navbar, Toast, onboarding tours). Effects only wrap, decorate or sit behind them.",
      "Before installing, confirm the name with the shadcn MCP search (registry @aceternity or @react-bits); use an alternative if a pick is unavailable. In JavaScript projects use the -JS-TW React Bits variant.",
      "Colour every effect with Neuctra tokens: Tailwind classes such as bg-primary, text-foreground, border-border, or var(--primary). For WebGL/canvas colour props, use the useThemeColor helper below so effects follow light and dark mode. Replace demo hex colours and neutral-* classes.",
      "Budget: at most one WebGL/canvas effect animating at a time (pause it off-screen; the same backdrop may return behind the closing CTA), at most two full backgrounds, one decorated CTA per view, no effects on forms, navigation, tables, FAQs or legal text.",
      "Responsive: below md swap WebGL backgrounds for a static token gradient (bg-gradient-to-b from-primary/15 to-background), shorten text animations, and give hover effects a tap or focus equivalent. Nothing important may appear only on hover.",
      "Accessibility: honour prefers-reduced-motion (render the final state, no loops), keep decorative layers aria-hidden and pointer-events-none, keep text contrast against animated backgrounds at AA or better.",
      "Performance: effects are client components (\"use client\"); lazy-load below-the-fold and canvas effects (next/dynamic with ssr: false in Next.js, React.lazy elsewhere), pause loops offscreen, animate transform and opacity only.",
      "Human, not template: one idea per section, varied section shapes, real copy and numbers. Do not stack two effects on one element or repeat the same effect in two sections.",
    ],
    craftRules: CRAFT_RULES,
    helpers: "useThemeColor, useIsDark, useLiteEffects, WavesBackdrop (aurora + waves) and FadeRule ship as foundation files of neuctra-ui-design: call it with signatures such as aurora-waves-hero or waves-cta.",
    themeColorHelper: { file: "lib/use-theme-color.ts", code: THEME_COLOR_HELPER },
  };
}
