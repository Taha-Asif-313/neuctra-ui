"use client";

import CodePreviewBlock from "@/components/CodePreviewBlock";
import CodeBlock from "@/components/CodeBlock";
import { Avatar } from "@neuctra/ui";
import { AlertTriangle, Check, User, X } from "lucide-react";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const avatarFaq = buildComponentFaq("Avatar", {
  variants: ["circular", "rounded", "square"],
  sizes: ["xs", "sm", "md", "lg", "xl", "2xl", "responsive"],
});

const AvatarDocs = () => {
  return (
    <div className="font-primary min-h-screen">
      <div className="space-y-10">
        {/* Header */}
        <header>
          <h1 className="text-4xl font-extrabold mb-3 text-foreground">
            Avatar Component
          </h1>
          <p className="text-sm text-foreground leading-relaxed">
            The <span className="text-primary font-semibold">Avatar</span>{" "}
            component displays profile images, user initials, or fallback
            icons. Supports multiple sizes, variants, online/offline status,
            rings, and click interactions.
          </p>
        </header>

        {/* Import */}
        <section>
          <h2 className="text-2xl font-semibold mb-2 text-foreground">
            Import Component From Library
          </h2>
          <CodeBlock code={`import { Avatar } from "@neuctra/ui";`} />
        </section>

        {/* Basic Usage */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Usage Code
          </h2>
          <p className="text-secondary mb-4">
            Start with a simple avatar. The component supports images,
            fallback text, and various sizes and variants for different use
            cases.
          </p>
          <CodeBlock
            language="jsx"
            code={`import { Avatar } from '@neuctra/ui';

function BasicExample() {
  return (
    <Avatar
      src="https://i.pravatar.cc/150?img=1"
      alt="User avatar"
      fallback="JD"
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
            code={`<Avatar src="https://i.pravatar.cc/150?img=1" alt="User" />`}
            previewContent={
              <Avatar src="https://i.pravatar.cc/150?img=1" alt="User" />
            }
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
              code={`<Avatar size="lg" variant="rounded" isOnline />`}
              previewContent={<Avatar size="lg" variant="rounded" isOnline />}
            />

            <CodePreviewBlock
              language="jsx"
              code={`<Avatar fallback="JS" ring className="ring-emerald-500" />`}
              previewContent={
                <Avatar fallback="JS" ring className="ring-emerald-500" />
              }
            />

            <CodePreviewBlock
              language="jsx"
              code={`<Avatar src="https://i.pravatar.cc/150?img=3" statusPosition="top-left" isOffline />`}
              previewContent={
                <Avatar
                  src="https://i.pravatar.cc/150?img=3"
                  statusPosition="top-left"
                  isOffline
                />
              }
            />

            <CodePreviewBlock
              language="jsx"
              code={`<Avatar size="2xl" fallback="CR" onClick={() => alert("Avatar clicked")} />`}
              previewContent={
                <Avatar
                  size="2xl"
                  fallback="CR"
                  onClick={() => alert("Avatar clicked")}
                />
              }
            />
          </div>
        </section>

        {/* Props Table */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            Props Table
          </h2>
          <p className="text-muted-foreground mb-3">
            All available props for the Avatar component.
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
                  <td className="p-3 font-medium">src</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">Image source URL for the avatar</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">alt</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">"User avatar"</td>
                  <td className="p-3">
                    Accessibility label and alt text for the image
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">size</td>
                  <td className="p-3">
                    "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "responsive"
                  </td>
                  <td className="p-3 text-muted-foreground">"md"</td>
                  <td className="p-3">Size of the avatar</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">variant</td>
                  <td className="p-3">"circular" | "rounded" | "square"</td>
                  <td className="p-3 text-muted-foreground">"circular"</td>
                  <td className="p-3">Shape of the avatar</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">isOnline</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3 text-muted-foreground">false</td>
                  <td className="p-3">
                    Shows a green status dot (online indicator)
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">isOffline</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3 text-muted-foreground">false</td>
                  <td className="p-3">
                    Shows a gray status dot (offline indicator)
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">ring</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3 text-muted-foreground">false</td>
                  <td className="p-3">Adds a ring around the avatar</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">fallback</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Custom fallback text (initials) when image fails to load
                    or no src is provided
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">onClick</td>
                  <td className="p-3">() =&gt; void</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Click handler. Makes the avatar focusable and keyboard
                    accessible
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">statusPosition</td>
                  <td className="p-3">
                    "top-left" | "top-right" | "bottom-left" | "bottom-right"
                  </td>
                  <td className="p-3 text-muted-foreground">"bottom-right"</td>
                  <td className="p-3">Position of the status dot</td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">className</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">""</td>
                  <td className="p-3">
                    Additional CSS classes for the avatar container
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">statusClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">""</td>
                  <td className="p-3">
                    Additional CSS classes for the status dot
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">style</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Custom inline styles for the avatar container
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">statusStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Custom inline styles for the status dot
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">imageClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Styles the rendered avatar image element.
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">fallbackClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Styles the fallback wrapper shown when there is no image.
                  </td>
                </tr>

                <tr>
                  <td className="p-3 font-medium">iconClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3 text-muted-foreground">-</td>
                  <td className="p-3">
                    Styles the default user icon shown when there is no
                    image or initials.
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
            <div className="flex items-start gap-2 text-red-500">
              <X size={16} />
              <div>
                <code>{"<Avatar isOnline isOffline />"}</code>
                <p className="text-foreground text-xs mt-1">
                  Do not use both <code>isOnline</code> and{" "}
                  <code>isOffline</code> at the same time. Only one status
                  should be active.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-red-500">
              <X size={16} />
              <div>
                <code>{'<Avatar ring ringColor="#10b981" />'}</code>
                <p className="text-foreground text-xs mt-1">
                  <code>ringColor</code> prop does not exist. Use{" "}
                  <code>style</code> or Tailwind classes to customize ring
                  color.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-red-500">
              <X size={16} />
              <div>
                <code>{'<Avatar size="2xl" fallback="ABCD" />'}</code>
                <p className="text-foreground text-xs mt-1">
                  Keep fallback initials short (max 2 characters) to prevent
                  overflow on smaller sizes.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-green-500">
              <Check size={16} />
              <div>
                <code>
                  {
                    '<Avatar src={image} fallback="JD" onClick={handleClick} />'
                  }
                </code>
                <p className="text-foreground text-xs mt-1">
                  Always provide a meaningful <code>fallback</code> for better
                  UX when images fail.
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
              Use <code>fallback</code> to display user initials when the
              image fails to load.
            </li>
            <li>
              Combine <code>ring</code> with custom <code>style</code> or
              Tailwind classes for colored rings.
            </li>
            <li>
              Use <code>isOnline</code> for presence indicators in
              chat/messaging UIs.
            </li>
            <li>
              Make avatars clickable by passing <code>onClick</code> - the
              component automatically handles keyboard accessibility.
            </li>
            <li>
              Choose the right <code>variant</code>: <code>circular</code> for
              profiles, <code>rounded</code> for teams, <code>square</code>{" "}
              for apps/icons.
            </li>
            <li>
              <code>size="responsive"</code> currently falls back to the same
              fixed dimensions as <code>"md"</code> internally - for
              breakpoint-based sizing, override the width/height with your own
              responsive Tailwind classes via <code>className</code>.
            </li>
            <li>
              You can customize status dot appearance using{" "}
              <code>statusClassName</code> and <code>statusStyle</code>.
            </li>
          </ul>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={avatarFaq} />

        {/* Footer */}
        <DocsFooter />
      </div>
    </div>
  );
};

export default AvatarDocs;
