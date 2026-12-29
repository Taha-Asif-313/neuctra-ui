import Link from "next/link";
import { Bot, Boxes, Globe, Wrench, ArrowRight } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { MCP_JSON } from "@/lib/mcp";

const options = [
  { icon: Globe, title: "Connect the MCP", href: "/docs/mcp-http", text: "One hosted address and a free API key. Nothing to install or update." },
  { icon: Wrench, title: "MCP tools", href: "/docs/mcp", text: "What each tool does, the questions it asks and how to keep its answers short." },
  { icon: Boxes, title: "Neuctra UI CLI", href: "/docs/cli", text: "Prepare a supported React project with the library, theme CSS, context, and provider integration." },
];

export default function AiAssistantPage() {
  return <div className="min-h-screen space-y-10">
    <header className="space-y-4">
      <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs text-primary"><Bot size={14}/> AI developer workflow</div>
      <h1 className="text-4xl font-bold text-foreground">Neuctra UI Assistant</h1>
      <p className="max-w-3xl text-secondary leading-7">Neuctra UI is more than a React component library. Its MCP tools turn a compatible AI coding assistant into a design agent: it sets up your project, asks what you want, plans complete animated and responsive pages with real components and design rules, adds effects from Aceternity UI and React Bits, and checks the code it writes.</p>
    </header>
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Choose how to connect</h2>
      <div className="grid gap-4 md:grid-cols-3">{options.map(({icon: Icon,title,href,text})=><Link key={href} href={href} className="rounded-xl border border-border bg-background/40 p-5 hover:border-primary/50"><Icon className="mb-4 text-primary" size={20}/><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p><span className="mt-4 inline-flex items-center gap-2 text-sm text-primary">Read guide <ArrowRight size={14}/></span></Link>)}</div>
    </section>
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">What the assistant can access</h2>
      <ul className="grid gap-3 sm:grid-cols-2 text-sm text-secondary">
        {["Project setup: Neuctra UI, theme, Tailwind CSS v4 and the effects layer","Design questions before any code: website type first, then style, animation, audience and goals","Page plans for about 50 real page types, with components, rules and SEO","Per-section Aceternity UI and React Bits effects in your brand colours","Component names, categories, props, defaults, and examples","Semantic theme tokens, design rules and UX laws","Code validation for foreign libraries, unknown props and hardcoded colours","SEO, AEO, and GEO guidance for public pages"].map(x=><li key={x} className="rounded-lg border border-border p-4">{x}</li>)}
      </ul>
      <p className="text-sm leading-6 text-muted-foreground">The assistant uses these references to inform its work. It still edits files through the coding environment and model provided by your chosen AI client. MCP works alongside a project; it does not require the project to be React, although the component registry itself describes the React library.</p>
    </section>
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Connect in one step</h2>
      <p className="text-sm text-secondary">Add this to your AI tool&apos;s MCP settings, with an API key from your dashboard:</p>
      <CodeBlock language="json" code={MCP_JSON} />
    </section>
  </div>;
}
