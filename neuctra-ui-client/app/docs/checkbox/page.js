"use client";

import ModeProps from "@/components/docs/ModeProps";
import checkboxModes from "@/lib/modeProps/Checkbox.json";
import React, { useState } from "react";
import Link from "next/link";
import CodePreviewBlock from "@/components/CodePreviewBlock";
import CodeBlock from "@/components/CodeBlock";
import { Checkbox } from "@neuctra/ui";
import { Check, X } from "lucide-react";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const checkboxFaq = buildComponentFaq("Checkbox");

const CheckboxDocs = () => {
  const [values, setValues] = useState(["react"]);
  const [singleChecked, setSingleChecked] = useState(false);
  const [notify, setNotify] = useState(true);
  const [bold, setBold] = useState(false);

  const options = [
    { label: "React", value: "react" },
    { label: "Vue", value: "vue" },
    { label: "Angular", value: "angular" },
  ];

  return (
    <div className="font-primary min-h-screen">
      <div className="space-y-10">
        {/* Header */}
        <header>
          <h1 className="text-4xl font-extrabold mb-3 text-foreground">
            Checkbox Component
          </h1>
          <p className="text-sm text-accent-foreground leading-relaxed">
            A flexible{" "}
            <span className="font-semibold text-primary">checkbox</span>{" "}
            component supporting both single toggles and multi-select groups.
            Features group keyboard navigation, custom rendering,
            comprehensive styling options, and accessible defaults.
          </p>
        </header>

        {/* Overview */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Overview
          </h2>
          <p className="text-sm text-accent-foreground leading-relaxed">
            Checkbox works in two modes: <code>group</code> for multi-select
            lists and <code>single</code> for simple yes/no toggles. It
            supports custom icons, disabled states, read-only behavior, error
            messages, unrestricted styling, and native Tab/Space keyboard
            support in group mode (checkboxes are independently focusable and
            are not arrow-navigable, unlike radio groups).
          </p>
        </section>

        {/* Import */}
        <section>
          <h2 className="text-2xl font-semibold mb-2 text-foreground">
            Import Component From Library
          </h2>
          <CodeBlock
            language="tsx"
            code={`import { Checkbox } from "@neuctra/ui";`}
          />
        </section>

        {/* Modes */}
        <section id="modes">
          <h2 className="text-2xl font-semibold mb-2 text-foreground">Modes</h2>
          <p className="text-sm text-accent-foreground mb-6">
            The <code>appearance</code> prop picks how the control looks.
            All modes share the same <code>checked</code> /{" "}
            <code>onCheckedChange</code> state API, except{" "}
            <code>{`"button"`}</code>, which uses <code>pressed</code>.
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            <code>{`appearance="switch"`}</code>
          </h3>
          <p className="text-sm text-accent-foreground mb-3">
            Use a switch for settings that take effect immediately, like
            turning notifications on or off.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`const [notify, setNotify] = useState(true);

<Checkbox
  appearance="switch"
  label="Email notifications"
  checked={notify}
  onCheckedChange={setNotify}
/>`}
            previewContent={
              <Checkbox
                appearance="switch"
                label="Email notifications"
                checked={notify}
                onCheckedChange={setNotify}
              />
            }
          />
          <p className="text-sm text-accent-foreground mt-2 mb-6">
            Replaces{" "}
            <Link href="/docs/switch" className="text-primary font-medium underline">
              Switch
            </Link>
            .
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            <code>{`appearance="button"`}</code>
          </h3>
          <p className="text-sm text-accent-foreground mb-3">
            Use a pressable button for on/off toolbar actions such as bold
            or mute. It takes <code>pressed</code>,{" "}
            <code>onPressedChange</code> and <code>children</code>.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`const [bold, setBold] = useState(false);

<Checkbox
  appearance="button"
  pressed={bold}
  onPressedChange={setBold}
  aria-label="Bold"
>
  B
</Checkbox>`}
            previewContent={
              <Checkbox
                appearance="button"
                pressed={bold}
                onPressedChange={setBold}
                aria-label="Bold"
              >
                B
              </Checkbox>
            }
          />
          <p className="text-sm text-accent-foreground mt-2">
            Replaces{" "}
            <Link href="/docs/toggle" className="text-primary font-medium underline">
              Toggle
            </Link>
            .
          </p>
          <ModeProps component="Checkbox" modes={checkboxModes} />
        </section>

        {/* Basic Usage */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Single Usage Code
          </h2>
          <p className="text-sm text-accent-foreground mb-3 leading-relaxed">
            Use the default single mode for one boolean value. Pass
            <code> checked</code> and <code>onCheckedChange</code> to control
            the checkbox.
          </p>
          <CodeBlock
            language="tsx"
            code={`import { useState } from 'react';
import { Checkbox } from '@neuctra/ui';

function SingleCheckboxExample() {
  const [checked, setChecked] = useState(false);

  return (
    <Checkbox
      label="Subscribe to newsletter"
      checked={checked}
      onCheckedChange={setChecked}
    />
  );
}`}
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Group Usage Code
          </h2>
          <p className="text-sm text-accent-foreground mb-3 leading-relaxed">
            Use <code>mode="group"</code> for multiple checkbox options.
            Control selections with <code>selectedValues</code> and{" "}
            <code>onChange</code>.
          </p>
          <CodeBlock
            language="tsx"
            code={`import { useState } from 'react';
import { Checkbox } from '@neuctra/ui';

function CheckboxGroupExample() {
  const [selectedValues, setSelectedValues] = useState(['react']);

  const options = [
    { label: 'React', value: 'react' },
    { label: 'Vue', value: 'vue' },
    { label: 'Angular', value: 'angular' },
  ];

  return (
    <Checkbox
      mode="group"
      options={options}
      selectedValues={selectedValues}
      onChange={setSelectedValues}
    />
  );
}`}
          />
        </section>

        {/* Single Mode */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Single Mode
          </h2>
          <p className="text-sm text-accent-foreground mb-3 leading-relaxed">
            Use <code>mode="single"</code> for a simple on/off checkbox. Track
            state with <code>checked</code> and <code>onCheckedChange</code>.
          </p>

          <CodePreviewBlock
            language="tsx"
            code={`const [checked, setChecked] = useState(false);

<Checkbox
  label="I agree to the terms"
  checked={checked}
  onCheckedChange={setChecked}
/>`}
            previewContent={
              <Checkbox
                mode="single"
                label="I agree to the terms"
                checked={singleChecked}
                onCheckedChange={setSingleChecked}
              />
            }
          />
        </section>

        {/* Group Mode */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Group Mode
          </h2>
          <p className="text-sm text-accent-foreground mb-3 leading-relaxed">
            Use <code>mode="group"</code> to display a list of checkboxes with
            multi-select behavior. Pass <code>options</code>, then track
            selections with <code>selectedValues</code> and{" "}
            <code>onChange</code>.
          </p>

          <CodePreviewBlock
            language="tsx"
            code={`const [values, setValues] = useState(["react"]);

<Checkbox
  mode="group"
  options={[
    { label: "React", value: "react" },
    { label: "Vue", value: "vue" },
    { label: "Angular", value: "angular" },
  ]}
  selectedValues={values}
  onChange={setValues}
/>`}
            previewContent={
              <Checkbox
                mode="group"
                options={options}
                selectedValues={values}
                onChange={setValues}
              />
            }
          />
        </section>

        {/* Disabled & Error States */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Disabled & Error States
          </h2>
          <p className="text-sm text-accent-foreground mb-3 leading-relaxed">
            Disable the entire group or individual options, and show error
            messages below the component.
          </p>

          <CodePreviewBlock
            language="tsx"
            code={`<Checkbox
  mode="group"
  options={[
    { label: "Enabled", value: "enabled" },
    { label: "Disabled", value: "disabled", disabled: true },
  ]}
  selectedValues={["enabled"]}
  onChange={() => {}}
  error="At least one option is required"
/>`}
            previewContent={
              <Checkbox
                mode="group"
                options={[
                  { label: "Enabled", value: "enabled" },
                  { label: "Disabled", value: "disabled", disabled: true },
                ]}
                selectedValues={["enabled"]}
                onChange={() => {}}
                error="At least one option is required"
              />
            }
          />
        </section>

        {/* Custom Rendering */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Custom Rendering
          </h2>
          <p className="text-sm text-accent-foreground mb-3 leading-relaxed">
            Use <code>renderItem</code> to completely customize each checkbox
            entry. Useful for building card grids, complex UIs, or branded
            checkboxes.
          </p>

          <CodeBlock
            language="tsx"
            code={`<Checkbox
  mode="group"
  options={[
    { label: "Option A", value: "a" },
    { label: "Option B", value: "b" },
  ]}
  selectedValues={values}
  onChange={setValues}
  renderItem={({ option, checked, toggle }) => (
    <div
      onClick={toggle}
      className={\`p-3 border rounded cursor-pointer transition \${
        checked ? "bg-blue-50 border-blue-500" : "bg-white border-gray-300"
      }\`}
    >
      <div className="font-medium">{option.label}</div>
      <div className="text-sm text-gray-600">Details about {option.label}</div>
    </div>
  )}
/>`}
          />
        </section>

        {/* Styling & Customization */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Styling & Customization
          </h2>
          <p className="text-sm text-accent-foreground mb-3 leading-relaxed">
            Complete control over appearance via Tailwind classes, inline
            styles, and custom icons.
          </p>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-sm text-foreground mb-2">
                Styling Layers
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-accent-foreground">
                <li>
                  <code>className / containerClassName</code> - wrapper styles
                </li>
                <li>
                  <code>itemClassName / labelClassName</code> - per-item
                  wrapper
                </li>
                <li>
                  <code>textClassName</code> - label text styling
                </li>
                <li>
                  <code>iconClassName / iconSize</code> - checkbox icon
                </li>
                <li>
                  <code>errorClassName</code> - error message styling
                </li>
              </ul>
            </div>

            <CodeBlock
              language="tsx"
              code={`<Checkbox
  mode="group"
  options={options}
  selectedValues={values}
  onChange={setValues}
  className="space-y-3 p-4"
  itemClassName="hover:bg-gray-50 px-2 py-1 rounded"
  textClassName="text-blue-600 font-semibold"
  iconSize={24}
  iconClassName="bg-blue-100 border-blue-500"
/>`}
            />
          </div>
        </section>

        {/* Props Table */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            Props Table
          </h2>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-accent text-foreground">
                <tr>
                  <th className="p-3 text-left">Prop</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Default</th>
                  <th className="p-3 text-left">Description</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border text-accent-foreground">
                {/* Mode & State */}
                <tr>
                  <td className="p-3">appearance</td>
                  <td className="p-3">{`"checkbox" | "switch" | "button"`}</td>
                  <td className="p-3">{`"checkbox"`}</td>
                  <td className="p-3">
                    Visual form. Switch takes the same props; button takes
                    pressed, defaultPressed, onPressedChange, variant and children.
                  </td>
                </tr>
                <tr>
                  <td className="p-3">mode</td>
                  <td className="p-3">"single" | "group"</td>
                  <td className="p-3">"single"</td>
                  <td className="p-3">Single toggle or multi-select list.</td>
                </tr>

                {/* Single Mode Props */}
                <tr>
                  <td className="p-3">label</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Label text in single mode.</td>
                </tr>

                <tr>
                  <td className="p-3">checked</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Checked state in single mode.</td>
                </tr>

                <tr>
                  <td className="p-3">onCheckedChange</td>
                  <td className="p-3">(checked: boolean) =&gt; void</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Called when toggled in single mode.</td>
                </tr>

                <tr>
                  <td className="p-3">indeterminate</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">
                    Mixed state in single mode, e.g. a select all box when only
                    some rows are selected. Shows a dash and sets
                    aria-checked="mixed".
                  </td>
                </tr>

                <tr>
                  <td className="p-3">aria-label</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">
                    Accessible name. Labels the input in single mode (use it
                    when there is no visible label) or the group in group mode.
                  </td>
                </tr>

                <tr>
                  <td className="p-3">id</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Id applied to the input in single mode.</td>
                </tr>

                {/* Group Mode Props */}
                <tr>
                  <td className="p-3">options</td>
                  <td className="p-3">Option[]</td>
                  <td className="p-3">[]</td>
                  <td className="p-3">
                    List of options with label, value, disabled.
                  </td>
                </tr>

                <tr>
                  <td className="p-3">selectedValues</td>
                  <td className="p-3">string[]</td>
                  <td className="p-3">[]</td>
                  <td className="p-3">Currently selected values.</td>
                </tr>

                <tr>
                  <td className="p-3">onChange</td>
                  <td className="p-3">(values: string[]) =&gt; void</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Called when selection changes.</td>
                </tr>

                {/* Common Props */}
                <tr>
                  <td className="p-3">name</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">
                    HTML name attribute for form submission.
                  </td>
                </tr>

                <tr>
                  <td className="p-3">disabled</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Disables all checkboxes.</td>
                </tr>

                <tr>
                  <td className="p-3">readOnly</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">
                    Prevents selection changes (display only).
                  </td>
                </tr>

                <tr>
                  <td className="p-3">required</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">
                    Marks inputs as required for validation.
                  </td>
                </tr>

                <tr>
                  <td className="p-3">error</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">
                    Error message displayed below the group.
                  </td>
                </tr>

                {/* Styling */}
                <tr>
                  <td className="p-3">className</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Wrapper container classes.</td>
                </tr>

                <tr>
                  <td className="p-3">containerClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Override wrapper classes.</td>
                </tr>

                <tr>
                  <td className="p-3">itemClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Classes for each checkbox item.</td>
                </tr>

                <tr>
                  <td className="p-3">labelClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Classes for label wrapper.</td>
                </tr>

                <tr>
                  <td className="p-3">textClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Classes for label text.</td>
                </tr>

                <tr>
                  <td className="p-3">iconClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Classes for checkbox icon/box.</td>
                </tr>

                <tr>
                  <td className="p-3">checkClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Styles the checkmark SVG inside the checkbox.</td>
                </tr>

                <tr>
                  <td className="p-3">errorClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Classes for error message.</td>
                </tr>

                {/* Inline Styles */}
                <tr>
                  <td className="p-3">style</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for wrapper.</td>
                </tr>

                <tr>
                  <td className="p-3">containerStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for container.</td>
                </tr>

                <tr>
                  <td className="p-3">itemStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for items.</td>
                </tr>

                <tr>
                  <td className="p-3">labelStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for labels.</td>
                </tr>

                <tr>
                  <td className="p-3">textStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for text.</td>
                </tr>

                <tr>
                  <td className="p-3">iconStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for icon.</td>
                </tr>

                <tr>
                  <td className="p-3">errorStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Inline styles for error text.</td>
                </tr>

                {/* Icons & Rendering */}
                <tr>
                  <td className="p-3">customIcon</td>
                  <td className="p-3">(checked, option?) =&gt; ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Custom checkbox icon renderer.</td>
                </tr>

                <tr>
                  <td className="p-3">iconSize</td>
                  <td className="p-3">number</td>
                  <td className="p-3">20</td>
                  <td className="p-3">Icon size in pixels.</td>
                </tr>

                <tr>
                  <td className="p-3">renderItem</td>
                  <td className="p-3">
                    ({`{ option, checked, focused, toggle }`}) =&gt; ReactNode
                  </td>
                  <td className="p-3">-</td>
                  <td className="p-3">Fully customize each checkbox item.</td>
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

          <div className="space-y-4 text-sm">
            <div className="flex gap-2 text-destructive">
              <X size={16} />
              <div>
                <code>{'selectedValues="react"'}</code>
                <p className="text-accent-foreground text-xs mt-1">
                  Must be an array. Use <code>["react"]</code> instead.
                </p>
              </div>
            </div>

            <div className="flex gap-2 text-destructive">
              <X size={16} />
              <div>
                <code>{'mode="single" + selectedValues'}</code>
                <p className="text-accent-foreground text-xs mt-1">
                  Use <code>checked</code> and <code>onCheckedChange</code> in
                  single mode.
                </p>
              </div>
            </div>

            <div className="flex gap-2 text-green-500">
              <Check size={16} />
              <div>
                <code>{"selectedValues={['react', 'vue']}"}</code>
                <p className="text-accent-foreground text-xs mt-1">
                  Correct: array of values.
                </p>
              </div>
            </div>

            <div className="flex gap-2 text-green-500">
              <Check size={16} />
              <div>
                <code>
                  {'mode="single" checked={true} onCheckedChange={...}'}
                </code>
                <p className="text-accent-foreground text-xs mt-1">
                  Use correct props for single mode.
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
                Use <code>mode="group"</code> when handling multiple
                selections and <code>mode="single"</code> for boolean toggles
                like settings.
              </li>

              <li>
                Prefer <code>selectedValues</code> as the single source of
                truth - avoid mixing internal and external state.
              </li>

              <li>
                Use <code>customIcon</code> to fully match your design system
                (checkbox, toggle, or animated indicators).
              </li>

              <li>
                Use <code>renderItem</code> when you need fully custom layouts
                like cards, settings rows, or list items.
              </li>

              <li>
                Keep <code>readOnly</code> for UI display-only states instead
                of disabling interactions completely.
              </li>

              <li>
                Combine <code>itemClassName</code> +{" "}
                <code>textClassName</code> for clean separation between layout
                and typography styling.
              </li>

              <li>
                Avoid managing checked state manually inside each item -
                always lift state up to the parent via <code>onChange</code>.
              </li>

              <li>
                Each checkbox is independently focusable - use Tab to move
                between options and Space to toggle. Unlike RadioGroup,
                Checkbox groups are not arrow-key navigable.
              </li>
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={checkboxFaq} />

        {/* Footer */}
        <DocsFooter />
      </div>
    </div>
  );
};

export default CheckboxDocs;
