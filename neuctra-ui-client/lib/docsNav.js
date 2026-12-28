// Single source of truth for site structure: every real route + the docs
// sidebar's section grouping. Consumed by components/docs/DocsChrome.js (nav UI),
// next-sitemap (route discovery/priority) and scripts/generate-llms-txt.js.
// CommonJS on purpose — next-sitemap.config.js and the prebuild script load
// this via plain `require()` outside of Next's bundler.

const siteRoutes = [
  { path: "/", label: "Home" },
  { path: "/about", label: "About" },
  { path: "/contact", label: "Contact" },
  { path: "/blocks", label: "Blocks: page sections with live previews and code" },
  { path: "/templates", label: "Templates: complete React websites, dashboards and mobile apps" },
  { path: "/layouts", label: "Layouts: dashboards, apps, website pages and section grids" },
  { path: "/blog", label: "Blog" },
  { path: "/blog/react-saas-dashboard-components-cards-stats-tables", label: "Build a React SaaS dashboard with reusable UI components" },
  { path: "/blog/react-tailwind-dark-mode-semantic-theme-tokens", label: "Set up dark mode in React with Tailwind CSS theme tokens" },
  { path: "/blog/tailwind-v4-react-component-library-styles", label: "Fix missing Tailwind CSS styles in a React component library" },
  { path: "/blog/react-form-components-saas-signup-verification", label: "Compose React form components for SaaS signup and verification" },
  { path: "/blog/connect-neuctra-ui-to-your-ai-assistant", label: "Connect Neuctra UI to your AI coding assistant" },
  { path: "/blog/start-a-react-project-with-the-neuctra-ui-cli", label: "Start a React project with the Neuctra UI CLI" },
  { path: "/blog/get-reliable-results-from-component-documentation", label: "Get reliable results from component documentation" },
  { path: "/terms", label: "Terms of Service" },
  { path: "/privacypolicy", label: "Privacy Policy" },
  { path: "/disclaimer", label: "Disclaimer" },
];

