"use client";

import ModeProps from "@/components/docs/ModeProps";
import popoverModes from "@/lib/modeProps/Popover.json";
import Link from "next/link";
import CodePreviewBlock from "@/components/CodePreviewBlock";
import { Popover, Button, Divider } from "@neuctra/ui";
import CodeBlock from "@/components/CodeBlock";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";
import { Accessibility } from "lucide-react";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const popoverFaq = buildComponentFaq("Popover");

const PopoverDocs = () => {
  return (
    <div className="font-primary min-h-screen">
      <div className="space-y-10">
        {/* Header */}
        <header>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3 text-foreground">
            Popover Component
          </h1>
          <p className="text-sm text-foreground leading-relaxed max-w-3xl">
            React popover component with rich content, twelve placement
            combinations, outside-click and Escape dismissal, controlled
            and uncontrolled modes.
          </p>
        </header>

        {/* Import */}
        <section aria-labelledby="Popover-import">
          <h2
            id="Popover-import"
            className="text-xl sm:text-2xl font-semibold mb-3 text-foreground"
          >
            Import
          </h2>
          <CodeBlock code={`import { Popover } from "@neuctra/ui";`} />
        </section>

        {/* Modes */}
        <section id="modes" aria-labelledby="Popover-modes">
          <h2
            id="Popover-modes"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Modes
          </h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
            The <code>openOn</code> prop picks what opens the panel. <code>{`"click"`}</code> is the default.
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            <code>{`openOn="hover"`}</code>
          </h3>
          <p className="text-sm text-muted-foreground mb-3 max-w-3xl">
            Use hover mode for a preview card, such as a user profile behind a name. It opens on hover or keyboard focus after <code>openDelay</code> and closes after <code>closeDelay</code>. The <code>children</code> are the card content.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`<Popover
  openOn="hover"
  openDelay={300}
  closeDelay={150}
  trigger={<Button variant="ghost" size="sm">@ayesha</Button>}
>
  <p className="font-medium text-foreground mb-1">Ayesha Khan</p>
  <p className="text-muted-foreground text-xs">
    Product designer. 48 projects shipped.
  </p>
</Popover>`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-4 py-4">
                <Popover
                  openOn="hover"
                  openDelay={300}
                  closeDelay={150}
                  trigger={
                    <Button variant="ghost" size="sm">
                      @ayesha
                    </Button>
                  }
                >
                  <p className="mb-1 font-medium text-foreground">Ayesha Khan</p>
                  <p className="text-xs text-muted-foreground">
                    Product designer. 48 projects shipped.
                  </p>
                </Popover>
              </div>
            }
          />
          <p className="text-sm text-muted-foreground mt-2 mb-8">
            Replaces{" "}
            <Link href="/docs/hover-card" className="text-primary font-medium underline">
              HoverCard
            </Link>
            .
          </p>
          <ModeProps component="Popover" modes={popoverModes} />
        </section>

        {/* Example: Basic Usage */}
        <section aria-labelledby="Popover-example-0">
          <h2
            id="Popover-example-0"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Basic Usage
          </h2>
          <p className="text-sm text-secondary mb-4 max-w-3xl">
            Click the trigger to toggle. Clicking outside or pressing
            Escape closes it.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`<Popover trigger={<Button size="sm">Open popover</Button>}>
  <p className="font-medium text-foreground mb-1">Team plan</p>
  <p className="text-muted-foreground text-xs">
    Unlimited projects, priority support and SSO.
  </p>
</Popover>`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-4 py-4">
                <Popover trigger={<Button size="sm">Open popover</Button>}>
                  <p className="mb-1 font-medium text-foreground">
                    Team plan
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Unlimited projects, priority support and SSO.
                  </p>
                </Popover>
              </div>
            }
          />
        </section>

        {/* Example: Placement */}
        <section aria-labelledby="Popover-example-1">
          <h2
            id="Popover-example-1"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Placement
          </h2>
          <p className="text-sm text-secondary mb-4 max-w-3xl">
            position sets the side; align sets the edge alignment on that
            side.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`<Popover position="right" align="start" trigger={<Button size="xs" variant="outline">Right</Button>}>
  Right / start
</Popover>
<Popover position="top" align="center" trigger={<Button size="xs" variant="outline">Top</Button>}>
  Top / center
</Popover>`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-4 py-4">
                <Popover
                  position="right"
                  align="start"
                  trigger={
                    <Button size="xs" variant="outline">
                      Right
                    </Button>
                  }
                >
                  Right / start
                </Popover>
                <Popover
                  position="top"
                  align="center"
                  trigger={
                    <Button size="xs" variant="outline">
                      Top
                    </Button>
                  }
                >
                  Top / center
                </Popover>
              </div>
            }
          />
        </section>

        {/* Example: Rich Content */}
        <section aria-labelledby="Popover-example-2">
          <h2
            id="Popover-example-2"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Rich Content
          </h2>
          <CodePreviewBlock
            language="jsx"
            code={`<Popover
  trigger={<Button size="sm" variant="outline">Share</Button>}
  contentClassName="w-64"
>
  <p className="font-medium text-foreground">Share this page</p>
  <Divider spacing="sm" />
  <div className="flex gap-2">
    <Button size="xs" fullWidth>Copy link</Button>
    <Button size="xs" variant="outline" fullWidth>Email</Button>
  </div>
</Popover>`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-4 py-4">
                <Popover
                  trigger={
                    <Button size="sm" variant="outline">
                      Share
                    </Button>
                  }
                  contentClassName="w-64"
                >
                  <p className="font-medium text-foreground">
                    Share this page
                  </p>
                  <Divider spacing="sm" />
                  <div className="flex gap-2">
                    <Button size="xs" fullWidth>
                      Copy link
                    </Button>
                    <Button size="xs" variant="outline" fullWidth>
                      Email
                    </Button>
                  </div>
                </Popover>
              </div>
            }
          />
        </section>

        {/* Props table */}
        <section aria-labelledby="Popover-props">
          <h2
            id="Popover-props"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Props
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            All available props for the Popover component.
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
                    openOn
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    &quot;click&quot; | &quot;hover&quot;
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">&quot;click&quot;</td>
                  <td className="p-3">What opens the panel. hover opens on hover or focus and drops closeOnClickOutside / closeOnEscape.</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    openDelay / closeDelay
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    number
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Hover mode only: delay in ms before opening and closing.</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    trigger
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    ReactNode
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Element that toggles the popover (required)
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    children
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    ReactNode
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Panel content (required)</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    position
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    "top" | "bottom" | "left" | "right"
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    "bottom"
                  </td>
                  <td className="p-3">Side of the trigger</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    align
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    "start" | "center" | "end"
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    "center"
                  </td>
                  <td className="p-3">Alignment along that side</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    open / defaultOpen
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    boolean
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Controlled / uncontrolled open state
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    onOpenChange
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    (open: boolean) =&gt; void
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Fired on every open/close</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    closeOnClickOutside
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    boolean
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    true
                  </td>
                  <td className="p-3">Dismiss when clicking outside</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    closeOnEscape
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    boolean
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    true
                  </td>
                  <td className="p-3">Dismiss with the Escape key</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    disabled
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    boolean
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">
                    false
                  </td>
                  <td className="p-3">Disable the trigger</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    className
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the root wrapper around trigger + panel.
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    triggerClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Styles the wrapper around the trigger element.
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    contentClassName
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    string
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">Styles the floating panel.</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium text-primary whitespace-nowrap">
                    contentStyle
                  </td>
                  <td className="p-3 font-mono text-xs text-secondary">
                    CSSProperties
                  </td>
                  <td className="p-3 text-muted-foreground whitespace-nowrap">-</td>
                  <td className="p-3">
                    Inline styles for the floating panel.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Accessibility */}
        <section aria-labelledby="Popover-a11y">
          <h2
            id="Popover-a11y"
            className="flex items-center gap-2 text-xl sm:text-2xl font-semibold mb-3 text-foreground"
          >
            <Accessibility className="text-primary" size={22} />
            Accessibility
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-secondary">
            <li>
              The trigger exposes aria-haspopup="dialog", aria-expanded and
              aria-controls.
            </li>
            <li>Enter and Space toggle the popover from the keyboard.</li>
            <li>
              Document listeners attach only while open, and never go
              stale on onOpenChange.
            </li>
          </ul>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={popoverFaq} />

        {/* Footer */}
        <DocsFooter />
      </div>
    </div>
  );
};

export default PopoverDocs;
