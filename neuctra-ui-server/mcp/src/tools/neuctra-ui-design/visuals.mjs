// Visuals for a planned page: image slots with file names (and generation prompts
// when the user wants them), or animated workflow diagrams instead of images.

const ASSET_DIR = "public/assets";

// Per landing slot: what an image there shows, and its size. Slots not listed get no image.
const IMAGE_SLOTS = {
  hero: [{ key: "hero", width: 1600, height: 1000, shows: "the main visual: the product, service or outcome at a glance" }],
  showcase: [{ key: "showcase", width: 1600, height: 1000, shows: "the product or service in use, its most convincing moment" }],
  overview: [
    { key: "icon-1", width: 512, height: 512, shows: "an icon for the first main offer or feature", icon: true },
    { key: "icon-2", width: 512, height: 512, shows: "an icon for the second main offer or feature", icon: true },
    { key: "icon-3", width: 512, height: 512, shows: "an icon for the third main offer or feature", icon: true },
  ],
  explain: [{ key: "explain", width: 1344, height: 756, shows: "the idea that makes it different, as one clear visual metaphor" }],
  process: [
    { key: "step-1", width: 1344, height: 756, shows: "step one of how it works", step: true },
    { key: "step-2", width: 1344, height: 756, shows: "step two of how it works, same camera angle as step one", step: true },
    { key: "step-3", width: 1344, height: 756, shows: "step three: the finished result, same camera angle", step: true },
  ],
  compare: [
    { key: "before", width: 1600, height: 900, shows: "the problem: the messy or slow way before", step: true },
    { key: "after", width: 1600, height: 900, shows: "the same scene solved: clean and organised, same camera angle", step: true },
  ],
  close: [{ key: "cta-accent", width: 1600, height: 900, shows: "a calm closing accent that invites the main action" }],
};

// Layout outlines (non-landing pages) mapped to the same slots.
const OUTLINE_SLOTS = [
  [/hero|value proposition|headline/i, "hero"],
  [/gallery|product media|screenshot|preview|demo/i, "showcase"],
  [/feature|service|benefit|offer/i, "overview"],
  [/how it works|steps|process/i, "process"],
  [/before|compare|comparison/i, "compare"],
  [/team|about|story/i, "explain"],
];

// Sections that animated diagrams can carry, and the signatures that build them.
const DIAGRAM_SIGNATURES = {
  hero: ["zoom-through-hero", "assembly-hero", "self-building-hero", "kinetic-headline"],
  explain: ["untangle", "before-after-wipe", "scroll-statement", "chapter-snap"],
  overview: ["hub-diagram", "audience-map", "bento-grid", "stack-loop"],
  process: ["scroll-flowchart", "sideways-pipeline", "pinned-steps", "stacking-cards"],
  showcase: ["agent-scroll-showcase", "token-tree", "morphing-tabs", "live-mini-demos", "spotlight-demo"],
  compare: ["before-after-wipe", "honest-compare"],
};
const DIAGRAM_SLOTS = new Set(["explain", "overview", "process", "compare"]);

const STYLE_BY_MOOD = {
  technical: "precise 3D isometric render, matte black and charcoal surfaces, crisp edges, solid accent parts, even light",
  elegant: "refined editorial 3D render, soft warm neutral materials, gentle studio light, generous negative space, subtle accent highlights",
  playful: "bold 3D clay-style render, rounded friendly shapes, confident colour blocking, energetic but clean composition",
  trust: "calm, clean 3D illustration, soft matte surfaces, restrained palette, even daylight, nothing flashy",
  modern: "crisp minimal 3D product render, matte surfaces, even light, balanced composition",
};
const CLASSIC_STYLE = "simple traditional illustration or clean photograph style, flat lighting, no glow, no glass, no 3D gloss";

const NEGATIVE = "gradients, glow, neon, glass, blur, readable text, letters, words, numbers, logos, brand names, watermarks, UI copy, colours outside the palette, cluttered background, cropped objects, distorted shapes, low detail, blurry";

const slugify = (text) => String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function themePrimary(theme) {
  return theme?.tokens?.find((token) => token.token === "primary")?.light ?? "#f25c0a";
}

/** The slots that should carry visuals on this page, in page order. */
function pageSlots(landingSections, layout) {
  if (landingSections?.length) return [...new Set(landingSections.map(({ slot }) => slot))];
  const slots = [];
  for (const line of layout?.outline ?? []) {
    const match = OUTLINE_SLOTS.find(([pattern]) => pattern.test(line));
    if (match && !slots.includes(match[1])) slots.push(match[1]);
  }
  return slots.length ? slots : ["hero"];
}

function imagePrompt(spec, { subject, style, accent, background }) {
  const what = spec.icon
    ? `A single 3D icon, centred, ${spec.shows}`
    : spec.shows[0].toUpperCase() + spec.shows.slice(1);
  return [
    `${what}, for ${subject}.`,
    `Style: ${style}.`,
    `Colour: ${accent} as the only accent colour, with neutral greys; it must sit well on both light and dark page backgrounds.`,
    spec.step ? "Keep the exact same camera angle, lighting and scale as the other images in this set." : "",
    `Composition: subject centred and fully inside the frame with about 6% empty padding on every side, nothing cut off.`,
    `${background}. ${spec.width}x${spec.height} px.`,
  ].filter(Boolean).join(" ");
}

