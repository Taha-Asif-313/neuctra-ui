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

export function buildDiscovery({ request, layout, pageKind, preferences = {}, skipQuestions = false }) {
  if (skipQuestions) return null;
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
    if (!preferences.effects || preferences.effects === "auto") {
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
    instruction: "STOP. Do not plan, design or write any code yet. Ask the user these questions in one message (use your question tool, such as AskUserQuestion, with these options when you have one; every question also accepts the user's own answer). Then call this tool again with the same request and the answers in preferences. Only if the user explicitly says to skip questions or to just build it, call again with skipQuestions: true and state the assumptions you made.",
    layoutPreview: { id: layout.id, name: layout.name, outline: layout.outline },
    questions,
  };
}
