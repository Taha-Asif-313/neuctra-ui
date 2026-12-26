// Every gallery item: Blocks, Templates and Layouts. CommonJS like docsNav.js, because
// scripts/capture-gallery.mjs loads it outside Next's bundler.
// To add one: write the component, add it here and in components/gallery/previews.js,
// then run `npm run gallery:capture` for its card images.
const g = "components/gallery";

const AREAS = {
  blocks: { title: "Blocks", href: "/blocks" },
  templates: { title: "Templates", href: "/templates" },
  layouts: { title: "Layouts", href: "/layouts" },
};

const block = (group, id, title, src, description, extra) => ({ area: "blocks", group, id, title, src: `${g}/blocks/${src}.js`, description, ...extra });
// Scroll-driven sections need a real viewport height to scroll through.
const motion = (group, id, title, src, description) => ({ ...block(group, id, title, src, description), src: src.includes("/") ? src : `${g}/motion/${src}.js`, motion: true });
const template = (id, title, src, description) => ({ area: "templates", group: "Websites", id, title, src: `${g}/templates/${src}.js`, description });
// wire: [x, y, width, height, label] on a 100 x 62 grid, for the wireframe on the card.
const layout = (group, id, title, src, description, wire) => ({ area: "layouts", group, id, title, src: `${g}/layouts/${src}.js`, description, wire });