/**
 * Builds the visuals block of a plan from the user's visuals answer.
 * diagrams: animated workflow diagrams instead of images.
 * placeholders / own: image slots with file names (prompts too when imagePrompts is true).
 * photos: image slots to fill with photos by URL.
 * mix: diagrams for explain/overview/process/compare, photos for the rest.
 */
export function buildVisualPlan({ preferences = {}, pageId, layout, landingSections, theme, catalogIds = [] }) {
  const mode = preferences.visuals;
  if (!mode) return null;
  const slots = pageSlots(landingSections, layout);
  const context = preferences.context ?? {};
  const subject = [context.summary, context.offer && `offering ${context.offer}`].filter(Boolean).join(", ") || "the product or business described in the request";
  const style = preferences.siteType === "classic"
    ? CLASSIC_STYLE
    : [STYLE_BY_MOOD[preferences.effectsMood] ?? STYLE_BY_MOOD.modern, preferences.visualDirection].filter(Boolean).join("; ");
  const accent = /^#[\da-f]{3,6}$/i.test(preferences.brandColor ?? "") ? preferences.brandColor : themePrimary(theme);
  const page = slugify(pageId ?? "page");
  const known = new Set(catalogIds);

  const diagramFor = (slot) => (mode === "diagrams" || (mode === "mix" && DIAGRAM_SLOTS.has(slot)));
  const diagrams = slots.filter(diagramFor).map((slot) => ({
    section: slot,
    build: "An animated workflow diagram made of real Neuctra UI components (Card, Badge, Avatar, Progress...) connected and revealed with Framer Motion; Aceternity UI or React Bits only for the background around it.",
    signatures: (DIAGRAM_SIGNATURES[slot] ?? []).filter((id) => !known.size || known.has(id)).slice(0, 3),
  }));

  // Photo URLs change and die, so the assistant looks each one up; only the slots come from here.
  const usesPhotos = mode === "photos" || mode === "mix";
  const photos = !usesPhotos ? [] : slots.filter((slot) => !diagramFor(slot)).flatMap((section) =>
    (IMAGE_SLOTS[section] ?? []).map(({ shows, icon, width, height }) => ({
      section,
      shows: icon ? shows.replace("an icon for", "a photo of") : shows,
      width: icon ? 960 : width,
      height: icon ? 720 : height,
    })));

  const images = [];
  for (const slot of usesPhotos ? [] : slots.filter((s) => !diagramFor(s))) {
    for (const spec of IMAGE_SLOTS[slot] ?? []) {
      const fileName = `${page}-${spec.key}.png`;
      images.push({
        section: slot,
        file: `${ASSET_DIR}/${fileName}`,
        src: `/assets/${fileName}`,
        width: spec.width,
        height: spec.height,
        alt: `Describe what the final image shows (${spec.shows}); leave alt="" only if it is purely decorative.`,
        ...(preferences.imagePrompts && {
          prompt: imagePrompt(spec, { subject, style, accent, background: "Fully transparent background (PNG with alpha)" }),
          negativePrompt: NEGATIVE,
        }),
      });
    }
  }
  if (mode !== "diagrams" && !usesPhotos) {
    const fileName = `${page}-og.png`;
    images.push({
      section: "social share (Open Graph)",
      file: `${ASSET_DIR}/${fileName}`,
      src: `/assets/${fileName}`,
      width: 1200,
      height: 630,
      alt: "Used by link previews, not shown on the page. Reference it in the page metadata (openGraph.images).",
      ...(preferences.imagePrompts && {
        prompt: imagePrompt({ shows: "a social share card visual: the main visual, simplified, with clear space on the left for the page title the site adds", width: 1200, height: 630 }, { subject, style, accent, background: "Solid background in the page's dark or light neutral, no transparency" }),
        negativePrompt: NEGATIVE,
      }),
    });
  }

  return {
    mode,
    ...(diagrams.length && { diagrams, diagramRules: [
      "Diagrams carry real meaning: the steps, parts or flow of this product, in the user's words. No decorative noise.",
      "Build nodes from Neuctra UI components and theme tokens; draw links and motion with Framer Motion (scroll-drawn paths, staggered reveals).",
      "Get section code with neuctra-ui-design { signatures: [...] } and adapt it to this content.",
      "Respect reduced motion (show the finished diagram), keep it readable on phones (stack vertically under 768px), and pause animation off-screen.",
    ] }),
    ...(usesPhotos && {
      photos,
      photoRule: `Find one matching photo for each slot, and for any other section that is clearer with one. Subject: ${subject}. Follow websiteRules 80. Use the hero photo at 1200x630 for the social share image. Tell the user which photos are stock, so they can replace them with their own.`,
    }),
    ...(images.length && {
      images,
      placeholderRule: `Render every image slot now at its src with explicit width and height, lazy-loaded (eager only for the hero), on a themed placeholder (bg-muted, motion-safe pulse) that shows the expected file name until the file exists. The foundation file LazyImage.jsx (returned with any neuctra-ui-design signatures call) does this: <LazyImage src="/assets/<file>" width={...} height={...} alt="..." fallbackLabel="Add public/assets/<file>" />. Never use stock photos or random placeholder services.`,
      tellUser: [
        preferences.imagePrompts
          ? "Here are the image prompts for this page. Generate each one with your image tool, keep the PNG as it is (no WebP conversion or compression needed), and save it with the exact file name below."
          : "Add your images with the exact file names below.",
        `Put every file in ${ASSET_DIR}/ in the project. The page already points at these paths, so each image appears on the next reload without code changes.`,
        "Keep transparent backgrounds where the prompt asks for them so the images work in light and dark mode.",
      ],
    }),
  };
}
