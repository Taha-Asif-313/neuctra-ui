"use client";

import ModeProps from "@/components/docs/ModeProps";
import buttonModes from "@/lib/modeProps/Button.json";
import Link from "next/link";
import CodePreviewBlock from "@/components/CodePreviewBlock";
import { Button } from "@neuctra/ui";
import CodeBlock from "@/components/CodeBlock";
import { Check, X, Settings, Trash2 } from "lucide-react";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const buttonFaq = buildComponentFaq("Button", {
  variants: [
    "default",
    "outline",
    "ghost",
    "secondary",
    "destructive",
    "success",
    "warning",
    "info",
  ],
  sizes: ["xs", "sm", "md", "lg", "xl"],
});

const ButtonDocs = () => {
  return (
    <div className="font-primary min-h-screen">
      <div className="space-y-10">
        {/* Header */}
        <header>
          <h1 className="text-4xl font-extrabold mb-3 text-foreground">
            Button Component
          </h1>

          <p className="text-sm leading-relaxed">
            The <span className="text-primary font-semibold">Button</span>{" "}
            component is a flexible, highly customizable UI primitive built
            for SaaS applications. Perfect for React authentication UI, form
            builders, and SaaS dashboard interfaces. Built with Tailwind CSS
            for modern, responsive design. with TypeScript. It supports
            multiple variants, sizes, icon positioning, loading states, and
            full-width layout control - making it suitable for modern design
            systems and production apps.
          </p>

          <p className="text-sm text-secondary mt-3 leading-relaxed">
            Use <code>iconBefore</code> and <code>iconAfter</code> for icon
            placement,
            <code>loading</code> for async states, and <code>variant</code> +{" "}
            <code>size</code>
            for consistent design scaling across your UI.
          </p>
        </header>

        {/* Import */}
        <section>
          <h2 className="text-2xl font-semibold mb-2 text-foreground">
            Import Component From Library
          </h2>
          <CodeBlock code={`import { Button } from "@neuctra/ui";`} />
        </section>

        {/* Modes */}
        <section id="modes" aria-labelledby="Button-modes">
          <h2
            id="Button-modes"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Modes
          </h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
            Two props turn Button into a specialised button. Everything else, like <code>variant</code> and <code>size</code>, works the same.
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            icon
          </h3>
          <p className="text-sm text-muted-foreground mb-3 max-w-3xl">
            Use an icon-only button in toolbars and table rows where space is tight. Pass the icon in <code>icon</code>, leave out children, and always set <code>aria-label</code>.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`<Button icon={<Settings />} aria-label="Settings" variant="ghost" />
<Button icon={<Trash2 />} aria-label="Delete" variant="destructive" />`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-3 py-4">
                <Button icon={<Settings />} aria-label="Settings" variant="ghost" />
                <Button icon={<Trash2 />} aria-label="Delete" variant="destructive" />
              </div>
            }
          />
          <p className="text-sm text-muted-foreground mt-2 mb-8">
            Replaces{" "}
            <Link href="/docs/icon-button" className="text-primary font-medium underline">
              IconButton
            </Link>
            .
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            copyValue
          </h3>
          <p className="text-sm text-muted-foreground mb-3 max-w-3xl">
            Use a copy button next to API keys, install commands or share links. It copies <code>copyValue</code> to the clipboard and shows a check for a moment.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`<Button copyValue="npm install @neuctra/ui" />
<Button copyValue="https://neuctra.com/invite/x7k2" label="Copy link" />`}
            previewContent={
              <div className="flex w-full flex-wrap items-center gap-3 py-4">
                <Button copyValue="npm install @neuctra/ui" />
                <Button copyValue="https://neuctra.com/invite/x7k2" label="Copy link" />
              </div>
            }
          />
          <p className="text-sm text-muted-foreground mt-2 mb-8">
            Replaces{" "}
            <Link href="/docs/copy-button" className="text-primary font-medium underline">
              CopyButton
            </Link>
            .
          </p>
          <ModeProps component="Button" modes={buttonModes} />
        </section>

        {/* Basic Usage */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Usage Code
          </h2>
          <p className="text-secondary mb-4">
            Start with a simple button. The component supports various
            variants, sizes, and states for different use cases.
          </p>
          <CodeBlock
            tabs={[
              {
                name: "JavaScript",
                language: "jsx",
                code: `import { Button } from '@neuctra/ui';

function BasicExample() {
  return (
    <Button onClick={() => console.log('Button clicked')}>
      Click Me
    </Button>
  );
}`,
              },
              {
                name: "TypeScript",
                language: "tsx",
                code: `import { Button } from '@neuctra/ui';

function BasicExample(): JSX.Element {
  return (
    <Button onClick={() => console.log('Button clicked')}>
      Click Me
    </Button>
  );
}`,
              },
            ]}
          />
        </section>

        {/* Basic Usage */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Example
          </h2>
          <CodePreviewBlock
            language="jsx"
            code={`<Button>Click Me</Button>`}
            previewContent={
              <Button onClick={() => alert("Hello Designer!")}>
                Click Me
              </Button>
            }
          />
        </section>

        {/* Variants */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Variants
          </h2>
          <p className="text-secondary mb-4">
            Nine variants cover brand, neutral, semantic (status), and link-style
            actions - pick the one that matches the action's intent.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`<Button variant="default">Default</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Destructive</Button>
<Button variant="success">Success</Button>
<Button variant="warning">Warning</Button>
<Button variant="info">Info</Button>
<Button variant="link">Link</Button>`}
            previewContent={
              <>
                <Button variant="default">Default</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="success">Success</Button>
                <Button variant="warning">Warning</Button>
                <Button variant="info">Info</Button>
                <Button variant="link">Link</Button>
              </>
            }
          />
        </section>

        {/* Props Table */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            Props Table
          </h2>
          <p className="text-muted-foreground mb-3">
            All available props for the Button component.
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
                  <td className="p-3">icon</td>
                  <td className="p-3">React.ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Icon-only mode (former IconButton) when there are no children. aria-label is then required.</td>
                </tr>
                <tr>
                  <td className="p-3">copyValue</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Copy mode (former CopyButton): copies this text. Takes label, feedbackDuration, onCopied.</td>
                </tr>
                {/* Content */}
                <tr>
                  <td className="p-3">children</td>
                  <td className="p-3">React.ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Content inside the button.</td>
                </tr>

                <tr>
                  <td className="p-3">iconBefore</td>
                  <td className="p-3">React.ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Icon displayed before the text.</td>
                </tr>

                <tr>
                  <td className="p-3">iconAfter</td>
                  <td className="p-3">React.ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Icon displayed after the text.</td>
                </tr>

                {/* State */}
                <tr>
                  <td className="p-3">loading</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">
                    Shows loader and disables button automatically.
                  </td>
                </tr>

                <tr>
                  <td className="p-3">loadingText</td>
                  <td className="p-3">string</td>
                  <td className="p-3">"Loading..."</td>
                  <td className="p-3">Text shown while loading.</td>
                </tr>

                <tr>
                  <td className="p-3">fullWidth</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Makes button take full width.</td>
                </tr>

                {/* Variants */}
                <tr>
                  <td className="p-3">variant</td>
                  <td className="p-3 font-mono text-xs">
                    "default" | "outline" | "ghost" | "secondary" |
                    "destructive" | "success" | "warning" | "info" | "link"
                  </td>
                  <td className="p-3">"default"</td>
                  <td className="p-3">
                    Controls visual style of the button. The four status
                    variants (destructive, success, warning, info) map to
                    the same theme tokens used by Alert and Callout; "link"
                    is transparent with text-primary and underlines on
                    hover, reading as a text link rather than a button.
                  </td>
                </tr>

                <tr>
                  <td className="p-3">size</td>
                  <td className="p-3">"xs" | "sm" | "md" | "lg" | "xl"</td>
                  <td className="p-3">"sm"</td>
                  <td className="p-3">
                    Controls padding, height, and font size.
                  </td>
                </tr>

                {/* Customization */}
                <tr>
                  <td className="p-3">className</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Root button classes.</td>
                </tr>

                <tr>
                  <td className="p-3">contentClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Wrapper around content.</td>
                </tr>

                <tr>
                  <td className="p-3">textClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Text styling.</td>
                </tr>

                <tr>
                  <td className="p-3">iconClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Icon styling.</td>
                </tr>

                <tr>
                  <td className="p-3">loaderClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Loader spinner styling.</td>
                </tr>

                {/* Styles */}
                <tr>
                  <td className="p-3">style</td>
                  <td className="p-3">React.CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for button.</td>
                </tr>

                <tr>
                  <td className="p-3">contentStyle</td>
                  <td className="p-3">React.CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for content wrapper.</td>
                </tr>

                <tr>
                  <td className="p-3">textStyle</td>
                  <td className="p-3">React.CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for text.</td>
                </tr>

                <tr>
                  <td className="p-3">iconStyle</td>
                  <td className="p-3">React.CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for icons.</td>
                </tr>

                <tr>
                  <td className="p-3">loaderStyle</td>
                  <td className="p-3">React.CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for loader.</td>
                </tr>

                {/* Native */}
                <tr>
                  <td className="p-3">...rest</td>
                  <td className="p-3">
                    React.ButtonHTMLAttributes&lt;HTMLButtonElement&gt;
                  </td>
                  <td className="p-3">-</td>
                  <td className="p-3">
                    Native button props like onClick, type, disabled.
                  </td>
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
            {/* Wrong size */}
            <div className="flex items-start gap-2 text-red-500">
              <X size={16} className="mt-1" />
              <div>
                <code>{'<Button size="15px" />'}</code>
                <p className="text-muted-foreground text-xs mt-1">
                  Only predefined sizes are allowed: xs, sm, md, lg, xl
                </p>
              </div>
            </div>

            {/* Wrong variant */}
            <div className="flex items-start gap-2 text-red-500">
              <X size={16} className="mt-1" />
              <div>
                <code>{'<Button variant="rounded" />'}</code>
                <p className="text-muted-foreground text-xs mt-1">
                  Variant must be one of: default, outline, ghost,
                  secondary, destructive, success, warning, info, link
                </p>
              </div>
            </div>

            {/* loading misuse */}
            <div className="flex items-start gap-2 text-red-500">
              <X size={16} className="mt-1" />
              <div>
                <code>{"<Button loading disabled={false} />"}</code>
                <p className="text-muted-foreground text-xs mt-1">
                  loading automatically disables the button
                </p>
              </div>
            </div>

            {/* correct usage */}
            <div className="flex items-start gap-2 text-green-500">
              <Check size={16} className="mt-1" />
              <div>
                <code>{'<Button className="w-full" />'}</code>
                <p className="text-muted-foreground text-xs mt-1">
                  Use className for layout instead of inline hacks
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pro Tips */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-3">Pro Tips</h2>

          <div className="text-secondary space-y-3">
            <ul className="list-disc list-inside space-y-2">
              <li>
                Combine <code>variant</code> + <code>size</code> for
                consistent UI system design.
              </li>

              <li>
                Use <code>iconBefore</code> for actions (like "Save") and{" "}
                <code>iconAfter</code> for navigation (like arrows).
              </li>

              <li>
                <code>loading</code> automatically disables the button - no
                need to manually manage <code>disabled</code>.
              </li>

              <li>
                Use <code>fullWidth</code> for forms, modals, and mobile
                layouts.
              </li>

              <li>
                Prefer <code>type="submit"</code> only inside forms to avoid
                accidental submits.
              </li>

              <li>
                Use <code>className</code> for layout control instead of
                inline styles.
              </li>

              <li>
                Avoid excessive customization props - stick to variants for
                scalability.
              </li>
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={buttonFaq} />

        {/* Footer */}
        <DocsFooter />
      </div>
    </div>
  );
};

export default ButtonDocs;
