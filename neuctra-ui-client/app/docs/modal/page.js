"use client";

import React, { useState } from "react";
import CodePreviewBlock from "@/components/CodePreviewBlock";
import CodeBlock from "@/components/CodeBlock";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalButton,
  ModalTriggerButton,
  Button,
} from "@neuctra/ui";
import { Trash2 } from "lucide-react";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const modalFaq = buildComponentFaq("Modal");

const ControlledModalPreview = () => {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <Button className="bg-destructive!" onClick={() => setOpen(true)}>
        Delete
      </Button>

      <Modal isOpen={open} onClose={() => setOpen(false)}>
        <ModalContent
          className="w-full max-w-md"
          onClose={() => setOpen(false)}
        >
          <ModalHeader
            title="Delete Item"
            onClose={() => setOpen(false)}
            icon={
              <div className="p-2 rounded-lg text-destructive bg-destructive/10">
                <Trash2 size={18} />
              </div>
            }
          />

          <ModalBody>Are you sure you want to delete this item?</ModalBody>

          <ModalFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>

            <Button
              className="bg-destructive!"
              onClick={() => {
                alert("Deleted");
                setOpen(false);
              }}
            >
              Confirm
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

const ModalDocs = () => {
  return (
    <div className="font-primary min-h-screen">
      <div className="space-y-10">
        {/* Header */}
        <header>
          <h1 className="text-4xl font-extrabold mb-3 text-foreground">
            Modal Component
          </h1>

          <p className="text-sm leading-relaxed">
            The <span className="text-primary font-semibold">Modal</span>{" "}
            component is a flexible and composable overlay system designed for
            dialogs, confirmations, and complex UI interactions. It includes
            structured subcomponents like <code>ModalContent</code>,{" "}
            <code>ModalHeader</code>, <code>ModalBody</code>, and{" "}
            <code>ModalFooter</code> - making it easy to build consistent,
            accessible layouts.
          </p>

          <p className="text-sm text-secondary mt-3 leading-relaxed">
            Use <code>ModalTriggerButton</code> for quick integration,{" "}
            <code>disableOverlayClose</code> to control dismiss behavior, and{" "}
            <code>ModalButton</code> for built-in actions with optional async
            handling. The component also supports animations via{" "}
            <code>framer-motion</code> and full styling control through
            className and style props.
          </p>
        </header>

        {/* Import */}
        <section>
          <h2 className="text-2xl font-semibold mb-2 text-foreground">
            Import Component From Library
          </h2>
          <CodeBlock
            code={`import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalButton,
  ModalTriggerButton,
  Button
} from "@neuctra/ui";`}
          />
        </section>

        {/* Basic Usage */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Usage Code
          </h2>
          <p className="text-secondary mb-4">
            Start with a simple modal. The component provides overlay dialogs
            with structured layouts, animations, and full customization.
          </p>
          <CodeBlock
            language="jsx"
            code={`import { useState } from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button
} from '@neuctra/ui';

function BasicExample() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        Open Modal
      </Button>

      <Modal isOpen={open} onClose={() => setOpen(false)}>
        <ModalContent onClose={() => setOpen(false)}>
          <ModalHeader title="Modal Title" onClose={() => setOpen(false)} />
          <ModalBody>
            <p>Modal content goes here</p>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>
              Confirm
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}`}
          />
        </section>

        {/* Basic Example (Controlled Modal) */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">Basic Example</h2>

          <CodePreviewBlock
            language="jsx"
            code={`const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>
  Delete
</Button>

<Modal isOpen={open} onClose={() => setOpen(false)}>
  <ModalContent
    className="w-full max-w-md"
    onClose={() => setOpen(false)}
  >
    <ModalHeader
      title="Delete Item"
      onClose={() => setOpen(false)}
      icon={<Trash2 size={18} />}
    />

    <ModalBody>
      Are you sure you want to delete this item?
    </ModalBody>

    <ModalFooter>
      <ModalButton
        variant="ghost"
        onClick={() => setOpen(false)}
      >
        Cancel
      </ModalButton>

      <ModalButton
        variant="default"
        className="bg-destructive!"
        onClick={() => {
          alert("Deleted");
          setOpen(false);
        }}
      >
        Confirm
      </ModalButton>
    </ModalFooter>
  </ModalContent>
</Modal>`}
            previewContent={<ControlledModalPreview />}
          />
        </section>

        {/* Modal Props */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            Modal Props
          </h2>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-card text-foreground">
                <tr>
                  <th className="p-3 text-left">Prop</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Default</th>
                  <th className="p-3 text-left">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-secondary">
                <tr>
                  <td className="p-3 font-mono">isOpen</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Controls modal visibility</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono">onClose</td>
                  <td className="p-3">() =&gt; void</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Triggered on ESC or overlay click</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono">disableOverlayClose</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Prevents closing on overlay click (also blocks Escape unless disableEscapeClose says otherwise)</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono">disableEscapeClose</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">disableOverlayClose</td>
                  <td className="p-3">Also blocks the Escape key</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono">ariaLabel</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Accessible name for the dialog when no ModalHeader is used</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono">style</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Overlay wrapper styles</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono">overlayClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Overlay background class</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono">overlayStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Overlay inline styles</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono">dialogClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Styles the role="dialog" wrapper around children</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ModalButton Props */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            ModalButton Props
          </h2>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-card text-foreground">
                <tr>
                  <th className="p-3 text-left">Prop</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Default</th>
                  <th className="p-3 text-left">Description</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border text-secondary">
                <tr>
                  <td className="p-3 font-mono">onClick</td>
                  <td className="p-3">() =&gt; void</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Runs before action</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">action</td>
                  <td className="p-3">() =&gt; void | Promise</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Async action before close</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">closeOnClick</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Closes modal after action</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">onClose</td>
                  <td className="p-3">() =&gt; void</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Called after action completes</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">loading</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Shows loading state</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ModalContent Props */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            ModalContent Props
          </h2>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-card text-foreground">
                <tr>
                  <th className="p-3 text-left">Prop</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Default</th>
                  <th className="p-3 text-left">Description</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border text-secondary">
                <tr>
                  <td className="p-3 font-mono">children</td>
                  <td className="p-3">ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Modal content</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">className</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Container class</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">style</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Container styles</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">maxWidth</td>
                  <td className="p-3">string</td>
                  <td className="p-3">max-w-md</td>
                  <td className="p-3">Maximum width class</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">onClose</td>
                  <td className="p-3">() =&gt; void</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Closes modal</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">showCloseButton</td>
                  <td className="p-3">boolean</td>
                  <td className="p-3">false</td>
                  <td className="p-3">Show top-right close button</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">closeButtonClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Close button class</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">closeButtonStyle</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Close button styles</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ModalHeader */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            ModalHeader Props
          </h2>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-card text-foreground">
                <tr>
                  <th className="p-3 text-left">Prop</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Default</th>
                  <th className="p-3 text-left">Description</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border text-secondary">
                <tr>
                  <td className="p-3 font-mono">title</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Modal title</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">icon</td>
                  <td className="p-3">ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Optional icon</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">onClose</td>
                  <td className="p-3">() =&gt; void</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Close function</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">className</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Header wrapper class</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">style</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Header wrapper styles</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">titleWrapperClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Styles the wrapper around icon + title</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">iconClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Styles the icon</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">titleClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Styles the title heading</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">closeButtonClassName</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Styles the close button</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ModalBody */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            ModalBody Props
          </h2>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-card text-foreground">
                <tr>
                  <th className="p-3 text-left">Prop</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Default</th>
                  <th className="p-3 text-left">Description</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border text-secondary">
                <tr>
                  <td className="p-3 font-mono">children</td>
                  <td className="p-3">ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Modal body content</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">className</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Body wrapper class</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">style</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Body wrapper styles</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ModalFooter */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            ModalFooter Props
          </h2>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-card text-foreground">
                <tr>
                  <th className="p-3 text-left">Prop</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Default</th>
                  <th className="p-3 text-left">Description</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border text-secondary">
                <tr>
                  <td className="p-3 font-mono">children</td>
                  <td className="p-3">ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Footer actions</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">className</td>
                  <td className="p-3">string</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Footer wrapper class</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">style</td>
                  <td className="p-3">CSSProperties</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Footer wrapper styles</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ModalTriggerButton */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            ModalTriggerButton Props
          </h2>

          <div className="border border-border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-card text-foreground">
                <tr>
                  <th className="p-3 text-left">Prop</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Default</th>
                  <th className="p-3 text-left">Description</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border text-secondary">
                <tr>
                  <td className="p-3 font-mono">children</td>
                  <td className="p-3">ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Trigger button label</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">modalContent</td>
                  <td className="p-3">(close) =&gt; ReactNode</td>
                  <td className="p-3">-</td>
                  <td className="p-3">Render function for modal content</td>
                </tr>

                <tr>
                  <td className="p-3 font-mono">modalProps</td>
                  <td className="p-3">
                    Omit&lt;ModalProps, "isOpen" | "onClose" | "children"&gt;
                  </td>
                  <td className="p-3">-</td>
                  <td className="p-3">Forwarded to the underlying Modal</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Notes */}
        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            Usage Notes
          </h2>

          <ul className="list-disc list-inside text-foreground space-y-1">
            <li>Modal automatically locks scroll when open.</li>
            <li>Supports ESC key to close.</li>
            <li>Traps keyboard focus inside the dialog while it's open.</li>
            <li>Overlay click behavior is configurable.</li>
            <li>
              Use <code>ModalButton</code> for async-safe actions.
            </li>
            <li>
              Prefer <code>ModalTriggerButton</code> for simple modal flows.
            </li>
            <li>
              Enable <code>showCloseButton</code> on <code>ModalContent</code>{" "}
              for a top-right close icon.
            </li>
          </ul>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={modalFaq} />

        {/* Footer */}
        <DocsFooter />
      </div>
    </div>
  );
};

export default ModalDocs;
