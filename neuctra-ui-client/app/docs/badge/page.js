"use client";

import ModeProps from "@/components/docs/ModeProps";
import badgeModes from "@/lib/modeProps/Badge.json";
import { useState } from "react";
import Link from "next/link";
import CodePreviewBlock from "@/components/CodePreviewBlock";
import CodeBlock from "@/components/CodeBlock";
import { Badge } from "@neuctra/ui";
import { Check, User, X } from "lucide-react";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const badgeFaq = buildComponentFaq("Badge", {
  variants: ["solid", "outline", "soft"],
  sizes: ["sm", "md", "lg"],
});

const RemovableDemo = () => {
  const [tags, setTags] = useState(["Design", "React", "Remote"]);
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <Badge
          key={tag}
          removable
          label={tag}
          variant="soft"
          onRemove={() => setTags((prev) => prev.filter((t) => t !== tag))}
        />
      ))}
      {tags.length === 0 && (
        <button
          type="button"
          className="text-sm text-primary underline"
          onClick={() => setTags(["Design", "React", "Remote"])}
        >
          Reset tags
        </button>
      )}
    </div>
  );
};

const BadgeDocs = () => {
  return (
    <div className="font-primary min-h-screen">
      <div className="space-y-10">
        {/* Header */}
        <header>
          <h1 className="text-4xl font-extrabold mb-3 text-foreground">
            Badge Component
          </h1>
          <p className="text-sm text-foreground leading-relaxed">
            The <span className="text-primary font-semibold">Badge</span>{" "}
            component is a versatile UI element for displaying text, counts,
            notification dots, and icons. Supports multiple sizes, rounded
            shapes, colors, and click interactions.
          </p>
        </header>

        {/* Import */}
        <section>
          <h2 className="text-2xl font-semibold mb-2 text-foreground">
            Import Component From Library
          </h2>
          <CodeBlock code={`import { Badge } from "@neuctra/ui";`} />
        </section>

        {/* Modes */}
        <section id="modes" aria-labelledby="Badge-modes">
          <h2
            id="Badge-modes"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Modes
          </h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
            Set <code>removable</code> to render a dismissible chip with a remove button. It then takes Chip&apos;s props: <code>label</code>, <code>onRemove</code>, <code>color</code>, <code>variant</code> and <code>size</code>.
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            removable
          </h3>
          <p className="text-sm text-muted-foreground mb-3 max-w-3xl">
            Use removable badges for values people can take away, such as selected filters or tags in a form.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`const [tags, setTags] = useState(["Design", "React", "Remote"]);

{tags.map((tag) => (
  <Badge
    key={tag}
    removable
    label={tag}
    variant="soft"
    onRemove={() => setTags((prev) => prev.filter((t) => t !== tag))}
  />
))}`}
            previewContent={
              <div className="flex w-full py-4">
                <RemovableDemo />
              </div>
            }
          />
          <p className="text-sm text-muted-foreground mt-2 mb-8">
            Replaces{" "}
            <Link href="/docs/chip" className="text-primary font-medium underline">
              Chip
            </Link>
            .
          </p>
          <ModeProps component="Badge" modes={badgeModes} />
        </section>

        {/* Basic Usage */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Usage Code
          </h2>
          <p className="text-secondary mb-4">
            Start with a simple badge. The component supports text, icons,
            notification dots, and various sizes and variants for different
            use cases.
          </p>
          <CodeBlock
            language="jsx"
            code={`import { Badge } from '@neuctra/ui';

function BasicExample() {
  return (
    <Badge
      text="New"
      variant="solid"
      size="md"
    />
  );
}`}
          />
        </section>

        {/* Basic Usage */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Example
          </h2>
          <CodePreviewBlock
            language="jsx"
            code={`<Badge text="New" />`}
            previewContent={<Badge text="New" />}
          />
        </section>

        {/* Advanced Examples */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Advanced Usage
          </h2>
          <div className="space-y-6">
            <CodePreviewBlock
              language="jsx"
              code={`<Badge text="Messages" notificationDot />`}
              previewContent={<Badge text="Messages" notificationDot />}
            />

            <CodePreviewBlock
              language="jsx"
              code={`<Badge text="Alerts" notificationDot pulse />`}
              previewContent={<Badge text="Alerts" notificationDot pulse />}
            />

            <CodePreviewBlock
              language="jsx"
              code={`<Badge
  text="Admin"
  variant="soft"
  icon={<User size={16} />}
  iconPosition="left"
  size="lg"
/>`}
              previewContent={
                <Badge
                  text="Admin"
                  variant="soft"
                  icon={<User size={16} />}
                  iconPosition="left"
                  size="lg"
                />
              }
            />
          </div>
        </section>

        {/* Variant Examples */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">Variants</h2>

          <CodePreviewBlock
            language="jsx"
            code={`<>
  <Badge text="Solid" />
  <Badge text="Outline" variant="outline" />
  <Badge text="Soft" variant="soft" />
</>`}
            previewContent={
              <div className="flex gap-3">
                <Badge text="Solid" />
                <Badge text="Outline" variant="outline" />
                <Badge text="Soft" variant="soft" />
              </div>
            }
          />
        </section>

        {/* Props Table */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            Props Table
          </h2>
          <p className="text-muted-foreground mb-3">
            All available props for the Badge component.
          </p>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-card text-foreground">
                <tr>
                  <th className="text-left p-3">Prop</th>
                  <th className="text-left p-3">Type</th>
                  <th className="text-left p-3">Default</th>
                  <th className="text-left p-3">Description</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border text-secondary">
                <tr>
                  <td className="p-3">removable</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Dismissible chip mode (former Chip). Takes label, onRemove (required), color: primary | neutral | destructive | success, variant: solid | soft | outline, icon, disabled.</td>
                </tr>
                <tr>
                  <td className="p-3 font-medium">text</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">Text displayed inside the badge</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">icon</td>
                  <td className="p-3">React.ReactNode</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Optional icon displayed alongside the text
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">variant</td>
                  <td className="p-3">"solid" | "outline" | "soft"</td>
                  <td className="p-3 text-muted-foreground">"solid"</td>
                  <td className="p-3">
                    Controls the visual style of the badge.
                    <br />
                    <span className="text-xs text-muted-foreground">
                      solid: filled • outline: bordered • soft: subtle
                      background
                    </span>
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">iconPosition</td>
                  <td className="p-3">"left" | "right"</td>
                  <td className="p-3 text-muted-foreground">"left"</td>
                  <td className="p-3">
                    Position of the icon relative to the text
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">size</td>
                  <td className="p-3">"sm" | "md" | "lg"</td>
                  <td className="p-3 text-muted-foreground">"md"</td>
                  <td className="p-3">
                    Size of the badge (affects padding and font size)
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">rounded</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3 text-muted-foreground">true</td>
                  <td className="p-3">
                    Whether the badge should be fully rounded (pill shape) or
                    slightly rounded
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">notificationDot</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3 text-muted-foreground">false</td>
                  <td className="p-3">
                    Shows a small notification dot in the top-right corner
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">dotColor</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Present in the prop types but not currently wired up - the
                    dot always renders in the destructive color. Use{" "}
                    <code>dotStyle</code> or <code>dotClassName</code> to
                    change it.
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">count</td>
                  <td className="p-3">number | string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Displays a numeric or custom count badge (e.g., unread
                    messages)
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">pulse</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3 text-muted-foreground">false</td>
                  <td className="p-3">
                    Enables a pulsing animation on the notification dot
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">onClick</td>
                  <td className="p-3">() =&gt; void</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Click handler. Makes the badge interactive with hover
                    effect
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">className</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Additional CSS classes for the badge container
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">style</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Inline styles for the badge container
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">dotClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Additional classes for the notification dot
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">dotStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Inline styles for the notification dot
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">countClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Additional classes for the count badge
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">countStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">Inline styles for the count badge</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">iconClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Additional classes for the icon wrapper
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">iconStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">Inline styles for the icon wrapper</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">textClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Additional classes for the text label
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">textStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">Inline styles for the text label</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Common Mistakes */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            Common Mistakes
          </h2>
          <div className="space-y-4 text-sm text-secondary">
            <div className="flex items-start gap-2 text-red-500">
              <X size={16} />
              <div>
                <code>{"<Badge notificationDot count={5} />"}</code>
                <p className="text-muted-foreground text-xs mt-1">
                  Using both <code>notificationDot</code> and{" "}
                  <code>count</code> at the same time can cause visual
                  overlap.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-red-500">
              <X size={16} />
              <div>
                <code>{'<Badge primaryColor="..." />'}</code>
                <p className="text-muted-foreground text-xs mt-1">
                  The <code>primaryColor</code> prop does not exist. Use{" "}
                  <code>className</code> or <code>style</code> to customize
                  colors.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-red-500">
              <X size={16} />
              <div>
                <code>{'<Badge dotColor="#ef4444" notificationDot />'}</code>
                <p className="text-muted-foreground text-xs mt-1">
                  <code>dotColor</code> is defined in props but currently not
                  used in the component. Use <code>dotStyle</code> or{" "}
                  <code>dotClassName</code> instead.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-green-500">
              <Check size={16} />
              <div>
                <code>
                  {'<Badge text="New" icon={<Bell />} count={12} pulse />'}
                </code>
                <p className="text-muted-foreground text-xs mt-1">
                  Combining icon, count, and pulse creates highly noticeable
                  badges.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pro Tips */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-3">Pro Tips</h2>
          <ul className="list-disc list-inside text-foreground space-y-1">
            <li>
              Use <code>count</code> for numeric indicators like unread
              messages or notifications.
            </li>
            <li>
              Combine <code>icon</code> with <code>iconPosition</code> for
              better context (e.g., status badges).
            </li>
            <li>
              Use <code>notificationDot</code> + <code>pulse</code> for
              urgent alerts.
            </li>
            <li>
              Customize appearance using <code>className</code> and{" "}
              <code>style</code> since the component uses Tailwind + CSS
              variables.
            </li>
            <li>
              Choose <code>rounded={false}</code> when you need a more
              rectangular badge shape.
            </li>
            <li>Keep text short - badges are meant to be compact.</li>
            <li>
              For clickable badges, ensure sufficient contrast and clear
              labeling for accessibility.
            </li>
          </ul>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={badgeFaq} />

        {/* Footer */}
        <DocsFooter />
      </div>
    </div>
  );
};

export default BadgeDocs;
