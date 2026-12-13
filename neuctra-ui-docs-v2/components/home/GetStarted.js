import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/landing/SectionHeading";
import CopyCommand from "@/components/landing/CopyCommand";

const USAGE = `import { Button } from "@neuctra/ui";

export default function Page() {
  return <Button>Get started</Button>;
}`;

const STEPS = [
  {
    title: "Set up your project",
    text: "Run one command in a Next.js, Vite, React Router or Remix app. It installs the components, the theme and Tailwind CSS v4.",
    command: "npx @neuctra/ui-cli@latest init",
    href: "/docs/full-setup",
    linkLabel: "Setup guide",
  },
  {
    title: "Use a component",
    text: "Import what you need and drop it in. It already matches your theme, in light and dark mode.",
    code: USAGE,
    href: "/docs/button",
    linkLabel: "All components",
  },
  {
    title: "Let your AI design (optional)",
    text: "Add this address as an MCP server in Claude Code, Cursor or VS Code. Then ask for a page in plain words.",
    command: "https://mcp.ui.neuctra.com/mcp",
    href: "/docs/mcp",
    linkLabel: "Connect your AI",
  },
];

export default function GetStarted() {
  return (
    <section
      aria-labelledby="get-started-heading"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      <SectionHeading
        id="get-started-heading"
        eyebrow="Get started"
        title="From zero to your first screen in three steps"
      />

      <ol className="mt-12 grid gap-5 lg:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground tabular-nums">
                {index + 1}
              </span>
              <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-secondary">{step.text}</p>
            <div className="mt-5 flex-1">
              {step.code ? (
                <pre className="overflow-x-auto rounded-xl border border-border bg-background p-4 font-mono text-xs leading-6 text-secondary">
                  <code>{step.code}</code>
                </pre>
              ) : (
                <CopyCommand command={step.command} />
              )}
            </div>
            <Link
              href={step.href}
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-medium text-primary"
            >
              {step.linkLabel} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
