// What the Studio builder offers: the gallery's blocks and layouts, the small elements in
// components/studio/builder/elements.js, and ready-made starting points.
import gallery from "@/lib/gallery/items";

/** [function name in elements.js, title, lucide icon, group] */
export const ELEMENTS = [
  ["Heading", "Heading", "Heading", "Basics"],
  ["Paragraph", "Text", "Pilcrow", "Basics"],
  ["Buttons", "Buttons", "MousePointerClick", "Basics"],
  ["Photo", "Photo", "Image", "Basics"],
  ["PhotoText", "Photo and text", "Columns2", "Basics"],
  ["Slides", "Photo slides", "GalleryHorizontal", "Basics"],
  ["Line", "Line", "Minus", "Basics"],
  ["Space", "Space", "MoveVertical", "Basics"],
  ["Columns", "Three points", "Columns3", "Content"],
  ["Checklist", "Checklist", "ListChecks", "Content"],
  ["Questions", "Accordion", "ListCollapse", "Content"],
  ["TabsPanel", "Tabs", "PanelTop", "Content"],
  ["Steps", "Steps", "Footprints", "Content"],
  ["TimelineList", "Timeline", "GitCommitVertical", "Content"],
  ["Notice", "Notice", "Info", "Content"],
  ["Review", "Review", "Star", "Content"],
  ["Stats", "Numbers", "Hash", "Data"],
  ["PriceTable", "Table", "Table", "Data"],
  ["Offer", "Price card", "Tag", "Data"],
  ["ProgressBars", "Progress", "ChartNoAxesGantt", "Data"],
  ["EnquiryForm", "Contact form", "Mail", "Forms"],
  ["BookingForm", "Booking form", "CalendarDays", "Forms"],
  ["SettingsList", "Switches", "ToggleRight", "Forms"],
];

// Tab bar label and icon for the items that make sense as a whole app screen.
export const SCREENS = {
  "dashboard-sidebar": ["Today", "LayoutDashboard"],
  "dashboard-bento": ["Overview", "LayoutGrid"],
  "dashboard-table": ["Invoices", "Receipt"],
  "dashboard-focus": ["Money", "Wallet"],
  "app-kanban": ["Board", "SquareKanban"],
  "app-inbox": ["Inbox", "Inbox"],
  "app-chat": ["Chat", "MessageCircle"],
  "app-calendar": ["Calendar", "Calendar"],
  "app-settings": ["Settings", "Settings"],
  "product-grid": ["Shop", "Store"],
  "cart-summary": ["Bag", "ShoppingBag"],
  "journal-list": ["Journal", "Newspaper"],
  "sign-in-code": ["Sign in", "LogIn"],
};

// Moving sections import shared animation code and templates carry their own colours, so the
// builder offers neither. Wireframe layouts and AppMobile (it brings its own tab bar) stay out too.
export const GALLERY_ITEMS = gallery.items.filter((item) => (item.area === "blocks" && !item.motion) || (item.area === "layouts" && item.group !== "Sections" && item.id !== "app-mobile"));

/** Ready-made starting points: library ids in order, plus a look. */
export const STARTERS = [
  { id: "shop", kind: "site", title: "Shop", text: "Products, reviews, questions and a newsletter.", style: { color: "#b45309", tone: "warm", radius: "soft", font: "grotesk" }, items: ["nav-mega-menu", "hero-collage", "product-grid", "quote-spotlight", "faq-search", "newsletter-cta", "footer-wordmark"] },
  { id: "software", kind: "site", title: "Software", text: "A working hero, features and plans.", style: { color: "#2563eb", tone: "cool", radius: "soft", font: "inter" }, items: ["nav-mega-menu", "hero-checklist", "feature-index", "pricing-plans", "quote-spotlight", "faq-search", "footer-wordmark"] },
  { id: "stays", kind: "site", title: "Stays and travel", text: "A booking hero with photos, then a gallery.", style: { color: "#0f766e", tone: "plain", radius: "round", font: "poppins" }, items: ["hero-booking", "photo-gallery", "quote-spotlight", "contact-split", "footer-wordmark"] },
  { id: "studio", kind: "site", title: "Studio or agency", text: "Your people, your work and a journal.", style: { color: "#be123c", tone: "warm", radius: "sharp", font: "serif" }, items: ["nav-mega-menu", "element-Heading", "photo-gallery", "team-roster", "journal-list", "contact-split", "footer-wordmark"] },
  { id: "design-studio", kind: "site", title: "Design studio", text: "The full Northfold site, menu to footer, with scroll motion.", style: { color: "#c2255c", tone: "warm", radius: "round", font: "grotesk" }, items: ["progress-header", "year-hero", "scroll-words", "joined-photo", "stacked-projects", "make-bento", "mark-maker", "drawn-path", "sketch-reveal", "drift-gallery", "scope-picker", "rise-cards", "large-questions", "brief-sentence", "opening-cta", "rising-footer"] },
  { id: "electronics-store", kind: "site", title: "Electronics store", text: "The full Fourpin shop, with a sidebar and a bag that works.", style: { color: "#1f3fe0", tone: "plain", radius: "round", font: "inter" }, items: ["shop-shell", "stage-hero", "category-tiles", "product-shelf", "quiet-switch", "compare-two", "desk-pins", "battery-day", "size-check", "trade-in", "frank-notes", "bundle-builder", "gift-finder", "repair-bench", "topic-faq", "try-cta", "plug-footer"] },
  { id: "shop-app", kind: "app", title: "Shop app", text: "Shop, journal, bag and settings.", style: { color: "#be123c", tone: "warm", radius: "round", font: "poppins" }, items: ["product-grid", "journal-list", "cart-summary", "app-settings"] },
  { id: "team-app", kind: "app", title: "Team app", text: "Inbox, chat, calendar and settings.", style: { color: "#6d28d9", tone: "plain", radius: "soft", font: "inter" }, items: ["app-inbox", "app-chat", "app-calendar", "app-settings"] },
  { id: "money-app", kind: "app", title: "Money app", text: "Balance, invoices and settings.", style: { color: "#15803d", tone: "brand", radius: "round", font: "grotesk" }, items: ["dashboard-focus", "dashboard-table", "app-settings"] },
];
