import { detectMood } from "./effects-plan.mjs";

// Before any page is planned, the calling agent must ask the user how the site should
// look and behave. The brief is only returned once these answers come back as preferences.

const STYLES = {
  technical: ["Sleek & technical", "Dark-leaning, precise, code and data feel (dev tools, AI, SaaS)."],
  elegant: ["Elegant & premium", "Refined type, generous space, soft light (luxury, hospitality, beauty)."],
  playful: ["Bold & playful", "Vibrant colour, big type, energetic motion (creative, events, consumer apps)."],
  trust: ["Calm & trustworthy", "Clear, restrained, credible (law, health, finance, education)."],
  modern: ["Clean & modern", "Crisp, balanced, product-first (most startups and services)."],
};

const EFFECTS = [
  ["expressive", "Rich & animated", "Animated hero background, text effects, hover cards, scroll reveals."],
  ["balanced", "Polished, some motion", "Subtle background, one text effect, hover and reveals; no heavy WebGL."],
  ["subtle", "Minimal motion", "Only fades, count-ups and hover feedback."],
  ["none", "No effects", "Static page built from Neuctra UI only."],
];

const ACTIONS = {
  commerce: ["Shop now", "Add to cart", "Browse the collection", "Get a quote"],
  events: ["Register now", "Buy tickets", "Join the waitlist", "Add to calendar"],
  portfolio: ["Get in touch", "Book a call", "View my work", "Download CV"],
  community: ["Join the community", "Create an account", "Start a discussion", "Browse members"],
  default: ["Start free trial", "Book a demo", "Join the waitlist", "Contact us"],
};

// Step 1 of every design: what kind of website this is. It picks the layout and
// sets how modern the result should look, so it is asked before anything else.
export const SITE_TYPES = {
  "product-landing": {
    label: "Product landing page",
    description: "One product or app, one promise, one main action.",
    layout: "landing-page",
    match: /\b(product|app|saas|tool|startup|launch)\b/i,
    guidance: [
      "One product and one promise: the hero names the product, the outcome and the main action.",
      "Show the product early (screenshot, demo or visual), then features written as benefits, proof, pricing or plans, FAQ and a closing call to action.",
    ],
  },
  services: {
    label: "Services website",
    description: "Agency, consultant, freelancer or local service business.",
    layout: "agency-services",
    match: /\b(services?|agency|consult\w*|freelanc\w*|studio|plumb\w*|clean\w*|repair|salon|clinic|law(yer)?|firm)\b/i,
    guidance: [
      "Lead with the services and the result clients get, then the process, case studies or past work, credentials and the team.",
      "Make contact easy: a quote or booking form, phone and location where relevant, repeated after key sections.",
    ],
  },
  "business-landing": {
    label: "Business landing page",
    description: "Company homepage: who you are, what you do, why trust you.",
    layout: "marketing-homepage",
    match: /\b(business|company|corporate|enterprise|brand)\b/i,
    guidance: [
      "Explain who the company is, what it offers and who it serves in the first screen.",
      "Credibility over flash: clients or numbers that are real, offerings, about, locations or contact. Do not invent logos, testimonials or figures.",
    ],
  },
  "content-site": {
    label: "WordPress-style content site",
    description: "Blog or CMS-style site: posts, categories, menus, sidebar widgets.",
    layout: "blog-index",
    effects: "subtle",
    match: /\b(wordpress|wp|cms|blog|magazine|news|posts?)\b/i,
    guidance: [
      "Classic CMS structure: header with site title and menu, a main column of posts (title, date, excerpt, read more), a sidebar (search, categories, recent posts, tags) and a widget footer.",
      "Content first: readable line length, archive and category pages, pagination, breadcrumbs. Motion stays minimal.",
    ],
  },
  classic: {
    label: "Classic, traditional design",
    description: "Old-fashioned look on purpose, not modern: menu bar, boxes, no effects.",
    layout: null,
    effects: "none",
    match: /\b(classic|traditional|old[- ]?(school|fashioned|style)|retro|vintage|simple old|not modern|90s|2000s)\b/i,
    guidance: [
      "Deliberately traditional look: fixed-width centred page (about 960-1140px), logo header above a full-width horizontal menu bar, optional sidebar, footer with links.",
      "Plain surfaces: visible borders, simple boxes and tables, solid theme colours, standard underlined links, serif or system headings. No gradients, glass, blur, glows, animated backgrounds, scroll effects or oversized hero type.",
      "Still use Neuctra UI components and theme tokens, keep it accessible, and let it stack on phones.",
    ],
  },
  ecommerce: {
    label: "E-commerce store",
    description: "A shop with many products: categories, search, cart.",
    layout: "storefront-home",
    match: /\b(e-?commerce|shop|store|catalog(ue)?|products)\b/i,
    guidance: [
      "Store home: category navigation, search and cart in the header, featured collections, a product grid with price and quick add, promotions and shipping/returns trust notes.",
    ],
  },
  "ecommerce-product": {
    label: "E-commerce product landing page",
    description: "Sell one physical product: gallery, price, add to cart, reviews.",
    layout: "product-detail",
    match: /\b(sell|buy|single product|product page|product landing)\b/i,
    guidance: [
      "Single-product sales page: gallery, name, price, options and add to cart above the fold; then benefits, details and specs, real reviews, shipping and returns, FAQ.",
      "On phones keep a sticky add-to-cart bar. Price, stock and options must come from real data.",
    ],
  },
  "web-app": {
    label: "Web app or dashboard",
    description: "Signed-in product screens: dashboards, tables, settings, inboxes.",
    layout: null,
    match: /\b(dashboard|admin|crm|kanban|inbox|settings|workspace|portal|back ?office|web app)\b/i,
    guidance: ["Application screen: task first, dense but calm, consistent app shell; no marketing sections or heavy effects."],
  },
  custom: {
    label: "Something else (describe it)",
    description: "Any other kind of site: the user describes it in their own words.",
    layout: null,
    guidance: ["Follow the user's own description in siteTypeDetails for the page structure."],
  },
};