const items = [
  block("Hero", "hero-booking", "Booking hero", "HeroBooking", "Pick a kind of place and the photo behind the search changes."),
  block("Hero", "hero-collage", "Photo collage hero", "HeroCollage", "A headline beside four photos of different sizes."),
  block("Hero", "hero-checklist", "Checklist hero", "HeroSplit", "The product sits beside the headline, and visitors can use it."),
  motion("Hero", "terminal-hero", "Terminal replay hero", "TerminalHero", "A terminal types a real session next to the headline."),
  motion("Hero", "kinetic-headline", "Kinetic headline", "KineticHero", "One word changes, and the product changes with it."),
  motion("Hero", "zoom-through-hero", "Fly-in hero", "ZoomHero", "Scrolling flies the visitor into the product screen."),
  motion("Hero", "assembly-hero", "Exploded assembly hero", "components/patterns/AssemblyHero.jsx", "Loose components travel into place and become a page."),
  motion("Hero", "aurora-waves-hero", "Aurora and waves hero", "components/home/HomeHero.js", "The Neuctra UI home page hero, with waves behind the headline."),
  block("Navigation", "nav-mega-menu", "Menu with panel", "NavMenu", "A header with a full-width product panel and a phone menu."),
  block("Navigation", "footer-wordmark", "Wordmark footer", "FooterColumns", "Link columns above a brand name that fills the page width."),
  block("Features", "feature-index", "Drawn feature index", "FeatureIndex", "Pick a feature and its line drawing draws itself."),
  block("Features", "photo-gallery", "Photo gallery", "PhotoGallery", "An uneven photo grid that opens full screen."),
  motion("Features", "bento-grid", "Live bento grid", "LiveBento", "Uneven tiles that each hold a small working scene."),
  motion("Features", "morphing-tabs", "Self-running tabs", "FeatureTabs", "Tabs that play through until the visitor takes over."),
  motion("Features", "stacking-cards", "Stacking deck", "DeckCards", "Cards stack on top of each other as you scroll."),
  motion("Features", "hub-diagram", "Interactive hub", "Hub", "One centre, several spokes, and a list that explains each."),
  motion("Features", "token-tree", "Live token tree", "components/landing/LiveShowcase.js", "Change a theme token and watch components follow."),
  motion("Features", "glow-bento", "Glow bento", "components/home/Capabilities.js", "Tiles with a border glow that follows the pointer."),
  motion("Features", "audience-map", "Audience map", "components/landing/AudienceMap.js", "Pick who you are and see the parts that help you."),
  motion("Features", "stack-loop", "Works-with loop", "components/home/WorksWith.js", "A slow row of the tools you work with."),
  motion("Features", "agent-scroll-showcase", "Tilting showcase", "components/home/AgentShowcase.js", "A screen that tilts flat as it scrolls into view."),
  motion("Process", "pinned-steps", "Pinned steps", "ScrollSteps", "The section holds still while scrolling moves the steps."),
  motion("Process", "scroll-flowchart", "Drawn workflow", "DrawnWorkflow", "Scrolling draws a line that splits and joins again."),
  motion("Process", "sideways-pipeline", "Sideways pipeline", "components/landing/PipelineSection.js", "Vertical scrolling moves through a horizontal flow."),
  motion("Process", "before-after-wipe", "Before and after wipe", "WipeCompare", "Drag a divider between the old way and the new way."),
  motion("Process", "untangle", "Tangle into clean lines", "components/landing/UntangleSection.js", "A knot of lines straightens as you scroll."),
  block("Pricing", "pricing-plans", "Plans with yearly switch", "PricingToggle", "Three plans in one frame, billed monthly or yearly."),
  block("Pricing", "pricing-slider", "Pay-as-you-go slider", "PricingSlider", "Visitors drag to their usage and read their own price."),
  block("Proof", "quote-spotlight", "Quote spotlight", "QuoteSpotlight", "One large quote at a time, beside a photo of the business."),
  block("Proof", "team-roster", "Team roster", "TeamRoster", "People as a readable list, each with a portrait."),
  motion("Proof", "count-up-proof", "Count-up facts", "CountUpProof", "Numbers count up once, the first time they are seen."),
  motion("Proof", "scroll-statement", "Scroll-lit statement", "LitStatement", "A sentence lights up word by word."),
  block("Questions and contact", "faq-search", "Searchable questions", "FaqSearch", "An accordion that filters while you type."),
  motion("Questions and contact", "split-faq", "Split questions", "components/home/HomeFaq.js", "A heading on one side, answers on the other."),
  block("Questions and contact", "contact-split", "Contact form", "ContactSplit", "Address on one side, a form that adapts on the other."),
  block("Questions and contact", "newsletter-cta", "Newsletter sign-up", "CtaNewsletter", "An inverted panel with one field and one button."),
  motion("Questions and contact", "finish-line-close", "Finish line close", "components/landing/ClosingSection.js", "A closing section where every line meets one action."),
  motion("Questions and contact", "waves-cta", "Waves close", "components/home/FinalCta.js", "The hero's waves return behind the last call to action."),
  block("Shop and account", "product-grid", "Product grid", "ProductGrid", "Filter, save and add products to a bag."),
  block("Shop and account", "cart-summary", "Shopping bag", "CartSummary", "Quantities, a live total and progress to free delivery."),
  block("Shop and account", "journal-list", "Journal list", "JournalList", "One lead story and two follow-ups."),
  block("Shop and account", "sign-in-code", "Sign in with a code", "SignInCard", "Email first, then a six-digit code."),

  template("restaurant", "Olive & Ember", "Restaurant", "A fire-cooking restaurant: tonight's menu, a table booking form and opening hours."),
  template("uptime-saas", "Pingdeck", "UptimeSaas", "A monitoring product where visitors break the site and watch five regions notice."),
  template("dental-clinic", "Brightside Dental", "Clinic", "A clinic that opens with a question and carries the answer into the booking form."),
  template("design-studio", "Northfold", "Studio", "A studio portfolio set in very large type, with a project index that shows the work."),
  template("ceramics-store", "Kiln & Co", "Store", "A ceramics shop where one glaze choice recolours every product. The bag works."),
  template("conference", "Contour 26", "Conference", "A two-day event with a poster hero, a programme you can save from, and tickets."),

  layout("Dashboards", "dashboard-sidebar", "Sidebar dashboard", "DashboardSidebar", "Grouped sidebar, three numbers, a chart and a queue.", [[0, 0, 20, 62, "Nav"], [20, 0, 80, 8, "Header"], [23, 11, 23, 12], [48, 11, 23, 12], [73, 11, 24, 12], [23, 26, 48, 32, "Chart"], [73, 26, 24, 32, "Queue"]]),
  layout("Dashboards", "dashboard-bento", "Bento dashboard", "DashboardBento", "One main number and tiles of different sizes.", [[3, 3, 94, 7, "Header"], [3, 13, 46, 28, "Main"], [51, 13, 22, 13], [75, 13, 22, 13], [51, 28, 46, 13], [3, 43, 70, 16, "Activity"], [75, 43, 22, 16]]),
  layout("Dashboards", "dashboard-table", "Records table", "DashboardTable", "Top navigation, filters and a table with bulk actions.", [[0, 0, 100, 8, "Nav"], [6, 12, 50, 7, "Title"], [74, 12, 20, 7], [6, 22, 88, 6, "Filters"], [6, 31, 88, 27, "Table"]]),
  layout("Dashboards", "dashboard-focus", "Single number focus", "DashboardFocus", "One number over time, with detail underneath.", [[12, 5, 44, 13, "Number"], [66, 8, 22, 6], [12, 21, 76, 21, "Chart"], [12, 45, 48, 14, "List"], [63, 45, 25, 14, "Actions"]]),
  layout("Apps", "app-kanban", "Kanban board", "AppKanban", "Columns that scroll sideways. Drag cards, or use the arrows.", [[0, 0, 100, 9, "Header"], [3, 12, 22, 47], [27, 12, 22, 47, "Column"], [51, 12, 22, 47], [75, 12, 22, 47]]),
  layout("Apps", "app-inbox", "Three-pane inbox", "AppInbox", "Icon rail, message list and reader. One pane on phones.", [[0, 0, 7, 62], [7, 0, 29, 62, "List"], [36, 0, 64, 8], [36, 8, 64, 38, "Reader"], [36, 46, 64, 16, "Reply"]]),
  layout("Apps", "app-chat", "AI chat", "AppChat", "History, conversation and a composer that stays in reach.", [[0, 0, 23, 62, "History"], [33, 5, 57, 39, "Conversation"], [33, 48, 57, 10, "Composer"]]),
  layout("Apps", "app-calendar", "Week calendar", "AppCalendar", "Five days on a time grid, with event details beside it.", [[3, 3, 70, 7, "Header"], [3, 13, 70, 46, "Week"], [77, 0, 23, 62, "Details"]]),
  layout("Apps", "app-settings", "Settings", "AppSettings", "Section list on the left, one form at a time on the right.", [[12, 5, 40, 8, "Title"], [12, 18, 18, 30, "Sections"], [34, 18, 54, 38, "Form"]]),
  layout("Apps", "app-mobile", "Phone app", "AppMobile", "One column with a tab bar within thumb reach.", [[33, 0, 34, 62], [36, 5, 28, 7, "Title"], [36, 15, 28, 18], [36, 36, 28, 14, "List"], [33, 53, 34, 9, "Tabs"]]),
  layout("Website pages", "website-docs", "Documentation", "WebsiteDocs", "Navigation, article and a table of contents.", [[0, 0, 100, 8, "Header"], [0, 8, 20, 54, "Nav"], [25, 13, 52, 45, "Article"], [81, 13, 16, 20, "Contents"]]),
  layout("Website pages", "website-article", "Article with margin notes", "WebsiteArticle", "A centred reading column with notes beside the text.", [[25, 4, 50, 14, "Title"], [0, 21, 100, 14, "Picture"], [27, 38, 46, 20, "Text"], [77, 40, 16, 8, "Note"]]),
  layout("Website pages", "website-magazine", "Magazine front page", "WebsiteMagazine", "A masthead and stories sized by importance.", [[10, 3, 80, 15, "Masthead"], [10, 21, 52, 24, "Lead"], [65, 21, 25, 11], [65, 34, 25, 11], [10, 48, 25, 11], [38, 48, 52, 11]]),
  layout("Website pages", "website-auth", "Split sign-up", "WebsiteAuth", "Brand on one half, the form on the other.", [[0, 0, 50, 62, "Brand"], [62, 13, 26, 36, "Form"]]),
  layout("Sections", "section-bento", "Bento section", "SectionBento", "Six columns with one area that leads.", [[8, 4, 40, 7, "Heading"], [8, 15, 41, 42, "Main"], [51, 15, 41, 20], [51, 37, 13, 20], [66, 37, 26, 20]]),
  layout("Sections", "section-sticky-split", "Sticky split", "SectionStickySplit", "The heading stays while the list scrolls past.", [[8, 6, 32, 18, "Stays"], [46, 6, 46, 24, "Scrolls"], [46, 33, 46, 24]]),
  layout("Sections", "section-zigzag", "Zigzag rows", "SectionZigzag", "Text and visual swap sides on each row.", [[8, 11, 28, 10, "Text"], [42, 5, 50, 24, "Visual"], [8, 33, 50, 24, "Visual"], [64, 40, 28, 10, "Text"]]),
  layout("Sections", "section-masonry", "Masonry", "SectionMasonry", "Items keep their own height and fill the gaps.", [[8, 5, 26, 22], [8, 29, 26, 13], [8, 44, 26, 14], [37, 5, 26, 30], [37, 37, 26, 21], [66, 5, 26, 14], [66, 21, 26, 24], [66, 47, 26, 11]]),
  layout("Sections", "section-edge-rail", "Edge rail", "SectionRail", "A sideways row that runs off the edge, so there is clearly more.", [[8, 6, 40, 8, "Heading"], [8, 19, 24, 38], [34, 19, 24, 38], [60, 19, 24, 38], [86, 19, 14, 38]]),
];

const inArea = (area) => items.filter((item) => item.area === area);
const groupsOf = (area) => [...new Set(inArea(area).map((item) => item.group))];
const hrefOf = (item) => `/${item.area}/${item.id}`;

module.exports = { AREAS, items, inArea, groupsOf, hrefOf };