// Mirrors the original Sidebar.jsx `navSections` array exactly (including
// the "About" link, which points at the top-level /about site page).
const sidebarSections = [
  {
    title: "Getting Started",
    links: [
      { label: "Overview", href: "/docs" },
      { label: "Full Setup Guide", href: "/docs/full-setup" },
      { label: "Theme Toggle", href: "/docs/theme-toggle" },
    ],
  },
  {
    title: "AI & Integrations",
    links: [
      { label: "AI Assistant Overview", href: "/docs/ai-assistant" },
      { label: "Neuctra UI MCP", href: "/docs/mcp" },
      { label: "Effects Layer", href: "/docs/effects" },
      { label: "Remote MCP (HTTP)", href: "/docs/mcp-http" },
      { label: "Neuctra UI CLI", href: "/docs/cli" },
    ],
  },
  {
    title: "Layout & Structure",
    links: [
      { label: "Container", href: "/docs/container" },
      { label: "Card", href: "/docs/card" },
      { label: "Divider", href: "/docs/divider" },
    ],
  },
  {
    title: "Typography & Media",
    links: [
      { label: "Text", href: "/docs/text" },
      { label: "Image", href: "/docs/image" },
      { label: "Avatar", href: "/docs/avatar" },
      { label: "Avatar Group", href: "/docs/avatar-group" },
      { label: "Badge", href: "/docs/badge" },
      { label: "Kbd", href: "/docs/kbd" },
    ],
  },
  {
    title: "Data Display",
    links: [
      { label: "List", href: "/docs/list" },
      { label: "Table", href: "/docs/table" },
      { label: "Accordion", href: "/docs/accordion" },
      { label: "Stat", href: "/docs/stat" },
      { label: "Timeline", href: "/docs/timeline" },
      { label: "Empty State", href: "/docs/empty-state" },
      { label: "Carousel", href: "/docs/carousel" },
    ],
  },
  {
    title: "Feedback & Loading",
    links: [
      { label: "Alert", href: "/docs/alert" },
      { label: "Callout", href: "/docs/callout" },
      { label: "Progress", href: "/docs/progress" },
      { label: "Skeleton", href: "/docs/skeleton" },
      { label: "Spinner", href: "/docs/spinner" },
    ],
  },
  {
    title: "Overlay",
    links: [
      { label: "Modal", href: "/docs/modal" },
      { label: "Dropdown", href: "/docs/dropdown" },
      { label: "Tooltip", href: "/docs/tooltip" },
      { label: "Popover", href: "/docs/popover" },
    ],
  },
  {
    title: "Navigation",
    links: [
      { label: "Tabs", href: "/docs/tabs" },
      { label: "Breadcrumb", href: "/docs/breadcrumb" },
      { label: "Pagination", href: "/docs/pagination" },
    ],
  },
  {
    title: "Form Components",
    links: [
      { label: "Input", href: "/docs/input" },
      { label: "Textarea", href: "/docs/textarea" },
      { label: "Select", href: "/docs/select" },
      { label: "Checkbox", href: "/docs/checkbox" },
      { label: "Radio", href: "/docs/radio" },
      { label: "Button", href: "/docs/button" },
      { label: "Slider", href: "/docs/slider" },
      { label: "Number Input", href: "/docs/number-input" },
      { label: "Rating", href: "/docs/rating" },
      { label: "Tag Input", href: "/docs/tag-input" },
      { label: "Pin Input", href: "/docs/pin-input" },
      { label: "File Upload", href: "/docs/file-upload" },
      { label: "Date Picker", href: "/docs/date-picker" },
      { label: "Time Picker", href: "/docs/time-picker" },
      { label: "Toggle Group", href: "/docs/toggle" },
    ],
  },
  {
    title: "Modern Foundations",
    links: [
      { label: "Theme Provider", href: "/docs/theme-provider" },
      { label: "Command Palette", href: "/docs/command-palette" },
      { label: "App Shell", href: "/docs/app-shell" },
      { label: "Sidebar", href: "/docs/sidebar" },
      { label: "Alert Dialog", href: "/docs/alert-dialog" },
      { label: "Error Boundary", href: "/docs/error-boundary" },
      { label: "Onboarding Tour", href: "/docs/onboarding-tour" },
      { label: "Skip Link", href: "/docs/skip-link" },
    ],
  },
  {
    title: "Advanced Data & Forms",
    links: [
      { label: "Filter Bar", href: "/docs/filter-bar" },
      { label: "Wizard", href: "/docs/wizard" },
      { label: "Notification Center", href: "/docs/notification-center" },
      { label: "Sparkline", href: "/docs/sparkline" },
      { label: "Code Block", href: "/docs/code-block" },
    ],
  },
  {
    title: "AI, Mobile & Content",
    links: [
      { label: "Chat Message", href: "/docs/chat-message" },
      { label: "Virtual List", href: "/docs/virtual-list" },
      { label: "Table Of Contents", href: "/docs/table-of-contents" },
      { label: "Scroll Area", href: "/docs/scroll-area" },
      { label: "Color Picker", href: "/docs/color-picker" },
      { label: "Bottom Navigation", href: "/docs/bottom-navigation" },
      { label: "Swipe Actions", href: "/docs/swipe-actions" },
    ],
  },
  {
    title: "Advanced Layout & Commerce",
    links: [
      { label: "Lightbox", href: "/docs/lightbox" },
      { label: "Attachment Card", href: "/docs/attachment-card" },
      { label: "Form Section", href: "/docs/form-section" },
      { label: "Setting Row", href: "/docs/setting-row" },
      { label: "Price", href: "/docs/price" },
      { label: "Activity Heatmap", href: "/docs/activity-heatmap" },
      { label: "Live Announcer", href: "/docs/live-announcer" },
      { label: "Visually Hidden", href: "/docs/visually-hidden" },
      { label: "Floating Toolbar", href: "/docs/floating-toolbar" },
      { label: "Menubar", href: "/docs/menubar" },
      { label: "Resizable Panel", href: "/docs/resizable-panel" },
    ],
  },
  {
    title: "Resources",
    links: [{ label: "About", href: "/about" }],
  },
];

// Components merged into a main component's mode in @neuctra/ui 1.1.5 (removed
// in 2.0). Their pages stay live for old links but are hidden from the sidebar.
const deprecatedDocs = [
  "action-sheet", "announcement-bar", "bulk-action-bar", "chip", "combobox",
  "context-menu", "copy-button", "data-table", "date-range-picker",
  "date-time-picker", "drawer", "hover-card", "icon-button", "loading-overlay",
  "range-slider", "stepper", "switch", "time-range-picker", "tree-view",
].map((slug) => `/docs/${slug}`);

// Flat list of every real /docs/* route (derived from sidebarSections, plus
// the orphan layout-playground page and the deprecated pages above).
const docsRoutes = sidebarSections
  .flatMap((section) => section.links)
  .map((link) => link.href)
  .filter((href) => href.startsWith("/docs"))
  .concat(["/docs/layout-playground"], deprecatedDocs);

module.exports = { siteRoutes, sidebarSections, docsRoutes, deprecatedDocs };
