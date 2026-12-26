"use client";

import dynamic from "next/dynamic";
import { MotionPreferenceProvider } from "@/components/patterns/MotionPreference";

// Each item is its own chunk, so a preview loads only the component it shows.
const PREVIEWS = {
  "hero-booking": dynamic(() => import("./blocks/HeroBooking")),
  "hero-checklist": dynamic(() => import("./blocks/HeroSplit")),
  "hero-collage": dynamic(() => import("./blocks/HeroCollage")),
  "photo-gallery": dynamic(() => import("./blocks/PhotoGallery")),
  "nav-mega-menu": dynamic(() => import("./NavMenuDemo")),
  "footer-wordmark": dynamic(() => import("./blocks/FooterColumns")),
  "feature-index": dynamic(() => import("./blocks/FeatureIndex")),
  "pricing-plans": dynamic(() => import("./blocks/PricingToggle")),
  "pricing-slider": dynamic(() => import("./blocks/PricingSlider")),
  "quote-spotlight": dynamic(() => import("./blocks/QuoteSpotlight")),
  "team-roster": dynamic(() => import("./blocks/TeamRoster")),
  "faq-search": dynamic(() => import("./blocks/FaqSearch")),
  "contact-split": dynamic(() => import("./blocks/ContactSplit")),
  "newsletter-cta": dynamic(() => import("./blocks/CtaNewsletter")),
  "product-grid": dynamic(() => import("./blocks/ProductGrid")),
  "cart-summary": dynamic(() => import("./blocks/CartSummary")),
  "journal-list": dynamic(() => import("./blocks/JournalList")),
  "sign-in-code": dynamic(() => import("./blocks/SignInCard")),

  "terminal-hero": dynamic(() => import("./motion/TerminalHero")),
  "kinetic-headline": dynamic(() => import("./motion/KineticHero")),
  "zoom-through-hero": dynamic(() => import("./motion/ZoomHero")),
  "bento-grid": dynamic(() => import("./motion/LiveBento")),
  "morphing-tabs": dynamic(() => import("./motion/FeatureTabs")),
  "stacking-cards": dynamic(() => import("./motion/DeckCards")),
  "hub-diagram": dynamic(() => import("./motion/Hub")),
  "pinned-steps": dynamic(() => import("./motion/ScrollSteps")),
  "scroll-flowchart": dynamic(() => import("./motion/DrawnWorkflow")),
  "before-after-wipe": dynamic(() => import("./motion/WipeCompare")),
  "count-up-proof": dynamic(() => import("./motion/CountUpProof")),
  "scroll-statement": dynamic(() => import("./motion/LitStatement")),
  "assembly-hero": dynamic(() => import("@/components/patterns/AssemblyHero")),

  "aurora-waves-hero": dynamic(() => import("@/components/home/HomeHero")),
  "token-tree": dynamic(() => import("@/components/landing/LiveShowcase")),
  "glow-bento": dynamic(() => import("@/components/home/Capabilities")),
  "audience-map": dynamic(() => import("@/components/landing/AudienceMap")),
  "stack-loop": dynamic(() => import("@/components/home/WorksWith")),
  "agent-scroll-showcase": dynamic(() => import("@/components/home/AgentShowcase")),
  "sideways-pipeline": dynamic(() => import("@/components/landing/PipelineSection")),
  untangle: dynamic(() => import("@/components/landing/UntangleSection")),
  "split-faq": dynamic(() => import("@/components/home/HomeFaq")),
  "finish-line-close": dynamic(() => import("@/components/landing/ClosingSection")),
  "waves-cta": dynamic(() => import("@/components/home/FinalCta")),

  restaurant: dynamic(() => import("./templates/Restaurant")),
  "uptime-saas": dynamic(() => import("./templates/UptimeSaas")),
  "dental-clinic": dynamic(() => import("./templates/Clinic")),
  "design-studio": dynamic(() => import("./templates/Studio")),
  "ceramics-store": dynamic(() => import("./templates/Store")),
  conference: dynamic(() => import("./templates/Conference")),

  "dashboard-sidebar": dynamic(() => import("./layouts/DashboardSidebar")),
  "dashboard-bento": dynamic(() => import("./layouts/DashboardBento")),
  "dashboard-table": dynamic(() => import("./layouts/DashboardTable")),
  "dashboard-focus": dynamic(() => import("./layouts/DashboardFocus")),
  "app-kanban": dynamic(() => import("./layouts/AppKanban")),
  "app-inbox": dynamic(() => import("./layouts/AppInbox")),
  "app-chat": dynamic(() => import("./layouts/AppChat")),
  "app-calendar": dynamic(() => import("./layouts/AppCalendar")),
  "app-settings": dynamic(() => import("./layouts/AppSettings")),
  "app-mobile": dynamic(() => import("./layouts/AppMobile")),
  "website-docs": dynamic(() => import("./layouts/WebsiteDocs")),
  "website-article": dynamic(() => import("./layouts/WebsiteArticle")),
  "website-magazine": dynamic(() => import("./layouts/WebsiteMagazine")),
  "website-auth": dynamic(() => import("./layouts/WebsiteAuth")),
  "section-bento": dynamic(() => import("./layouts/SectionBento")),
  "section-sticky-split": dynamic(() => import("./layouts/SectionStickySplit")),
  "section-zigzag": dynamic(() => import("./layouts/SectionZigzag")),
  "section-masonry": dynamic(() => import("./layouts/SectionMasonry")),
  "section-edge-rail": dynamic(() => import("./layouts/SectionRail")),
};

// Home page sections take their content from the page that uses them.
const PROPS = {
  "aurora-waves-hero": { facts: { components: 83, layouts: 48, tools: 8, frameworks: 4 } },
  "glow-bento": { componentCount: 83 },
  "split-faq": {
    faqs: [
      { question: "Can I use these sections in a client project?", answer: "Yes. Neuctra UI is published under the MIT license, which allows commercial use." },
      { question: "Do they follow my theme?", answer: "Yes. Every colour is a theme token, so your primary colour and dark mode apply on their own." },
      { question: "Do I need the MCP server?", answer: "No. Copy the code, or let your AI assistant fetch it for you." },
    ],
  },
};

/** Links inside a preview must not leave the preview; #links scroll within it. */
function keepInside(event) {
  const link = event.target.closest?.("a[href]");
  if (!link) return;
  event.preventDefault();
  const href = link.getAttribute("href");
  const target = href.length > 1 && href.startsWith("#") && document.getElementById(href.slice(1));
  if (target) target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

export default function Preview({ id, motion }) {
  const Item = PREVIEWS[id];
  // The outer box paints the theme behind short items; the inner one is measured by the frame.
  const content = (
    <div data-stage className="min-h-dvh bg-background text-foreground">
      <div data-preview onClickCapture={keepInside}>
        <Item {...PROPS[id]} />
      </div>
    </div>
  );
  // Only looping sections need the pause button that the provider adds.
  return motion ? <MotionPreferenceProvider>{content}</MotionPreferenceProvider> : content;
}