/** The layout implied by the user's site type, unless a page type was chosen explicitly. */
export function pageTypeForSite(pageType = "auto", preferences = {}) {
  return pageType === "auto" ? SITE_TYPES[preferences.siteType]?.layout ?? pageType : pageType;
}

/** Site-type defaults the brief and effects plan should follow (only fills what the user left open). */
export function withSiteTypeDefaults(preferences = {}) {
  const site = SITE_TYPES[preferences.siteType];
  if (!site?.effects || (preferences.effects && preferences.effects !== "auto")) return preferences;
  return { ...preferences, effects: site.effects };
}

/** The brief's site-type block: what kind of site this is and how to shape it. */
export function siteTypeBrief(preferences = {}) {
  const site = SITE_TYPES[preferences.siteType];
  if (!site) return null;
  return {
    id: preferences.siteType,
    label: site.label,
    ...(preferences.siteTypeDetails && { userDescription: preferences.siteTypeDetails }),
    guidance: site.guidance,
  };
}

const SUGGEST_ORDER = ["web-app", "classic", "content-site", "ecommerce-product", "ecommerce", "services", "business-landing", "product-landing"];

const SITE_TYPE_PREFERENCE = "siteType (option value); for custom also siteTypeDetails with the user's description";

export function siteTypeQuestion(request = "") {
  // Most specific first: "product page for my shoe shop" is an e-commerce product page, not a SaaS landing page.
  const suggested = SUGGEST_ORDER.find((id) => SITE_TYPES[id].match.test(request));
  return {
    id: "siteType",
    header: "Website type",
    question: "What kind of website are we designing?",
    setsPreference: SITE_TYPE_PREFERENCE,
    options: Object.entries(SITE_TYPES).map(([value, { label, description }]) => ({
      label: `${label}${value === suggested ? " (suggested)" : ""}`,
      value,
      description,
    })),
  };
}

/** Step 1 response: only the website-type question. */
export function siteTypeDiscovery(request) {
  return {
    status: "needs-user-input",
    step: "1 of 2: website type",
    instruction: "STOP. Do not plan, design or write any code yet. First ask the user only this question and show every option as a numbered list in your message (it has more options than most question tools allow; do not drop any). Wait for the answer. Then call this tool again with the same request and the chosen value in preferences.siteType (top-level siteType for neuctra-ui-landing-design); for \"custom\", also siteTypeDetails with their description. Pass the same siteType to every later design call. The next call asks the remaining design questions. Only if the user explicitly says to skip questions or to just build it, call again with skipQuestions: true and state the assumptions you made.",
    questions: [siteTypeQuestion(request)],
  };
}

