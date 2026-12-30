"use client";

import CodePreviewBlock from "@/components/CodePreviewBlock";
import CodeBlock from "@/components/CodeBlock";
import { Check, X } from "lucide-react";
import { Input } from "@neuctra/ui";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const inputFaq = buildComponentFaq("Input", {
  sizes: ["sm", "md", "lg"],
});

const InputDocs = () => {
  return (
    <div className="font-primary min-h-screen">
      <div className="space-y-10">
        {/* Header */}
        <header>
          <h1 className="text-4xl font-extrabold mb-3 text-foreground">
            Input Component
          </h1>
          <p className="text-sm text-foreground leading-relaxed">
            The <span className="text-primary font-semibold">Input</span>{" "}
            component is a flexible, modern form input designed for SaaS
            applications. Perfect for React authentication UI, form builders,
            and SaaS dashboard interfaces. Built with Tailwind CSS for
            responsive design and supports multiple types (text, password,
            email, number, url, tel, search, textarea). Features include
            prefix/suffix icons, inline validation states, helper text,
            multiple sizes, and a password visibility toggle.
          </p>
        </header>

        {/* Import */}
        <section>
          <h2 className="text-2xl font-semibold mb-2 text-foreground">
            Import Component From Library
          </h2>
          <CodeBlock code={`import { Input } from "@neuctra/ui";`} />
        </section>

        {/* Basic Usage */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Usage Code
          </h2>
          <p className="text-secondary mb-4">
            Start with a simple input field. The component supports various
            input types including text, password, email, number, and textarea.
          </p>
          <CodeBlock
            language="jsx"
            code={`import { Input } from '@neuctra/ui';

function BasicExample() {
  return (
    <Input
      label="Name"
      placeholder="Enter your name"
      onChange={(e) => console.log(e.target.value)}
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
            code={`<Input label="Name" placeholder="Enter your name" />`}
            previewContent={
              <Input label="Name" placeholder="Enter your name" />
            }
          />
        </section>

        {/* Input Types */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Input Types
          </h2>

          <div className="space-y-6">
            <CodePreviewBlock
              language="jsx"
              code={`<Input
  label="Email"
  type="email"
  placeholder="you@example.com"
/>`}
              previewContent={
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                />
              }
            />

            <CodePreviewBlock
              language="jsx"
              code={`<Input
  type="password"
  label="Password"
  placeholder="Enter password"
/>`}
              previewContent={
                <Input
                  type="password"
                  label="Password"
                  placeholder="Enter password"
                />
              }
            />

            <CodePreviewBlock
              language="jsx"
              code={`<Input
  type="number"
  label="Age"
  placeholder="Enter age"
  min={1}
  max={100}
  defaultValue="18"
/>`}
              previewContent={
                <Input
                  type="number"
                  label="Age"
                  placeholder="Enter age"
                  min={1}
                  max={100}
                  defaultValue="18"
                />
              }
            />

            <CodePreviewBlock
              language="jsx"
              code={`<Input
  type="textarea"
  label="Message"
  placeholder="Write your message..."
  rows={4}
  helperText="Supports multiline input"
/>`}
              previewContent={
                <Input
                  type="textarea"
                  label="Message"
                  placeholder="Write your message..."
                  rows={4}
                  helperText="Supports multiline input"
                />
              }
            />
          </div>
        </section>

        {/* States & Validation */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            States & Validation
          </h2>

          <div className="space-y-6">
            <CodePreviewBlock
              language="jsx"
              code={`<Input
  label="Error state"
  placeholder="Enter value"
  error="This field is required"
/>`}
              previewContent={
                <Input
                  label="Error state"
                  placeholder="Enter value"
                  error="This field is required"
                />
              }
            />

            <CodePreviewBlock
              language="jsx"
              code={`<Input
  label="Success state"
  placeholder="Valid input"
  success
  helperText="Looks good!"
/>`}
              previewContent={
                <Input
                  label="Success state"
                  placeholder="Valid input"
                  success
                  helperText="Looks good!"
                />
              }
            />

            <CodePreviewBlock
              language="jsx"
              code={`<Input
  label="Disabled input"
  placeholder="Disabled"
  disabled
/>`}
              previewContent={
                <Input
                  label="Disabled input"
                  placeholder="Disabled"
                  disabled
                />
              }
            />
          </div>
        </section>

        {/* Sizes */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">Sizes</h2>
          <div className="space-y-6">
            <CodePreviewBlock
              language="jsx"
              code={`<Input size="sm" label="Small" placeholder="Compact input" />\n<Input size="md" label="Medium" placeholder="Default size" />\n<Input size="lg" label="Large" placeholder="Spacious input" />`}
              previewContent={
                <div className="space-y-4">
                  <Input
                    size="sm"
                    label="Small"
                    placeholder="Compact input"
                  />
                  <Input
                    size="md"
                    label="Medium"
                    placeholder="Default size"
                  />
                  <Input
                    size="lg"
                    label="Large"
                    placeholder="Spacious input"
                  />
                </div>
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
            All available props for the Input component.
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
                  <td className="p-3">label</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Label text for the input field.</td>
                </tr>

                <tr>
                  <td className="p-3">aria-label</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">
                    Accessible name for a field without a visible label.
                  </td>
                </tr>

                <tr>
                  <td className="p-3">name</td>
                  <td className="p-3">string</td>
                  <td className="p-3">""</td>
                  <td className="p-3">Input name attribute.</td>
                </tr>

                <tr>
                  <td className="p-3">type</td>
                  <td className="p-3">
                    "text" | "password" | "email" | "number" | "url" | "tel" |
                    "search" | "textarea"
                  </td>
                  <td className="p-3">"text"</td>
                  <td className="p-3">Input type.</td>
                </tr>

                <tr>
                  <td className="p-3">id</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">
                    HTML id attribute for accessibility.
                  </td>
                </tr>

                <tr>
                  <td className="p-3">description</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">
                    Descriptive text shown next to label.
                  </td>
                </tr>

                <tr>
                  <td className="p-3">placeholder</td>
                  <td className="p-3">string</td>
                  <td className="p-3">""</td>
                  <td className="p-3">Placeholder text inside the input.</td>
                </tr>

                <tr>
                  <td className="p-3">value</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Controlled input value.</td>
                </tr>

                <tr>
                  <td className="p-3">defaultValue</td>
                  <td className="p-3">string</td>
                  <td className="p-3">""</td>
                  <td className="p-3">
                    Initial value for uncontrolled usage.
                  </td>
                </tr>

                <tr>
                  <td className="p-3">onChange</td>
                  <td className="p-3">(event) ={`>`} void</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Triggered when input value changes.</td>
                </tr>

                <tr>
                  <td className="p-3">onFocus</td>
                  <td className="p-3">(event) ={`>`} void</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Triggered when input gains focus.</td>
                </tr>

                <tr>
                  <td className="p-3">onBlur</td>
                  <td className="p-3">(event) ={`>`} void</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Triggered when input loses focus.</td>
                </tr>

                <tr>
                  <td className="p-3">required</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Marks field as required.</td>
                </tr>

                <tr>
                  <td className="p-3">disabled</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Disables the input.</td>
                </tr>

                <tr>
                  <td className="p-3">readOnly</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Makes input read-only.</td>
                </tr>

                <tr>
                  <td className="p-3">error</td>
                  <td className="p-3">string | boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Shows error state or message.</td>
                </tr>

                <tr>
                  <td className="p-3">success</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Displays success state.</td>
                </tr>

                <tr>
                  <td className="p-3">helperText</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Helper text below the input.</td>
                </tr>

                <tr>
                  <td className="p-3">icon</td>
                  <td className="p-3">React.ElementType</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Icon displayed inside the label.</td>
                </tr>

                <tr>
                  <td className="p-3">prefix</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Text shown before input value.</td>
                </tr>

                <tr>
                  <td className="p-3">prefixIcon</td>
                  <td className="p-3">React.ElementType</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Icon before input content.</td>
                </tr>

                <tr>
                  <td className="p-3">suffixIcon</td>
                  <td className="p-3">React.ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">
                    Icon after input (ignored for password toggle).
                  </td>
                </tr>

                <tr>
                  <td className="p-3">min / max / step</td>
                  <td className="p-3">number</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Constraints for number input.</td>
                </tr>

                <tr>
                  <td className="p-3">maxLength</td>
                  <td className="p-3">number</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Maximum character length.</td>
                </tr>

                <tr>
                  <td className="p-3">rows</td>
                  <td className="p-3">number</td>
                  <td className="p-3">4</td>
                  <td className="p-3">Textarea rows.</td>
                </tr>

                <tr>
                  <td className="p-3">size</td>
                  <td className="p-3">"sm" | "md" | "lg"</td>
                  <td className="p-3">"md"</td>
                  <td className="p-3">Input size variant.</td>
                </tr>

                {/* 🔥 Customization Props */}
                <tr>
                  <td className="p-3">wrapperClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Custom classes for wrapper.</td>
                </tr>

                <tr>
                  <td className="p-3">labelClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Custom classes for label.</td>
                </tr>

                <tr>
                  <td className="p-3">inputClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Custom classes for input.</td>
                </tr>

                <tr>
                  <td className="p-3">textareaClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Custom classes for textarea.</td>
                </tr>

                <tr>
                  <td className="p-3">prefixClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Custom classes for prefix.</td>
                </tr>

                <tr>
                  <td className="p-3">suffixClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Custom classes for suffix.</td>
                </tr>

                <tr>
                  <td className="p-3">helperTextClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Custom classes for helper text.</td>
                </tr>

                <tr>
                  <td className="p-3">descriptionClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Custom classes for the description text next to the label.</td>
                </tr>

                <tr>
                  <td className="p-3">wrapperStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for wrapper.</td>
                </tr>

                <tr>
                  <td className="p-3">inputStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for input/textarea.</td>
                </tr>

                <tr>
                  <td className="p-3">labelStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for label.</td>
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
              <X size={16} className="mt-1" />
              <div>
                <code>{'<Input type="textarea" rows={0} />'}</code>
                <p className="text-muted-foreground text-xs mt-1">
                  rows must be {">="} 1 for textarea rendering.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-red-500">
              <X size={16} className="mt-1" />
              <div>
                <code>{'<Input type="number" min={10} max={5} />'}</code>
                <p className="text-muted-foreground text-xs mt-1">
                  min should always be less than max.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-green-500">
              <Check size={16} className="mt-1" />
              <div>
                <code>{'<Input id="email" label="Email" />'}</code>
                <p className="text-muted-foreground text-xs mt-1">
                  Always use label + id for accessibility.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pro Tips */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-3">Pro Tips</h2>
          <div className="text-foreground space-y-3">
            <ul className="list-disc list-inside space-y-1">
              <li>
                Use <code className="text-primary">size</code> prop for
                responsive layouts (sm, md, lg).
              </li>
              <li>
                Use <code className="text-primary">prefix/prefixIcon</code>{" "}
                for visual context (currency, domain, etc).
              </li>
              <li>
                Combine <code className="text-primary">error/success</code>{" "}
                with <code className="text-primary">helperText</code> for user
                feedback.
              </li>
              <li>
                Always provide <code className="text-primary">id</code> and{" "}
                <code className="text-primary">label</code> for accessibility.
              </li>
              <li>
                Use <code className="text-primary">description</code> prop to
                show optional/required hints.
              </li>
              <li>
                Password inputs automatically include visibility toggle via
                Eye icon.
              </li>
              <li>
                Controlled vs uncontrolled: use{" "}
                <code className="text-primary">value</code> or{" "}
                <code className="text-primary">defaultValue</code>.
              </li>
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={inputFaq} />

        {/* Footer */}
        <DocsFooter />
      </div>
    </div>
  );
};

export default InputDocs;
