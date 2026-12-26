import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AgentShowcase from "@/components/home/AgentShowcase";
import ConnectedSections from "@/components/home/ConnectedSections";
import StudioShowcase from "@/components/home/StudioShowcase";
import VisualBuilder from "@/components/home/VisualBuilder";
import Capabilities from "@/components/home/Capabilities";
import FinalCta from "@/components/home/FinalCta";
import HomeFaq from "@/components/home/HomeFaq";
import WorksWith from "@/components/home/WorksWith";
import HomeHero from "@/components/home/HomeHero";
import UntangleCompare from "@/components/home/UntangleCompare";
import SceneScroll from "@/components/home/SceneScroll";
import WhatIsNeuctra from "@/components/home/WhatIsNeuctra";
import GetStarted from "@/components/home/GetStarted";
import LiveShowcase from "@/components/landing/LiveShowcase";
import SectionHeading from "@/components/landing/SectionHeading";
import { MotionPreferenceProvider } from "@/components/patterns/MotionPreference";
import { blogPosts } from "@/lib/blogPosts";
import { sidebarSections } from "@/lib/docsNav";

// Component pages = every docs sidebar entry outside the guide sections.
const GUIDE_SECTIONS = new Set(["Getting Started", "AI & Integrations", "Resources"]);
const FACTS = {
  components: sidebarSections
    .filter((section) => !GUIDE_SECTIONS.has(section.title))
    .reduce((total, section) => total + section.links.length, 0),
  layouts: 48,
  tools: 9,
  frameworks: 4,
};

const FAQS = [
  {
    question: "What is Neuctra UI?",
    answer:
      "Neuctra UI is a React component library and design system: reusable components, semantic theme tokens, a setup CLI, and an MCP server that lets AI assistants design pages with those components.",
  },
  {
    question: "What is an MCP server, and do I need it?",
    answer:
      "MCP (Model Context Protocol) is how AI coding assistants such as Claude Code, Cursor and VS Code connect to outside tools. The Neuctra UI MCP gives your assistant the real component APIs and design rules, so it builds pages with Neuctra UI instead of guessing. It is optional: the components work on their own.",
  },
  {
    question: "Is Neuctra UI free to use?",
    answer:
      "Yes. It is published under the MIT license, which allows personal and commercial use.",
  },
  {
    question:
      "Does Neuctra UI include complete dashboard or authentication templates?",
    answer:
      "Yes. The Templates, Blocks and Layouts galleries hold complete websites, page sections, dashboards and sign-in screens with copyable code. They run on sample data: your app supplies the real data, validation, authentication and business logic.",
  },
  {
    question: "Which React frameworks can the Neuctra UI CLI set up?",
    answer:
      "The CLI supports Vite React, Next.js App Router, Remix, and React Router, with JavaScript and TypeScript setup options.",
  },
  {
    question: "How does Tailwind CSS find Neuctra UI component styles?",
    answer:
      "Tailwind must scan the installed component package. Tailwind v4 uses an @source directive in the global stylesheet; Tailwind v3 uses the content configuration. The path depends on your stylesheet location.",
  },
  {
    question: "What does the Neuctra UI MCP do?",
    answer:
      "It connects to Claude Code, Cursor, VS Code or Codex and acts as a design agent. It sets up the project, asks about style, animation and the main action before designing, plans each section with real component props, and validates the code it writes.",
  },
  {
    question: "Will Aceternity UI or React Bits change my theme?",
    answer:
      "No. The setup tool adds them as an effects layer for backgrounds, hover and motion. It never runs shadcn init, so Neuctra keeps your colour tokens and stays the source of forms, cards, buttons and other reusable components.",
  },
  {
    question:
      "Can the Neuctra UI assistant help with a project using another UI library?",
    answer:
      "Yes. Its general UI engineering, design-system, accessibility, responsive design, and SEO guidance can be applied across projects. Neuctra-specific component APIs and tokens apply when a project uses @neuctra/ui.",
  },
];

export default function LandingPage() {
  return (
    <MotionPreferenceProvider>
      {/* Reveal effects start hidden until JavaScript runs. */}
      <noscript>
        <style>{`[data-fade]{visibility:visible!important}[data-lazy-img] img{opacity:1!important}`}</style>
      </noscript>

      <div className="bg-background text-foreground">
        <HomeHero facts={FACTS} />
        <WorksWith />
        <WhatIsNeuctra componentCount={FACTS.components} />
        <StudioShowcase />
        <VisualBuilder />
        <UntangleCompare />
        <LiveShowcase />
        <SceneScroll />
        <AgentShowcase />
        <ConnectedSections />
        <Capabilities componentCount={FACTS.components} />
        <GetStarted />
        <HomeFaq faqs={FAQS} />

        <section
          aria-labelledby="react-ui-guides-heading"
          className="mx-auto max-w-6xl px-4 md:px-8 xl:px-0 pb-20 sm:pb-28"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              id="react-ui-guides-heading"
              center={false}
              eyebrow="Guides"
              title="Learn as you build"
            />
            <Link
              href="/blog"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium text-primary"
            >
              All articles <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {blogPosts.slice(0, 3).map((post) => (
              <article
                key={post.slug}
                className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  {post.category}
                </p>
                <h3 className="mt-3 text-lg font-semibold leading-snug text-foreground">
                  <Link href={`/blog/${post.slug}`} className="hover:text-primary">
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-3 text-sm leading-6 text-secondary">{post.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <FinalCta />
      </div>
    </MotionPreferenceProvider>
  );
}