export function buildDiscovery({ request, layout, pageKind, preferences = {}, skipQuestions = false }) {
  if (skipQuestions) return null;
  if (!preferences.siteType || !SITE_TYPES[preferences.siteType]) return siteTypeDiscovery(request);
  const site = SITE_TYPES[preferences.siteType];
  const detected = detectMood(request, preferences.visualDirection);
  const questions = [];

  if (!preferences.visualDirection && !preferences.effectsMood) {
    const order = [detected, ...Object.keys(STYLES).filter((id) => id !== detected)].slice(0, 4);
    questions.push({
      id: "style",
      header: "Style",
      question: "Which look should the site have? Name any websites you like as well.",
      setsPreference: "effectsMood (option value) and visualDirection (the user's own words and reference sites)",
      options: order.map((id, i) => ({ label: `${STYLES[id][0]}${i === 0 ? " (suggested)" : ""}`, value: id, description: STYLES[id][1] })),
    });
  }

  if (pageKind === "app") {
    if (!preferences.density) {
      questions.push({
        id: "density",
        header: "Density",
        question: "How dense should the screens be?",
        setsPreference: "density",
        options: [
          { label: "Balanced (suggested)", value: "balanced", description: "Comfortable spacing, works for most teams." },
          { label: "Compact", value: "compact", description: "More data per screen for power users." },
          { label: "Spacious", value: "spacious", description: "Calm and roomy, fewer items per view." },
        ],
      });
    }
  } else {
    if ((!preferences.effects || preferences.effects === "auto") && site.effects !== "none") {
      const suggested = detected === "trust" ? "balanced" : "expressive";
      questions.push({
        id: "effects",
        header: "Animation",
        question: "How much animation and effects should the site have?",
        setsPreference: "effects",
        options: EFFECTS.map(([value, label, description]) => ({ label: `${label}${value === suggested ? " (suggested)" : ""}`, value, description })),
      });
    }
    if (!preferences.primaryAction && !["blog-page", "documentation", "help-article", "news-article"].includes(layout.id)) {
      questions.push({
        id: "primaryAction",
        header: "Main action",
        question: "What is the one thing a visitor should do on this page?",
        setsPreference: "primaryAction",
        options: (ACTIONS[layout.category] ?? ACTIONS.default).map((label) => ({ label, value: label })),
      });
    }
    if (!preferences.audience) {
      questions.push({
        id: "audience",
        header: "Audience",
        question: "Who is the site for?",
        setsPreference: "audience (use the user's own words when they type one)",
        options: [
          { label: "Businesses (B2B)", value: "businesses" },
          { label: "Consumers (B2C)", value: "consumers" },
          { label: "Developers", value: "developers" },
          { label: "Local customers", value: "local customers" },
        ],
      });
    }
    if (!preferences.brandColor) {
      questions.push({
        id: "brandColor",
        header: "Brand color",
        question: "Which brand color should the theme use?",
        setsPreference: "brandColor (\"keep\", \"suggest\" or a hex). For a hex, also run neuctra-ui-setup with primaryColor so the Neuctra theme uses it.",
        options: [
          { label: "Keep the current theme", value: "keep" },
          { label: "I have a brand color (hex)", value: "hex" },
          { label: "Suggest one for me", value: "suggest" },
        ],
      });
    }
  }

  if (!questions.length) return null;
  return {
    status: "needs-user-input",
    step: "2 of 2: design details",
    siteType: { value: preferences.siteType, label: site.label },
    instruction: "STOP. Do not plan, design or write any code yet. Ask the user these questions in one message (use your question tool, such as AskUserQuestion, with these options when you have one; every question also accepts the user's own answer). Then call this tool again with the same request and the answers in preferences, keeping preferences.siteType. Only if the user explicitly says to skip questions or to just build it, call again with skipQuestions: true and state the assumptions you made.",
    layoutPreview: { id: layout.id, name: layout.name, outline: layout.outline },
    questions,
  };
}
