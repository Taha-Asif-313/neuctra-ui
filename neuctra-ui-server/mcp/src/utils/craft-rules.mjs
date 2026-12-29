// Craft rules learned building the Neuctra UI home page with the effects layer.
// Used by neuctra-ui-design (page plan and landing plan).

export const EFFECTS_POST_INSTALL = "Signatures with installEffects need those registry items: npx shadcn@latest add <items> (use -JS-TW instead of -TS-TW in JavaScript projects). Never run shadcn init. Then call neuctra-ui-setup with action fix-effects and the installed file names: it returns the edits for them (theme colours instead of demo colours, missing imports and keyframes).";

export const CRAFT_RULES = [
  "Hero: six words or fewer in the headline, at most text-6xl, one sentence of subtext.",
  "Gradient or clipped text (ShinyText, bg-clip-text) gets pb-[0.2em] -mb-[0.2em] so descenders such as g and y are not cut.",
  "Button and link labels never wrap: whitespace-nowrap. A command pill next to a button is w-auto, never truncated.",
  "Headings use text-balance and paragraphs text-pretty, so no single word sits on its own line.",
  "No hard full-width borders between sections: use FadeRule, a hairline that fades at both ends.",
  "Glows and blurred shapes stay inside their overflow-hidden section with padding of at least the blur radius, or they get sliced into a straight edge.",
  "Aurora stripes are painted in the colour of the surface they sit on, so put it on bg-background, never on a card colour.",
  "Canvas and WebGL effects need real colours: read tokens with useThemeColor, and detect dark mode with useIsDark.",
  "At most one canvas or WebGL effect animates at a time: pause each one while it is off-screen and render at dpr 1.",
  "useLiteEffects swaps every heavy effect for a still version on low-end devices, with Save-Data, and when motion is paused or reduced.",
  "Scroll-tilt and 3D panels are wide-screen only; phones get the flat version with all of its content.",
  "Ship light and dark themes. In light mode darken --primary until text-primary reaches 4.5:1 on white, and put a theme toggle in the navbar.",
  "Values that change between renders (Math.random, Date) render only after mount, or hydration fails."
];

// Learned taking the Neuctra UI home page from PageSpeed mobile 35 to 81 and desktop 99, with
// accessibility, best practices and SEO at 100. Sent with every plan: effects never trade these away.
export const PAGESPEED_RULES = {
  target: "PageSpeed / Lighthouse: Performance 90+ on mobile and 95+ on desktop, Accessibility, Best Practices and SEO at 100. A design choice that costs these scores is dropped or rebuilt, never kept.",
  rules: [
    "No animation runs through React state. Never call setState from setInterval, setTimeout or requestAnimationFrame to move something: use motion values (useMotionValue, useTransform, animate), CSS animations, or direct style writes. One per-frame setState can block the main thread for over a minute on a phone.",
    "Every loop (autoplay, marquee, counter, canvas, infinite Framer Motion) runs only while on screen (useInView or IntersectionObserver) and while the tab is visible, and stops once it has settled.",
    "WebGL and canvas effects never start with the page: render the still version first and start the effect on the visitor's first pointer move, touch, scroll or key press (a useEngaged hook next to useLiteEffects). Never run more than one at a time. A WebGL loop in the hero keeps a phone busy and the page never becomes interactive.",
    "Images are WebP or AVIF, resized to their largest display size (icons at twice their rendered size). Never ship multi-megabyte PNG or JPG files. Every <img> has width and height or an aspect ratio, so nothing shifts as it loads (CLS 0).",
    "The LCP image (usually the hero) loads eagerly with fetchPriority=\"high\", has srcSet and sizes so phones get a small file, and is visible from first paint. Never fade it in from opacity 0 after JavaScript or onLoad runs.",
    "Below-the-fold images use loading=\"lazy\" and decoding=\"async\".",
    "Links visible at load that point to heavy routes (docs, dashboards, editors) get prefetch={false}, so those routes' bundles do not download and run during page load.",
    "Fonts use next/font (or self-hosted woff2 with font-display: swap) and load only the weights the site uses, at most five. Italic loads only if the design really uses it.",
    "Analytics, chat widgets and pixels load after the page: next/script strategy=\"lazyOnload\", never afterInteractive or beforeInteractive.",
    "Keep heavy libraries out of the first load: syntax highlighters, charts, maps, 3D and editors load with dynamic import() only where they are used. GSAP and Framer Motion only where a section needs them.",
    "With Tailwind in Next.js, set experimental.inlineCss: true so the stylesheet stops blocking first paint.",
    "Contrast is AA in both themes: text-primary is at least 4.5:1 on the background and on primary tints (bg-primary/10). Dimmed or inactive text stays at 4.5:1: dim with a token colour (text-secondary), not opacity below about 75%.",
    "Accessibility 100: one h1, headings in order, alt text on content images (alt=\"\" on decorative ones), a name on every icon-only button and link, a keyboard path for every pointer interaction (sliders, drag, hover reveals), and visible focus.",
    "Best practices 100: no console errors or hydration warnings, no deprecated APIs, HTTPS assets only. SEO 100: a unique title and meta description, crawlable <a href> links, and descriptive link text.",
    "Before handing over, build for production and run Lighthouse on mobile and desktop (npx lighthouse <url> --form-factor=mobile, then --preset=desktop). Fix whatever is below target, then run validate-ui-code.",
  ],
};

// Agents must invent each page's patterns from the site's context; catalog items are references.
export const DESIGN_THINKING = {
  required: "Before writing any section code, write this design note for the user (a few lines per section) and build from it. Do not skip it, even when a signature or effect pick looks ready to use.",
  principle: "Signatures, layouts and effect picks are a vocabulary, not the answer. Design this site's own patterns from its context: what it is, who it is for, what only it can say. If the page could belong to any other product by changing the name, it is not designed yet.",
  steps: [
    "Context: in one line each, name the product's core idea, its audience, and the one fact or tension only it has (e.g. 'the AI works at the desk; the vault is a safe it can never open').",
    "Metaphor: turn that fact into one visual idea the whole page can carry. The hero shows it working, not a generic headline over a backdrop.",
    "Per section, decide your own pattern: the structure (layout, split, sequence), the interaction (what the visitor does and what the page answers), and the UI elements (which Neuctra components, with what real sample content). Each section gets a different behavior.",
    "Only then map tools to the idea: pick the signature, effect, background and interaction that serve it, or none. Change or drop any pick that does not express the idea, and say why.",
    "Check against the anti-template test: no two sections share a shape, no section is the default (centred hero + floating image, three icon cards, logo wall), and nothing is invented (numbers, quotes, logos).",
  ],
  note: "Write it as: Context, Metaphor, then one line per section 'section: pattern / interaction / elements / tools (or own build)'.",
};
