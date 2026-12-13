// Craft rules learned building the Neuctra UI home page with the effects layer.
// Used by neuctra-ui-design (page plan and landing plan).

export const EFFECTS_POST_INSTALL = "Signatures with installEffects need those registry items: npx shadcn@latest add <items> (use -JS-TW instead of -TS-TW in JavaScript projects). Never run shadcn init. Then call neuctra-ui-setup again: it keeps the theme and patches the installed effect files (theme colours instead of demo colours, missing imports and keyframes).";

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
