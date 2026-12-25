"use client";

import ModeProps from "@/components/docs/ModeProps";
import calloutModes from "@/lib/modeProps/Callout.json";
import Link from "next/link";
import React from "react";
import { Callout } from "@neuctra/ui";
import { Rocket, Accessibility } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import CodePreviewBlock from "@/components/CodePreviewBlock";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const calloutFaq = buildComponentFaq("Callout", {
  variants: ["soft", "outline"],
});

const CalloutDocs = () => {
  return (
    <article className="font-primary min-h-screen">
      <div className="space-y-10">
        {/* Header */}
        <header>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 text-foreground">
            Callout Component
          </h1>
          <p className="text-sm text-foreground leading-relaxed max-w-3xl">
            A static inline alert that lives in the page flow - use it for
            persistent messages, while the toast system (ToastProvider)
            handles transient notifications.
          </p>
        </header>

        {/* Import */}
        <section aria-labelledby="Callout-import">
          <h2
            id="Callout-import"
            className="text-xl sm:text-2xl font-semibold mb-3 text-foreground"
          >
            Import
          </h2>
          <CodeBlock code={`import { Callout } from "@neuctra/ui";`} />
        </section>

        {/* Modes */}
        <section id="modes" aria-labelledby="Callout-modes">
          <h2
            id="Callout-modes"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Modes
          </h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
            Set <code>banner</code> to render a full-width announcement strip instead of an inline callout. It then takes AnnouncementBar&apos;s props: <code>tone</code>, <code>variant</code>, <code>dismissible</code>, <code>storageKey</code> and <code>action</code>.
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            banner
          </h3>
          <p className="text-sm text-muted-foreground mb-3 max-w-3xl">
            Use a banner for site-wide news at the top of the page, such as a launch or planned downtime. With <code>storageKey</code> a dismissed banner stays hidden on the next visit.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`<Callout
  banner
  tone="info"
  variant="soft"
  dismissible
  storageKey="launch-banner-v2"
  action={<a href="/changelog" className="font-medium underline">Read more</a>}
>
  Neuctra UI 1.1.5 is out with mode props on 18 components.
</Callout>`}
            previewContent={
              <div className="w-full py-4">
                <Callout
                  banner
                  tone="info"
                  variant="soft"
                  dismissible
                  action={
                    <a href="#modes" className="font-medium underline">
                      Read more
                    </a>
                  }
                >
                  Neuctra UI 1.1.5 is out with mode props on 18 components.
                </Callout>
              </div>
            }
          />
          <p className="text-sm text-muted-foreground mt-2 mb-8">
            Replaces{" "}
            <Link href="/docs/announcement-bar" className="text-primary font-medium underline">
              AnnouncementBar
            </Link>
            .
          </p>
          <ModeProps component="Callout" modes={calloutModes} />
        </section>

        {/* Icon styles */}
        <section id="icon-styles" aria-labelledby="Callout-icon-styles">
          <h2
            id="Callout-icon-styles"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Icon styles
          </h2>
          <p className="text-sm text-muted-foreground mb-4 max-w-3xl">
            New in 1.1.6. Set <code>iconVariant</code> to put the icon in a tinted (<code>soft</code>) or filled (<code>solid</code>) rounded box in the type&apos;s colour. Leave it unset for the default icon.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`<Callout type="success" iconVariant="plain" title="Plain">Icon only.</Callout>
<Callout type="success" iconVariant="soft" title="Soft">Tinted box.</Callout>
<Callout type="success" iconVariant="solid" title="Solid">Filled box.</Callout>`}
            previewContent={
              <div className="grid w-full gap-3 py-4 sm:grid-cols-3">
                <Callout type="success" iconVariant="plain" title="Plain">Icon only.</Callout>
                <Callout type="success" iconVariant="soft" title="Soft">Tinted box.</Callout>
                <Callout type="success" iconVariant="solid" title="Solid">Filled box.</Callout>
              </div>
            }
          />
        </section>

        {/* Example: Types */}
        <section aria-labelledby="Callout-example-0">
          <h2
            id="Callout-example-0"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Types
          </h2>
          <CodePreviewBlock
            language="jsx"
            code={`<Callout type="info" title="Heads up">A new version is available.</Callout>
<Callout type="success" title="Payment received">Your invoice has been settled.</Callout>
<Callout type="warning" title="Storage almost full">You have used 90% of your quota.</Callout>
<Callout type="error" title="Sync failed">We could not reach the server.</Callout>
<Callout type="neutral">A neutral note without a title.</Callout>`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-4 py-4">
                <div className="flex w-full flex-col gap-3">
                  <Callout type="info" title="Heads up">
                    A new version is available.
                  </Callout>
                  <Callout type="success" title="Payment received">
                    Your invoice has been settled.
                  </Callout>
                  <Callout type="warning" title="Storage almost full">
                    You have used 90% of your quota.
                  </Callout>
                  <Callout type="error" title="Sync failed">
                    We could not reach the server.
                  </Callout>
                  <Callout type="neutral">
                    A neutral note without a title.
                  </Callout>
                </div>
              </div>
            }
          />
        </section>

        {/* Example: Outline, Custom Icon & Dismissible */}
        <section aria-labelledby="Callout-example-1">
          <h2
            id="Callout-example-1"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Outline, Custom Icon & Dismissible
          </h2>
          <CodePreviewBlock
            language="jsx"
            code={`<Callout variant="outline" type="info" icon={<Rocket />} title="v0.4.0 shipped" dismissible>
  Eight new components, including DatePicker and Carousel.
</Callout>`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-4 py-4">
                <Callout
                  variant="outline"
                  type="info"
                  icon={<Rocket />}
                  title="v0.4.0 shipped"
                  dismissible
                  className="w-full"
                >
                  Eight new components, including DatePicker and Carousel.
                </Callout>
              </div>
            }
          />
        </section>

        {/* Props table */}
        <section aria-labelledby="Callout-props">
          <h2
            id="Callout-props"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Props
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            All available props for the Callout component.
          </p>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-card text-foreground">
                <tr>
                  <th scope="col" className="text-left p-3">
                    Prop
                  </th>
                  <th scope="col" className="text-left p-3">
                    Type
                  </th>
                  <th scope="col" className="text-left p-3">
                    Default
                  </th>
                  <th scope="col" className="text-left p-3">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-secondary">
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    banner
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    boolean
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">false</td>
                  <td className="p-3">Full-width strip mode (former AnnouncementBar). Takes tone: info | warning | success | destructive, variant: solid | soft, size, dismissible, storageKey, open, action, onDismiss.</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    type
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    "info" | "success" | "warning" | "error" | "neutral"
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    "info"
                  </td>
                  <td className="p-3">Semantic color and default icon</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    variant
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    "soft" | "outline"
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    "soft"
                  </td>
                  <td className="p-3">Tinted background or border-only</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    title
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    ReactNode
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Bold headline</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    children
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    ReactNode
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Body content</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    icon
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    ReactNode | null
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    type icon
                  </td>
                  <td className="p-3">Custom icon; null hides it</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    dismissible
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    boolean
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    false
                  </td>
                  <td className="p-3">
                    Show a close button; self-removes on click
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    onDismiss
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    {"() => void"}
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Fired when dismissed</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    iconVariant
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    {'"plain" | "soft" | "solid"'}
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">{'Icon style: "plain" (icon only), "soft" (tinted box) or "solid" (filled box in the theme colour). Unset keeps the default look.'}</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    iconClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles the leading icon wrapper.</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    contentClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the wrapper around the title and body content.
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    titleClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles the title text.</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    descriptionClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the body content wrapper.
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    closeButtonClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles the dismiss/close button.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Accessibility */}
        <section aria-labelledby="Callout-a11y">
          <h2
            id="Callout-a11y"
            className="flex items-center gap-2 text-xl sm:text-2xl font-semibold mb-3 text-foreground"
          >
            <Accessibility className="text-primary" size={22} />
            Accessibility
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-secondary">
            <li>
              Error callouts render role="alert" (interruptive); all others
              role="status".
            </li>
            <li>
              The dismiss button is labelled and focus-ringed; icons are
              decorative.
            </li>
          </ul>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={calloutFaq} />

        <DocsFooter />
      </div>
    </article>
  );
};

export default CalloutDocs;
