// Shared by page.js (visible FAQ) and layout.js (FAQPage schema) so they never drift.
export const effectsFaq = [
  {
    question: "Can I use Aceternity UI and React Bits with Neuctra UI?",
    answer:
      "Yes. Neuctra UI renders every control and surface (forms, buttons, cards, dialogs, navigation, toasts, tours), and Aceternity UI and React Bits add the effects around them: animated backgrounds, text effects, hover effects and scroll motion. The neuctra-ui-setup MCP tool connects both registries without touching the Neuctra theme.",
  },
  {
    question: "Why should I not run npx shadcn init in a Neuctra UI project?",
    answer:
      "shadcn init rewrites your global CSS with its own color tokens. They use the same names as Neuctra UI's tokens (--background, --primary, --card and more), so the Neuctra theme would be replaced. The Neuctra setup writes components.json by hand instead and sends component CSS to a separate effects.css.",
  },
  {
    question: "Where do installed effect components go?",
    answer:
      "Aceternity UI components install into components/ui (for example src/components/ui/background-beams.tsx) and React Bits components into components (for example src/components/SplitText.tsx). Both are plain source files you own and can edit.",
  },
  {
    question: "Do I need an Aceternity Pro key?",
    answer:
      "No. Without a key the free Aceternity registry is used. With an All-Access key, put ACETERNITY_PRO_TOKEN in .env.local and run setup again: components.json then sends the key from your environment, so blocks, pages and Pro components install too.",
  },
  {
    question: "How do effects follow light and dark mode?",
    answer:
      "Colour them with Neuctra tokens: Tailwind classes such as bg-primary and text-foreground, or var(--primary) in styles. For WebGL and canvas effects that need a real colour string, read the token with a small useThemeColor hook that re-reads it when ThemeProvider toggles the dark class.",
  },
];
