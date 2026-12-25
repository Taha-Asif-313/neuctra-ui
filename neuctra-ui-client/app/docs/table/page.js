"use client";

import ModeProps from "@/components/docs/ModeProps";
import tableModes from "@/lib/modeProps/Table.json";
import { useState } from "react";
import Link from "next/link";
import CodePreviewBlock from "@/components/CodePreviewBlock";
import CodeBlock from "@/components/CodeBlock";
import { Table, THead, TBody, TRow, TH, TD } from "@neuctra/ui";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const tableFaq = buildComponentFaq("Table");

const invoiceColumns = [
  { key: "number", header: "Invoice", sortable: true },
  { key: "client", header: "Client", sortable: true },
  { key: "amount", header: "Amount", sortable: true, align: "right" },
];

const invoiceRows = [
  { id: "1", number: "INV-1001", client: "Acme Co.", amount: 1200 },
  { id: "2", number: "INV-1002", client: "Globex", amount: 860 },
  { id: "3", number: "INV-1003", client: "Initech", amount: 2450 },
];

const DataModeDemo = () => {
  const [selected, setSelected] = useState([]);
  return (
    <div className="w-full space-y-2">
      <Table
        caption="Invoices"
        columns={invoiceColumns}
        data={invoiceRows}
        getRowId={(row) => row.id}
        selectable
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
      />
      <p className="text-xs text-muted-foreground">{selected.length} selected</p>
    </div>
  );
};

const TableDocs = () => {
  return (
    <div className="font-primary min-h-screen">
      <div className="space-y-10">
        {/* Header */}
        <header>
          <h1 className="text-4xl font-extrabold mb-3 text-foreground">
            Table Component
          </h1>
          <p className="text-sm leading-relaxed text-secondary">
            The <span className="text-primary font-semibold">Table</span>{" "}
            component provides a fully responsive and highly customizable data
            table system. Optimized for dark mode, with inline styles,
            className overrides, and flexible structure using head, body,
            rows, and cells.
          </p>
        </header>

        {/* Import */}
        <section>
          <h2 className="text-2xl font-semibold mb-2 text-foreground">
            Import Component From Library
          </h2>
          <CodeBlock
            code={`import { Table, THead, TBody, TRow, TH, TD } from "@neuctra/ui";`}
          />
        </section>

        {/* Modes */}
        <section id="modes" aria-labelledby="Table-modes">
          <h2
            id="Table-modes"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Modes
          </h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
            Pass <code>columns</code> and <code>data</code> instead of children to get a data-driven table with sorting, row selection, loading rows and pagination. Children markup stays the default.
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            columns + data
          </h3>
          <p className="text-sm text-muted-foreground mb-3 max-w-3xl">
            Use data mode when rows come from an array or an API and people need to sort or select them. Each column has a <code>key</code>, a <code>header</code> and an optional <code>cell</code> renderer.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`const columns = [
  { key: "number", header: "Invoice", sortable: true },
  { key: "client", header: "Client", sortable: true },
  { key: "amount", header: "Amount", sortable: true, align: "right" },
];
const rows = [
  { id: "1", number: "INV-1001", client: "Acme Co.", amount: 1200 },
  { id: "2", number: "INV-1002", client: "Globex", amount: 860 },
  { id: "3", number: "INV-1003", client: "Initech", amount: 2450 },
];
const [selected, setSelected] = useState([]);

<Table
  caption="Invoices"
  columns={columns}
  data={rows}
  getRowId={(row) => row.id}
  selectable
  selectedIds={selected}
  onSelectedIdsChange={setSelected}
/>`}
            previewContent={
              <div className="flex w-full py-4">
                <DataModeDemo />
              </div>
            }
          />
          <p className="text-sm text-muted-foreground mt-2 mb-8">
            Replaces{" "}
            <Link href="/docs/data-table" className="text-primary font-medium underline">
              DataTable
            </Link>
            .
          </p>
          <ModeProps component="Table" modes={tableModes} />
        </section>

        {/* Dot syntax */}
        <section id="dot-syntax" aria-labelledby="Table-dot-syntax">
          <h2
            id="Table-dot-syntax"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Dot syntax
          </h2>
          <p className="text-sm text-muted-foreground mb-4 max-w-3xl">
            The parts are also available on <code>Table</code>, so one import is enough. The named exports (<code>THead</code>, <code>TBody</code>, <code>TRow</code>, <code>TH</code>, <code>TD</code>) still work and are the same components.
          </p>
          <CodeBlock
            language="jsx"
            code={`import { Table } from "@neuctra/ui";

<Table>
  <Table.Head>
    <Table.Row>
      <Table.Th>Name</Table.Th>
      <Table.Th>Role</Table.Th>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    <Table.Row>
      <Table.Td>Sara Ali</Table.Td>
      <Table.Td>Designer</Table.Td>
    </Table.Row>
  </Table.Body>
</Table>`}
          />
        </section>

        {/* Basic Usage */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Usage Code
          </h2>
          <p className="text-secondary mb-4">
            Start with a simple table. The component provides responsive and
            customizable data tables with striped rows, borders, and styling.
          </p>
          <CodeBlock
            language="tsx"
            code={`import { Table, THead, TBody, TRow, TH, TD } from '@neuctra/ui';

function BasicExample() {
  return (
    <Table striped bordered>
      <THead>
        <TRow>
          <TH>Name</TH>
          <TH>Email</TH>
        </TRow>
      </THead>
      <TBody>
        <TRow>
          <TD>John Doe</TD>
          <TD>john@example.com</TD>
        </TRow>
        <TRow>
          <TD>Jane Smith</TD>
          <TD>jane@example.com</TD>
        </TRow>
      </TBody>
    </Table>
  );
}`}
          />
        </section>

        {/* Basic Example */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Example
          </h2>
          <CodePreviewBlock
            language="tsx"
            code={`<Table>
  <THead>
    <TRow>
      <TH>Name</TH>
      <TH>Email</TH>
    </TRow>
  </THead>
  <TBody>
    <TRow>
      <TD>John</TD>
      <TD>john@example.com</TD>
    </TRow>
  </TBody>
</Table>`}
            previewContent={
              <Table striped bordered>
                <THead>
                  <TRow>
                    <TH>Name</TH>
                    <TH>Email</TH>
                  </TRow>
                </THead>

                <TBody>
                  <TRow>
                    <TD>John</TD>
                    <TD>john@example.com</TD>
                  </TRow>

                  <TRow>
                    <TD>Ali Khan</TD>
                    <TD>ali@example.com</TD>
                  </TRow>

                  <TRow>
                    <TD>Ahmed Raza</TD>
                    <TD>ahmed@example.com</TD>
                  </TRow>
                </TBody>
              </Table>
            }
          />
        </section>

        {/* Responsive Example */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Responsive Table
          </h2>
          <CodePreviewBlock
            language="tsx"
            code={`<Table responsive>
  {/* content */}
</Table>`}
            previewContent={
              <Table responsive>
                <THead>
                  <TRow>
                    <TH>Product</TH>
                    <TH>Category</TH>
                    <TH>Price</TH>
                    <TH>Stock</TH>
                    <TH>Status</TH>
                    <TH>Rating</TH>
                  </TRow>
                </THead>

                <TBody>
                  <TRow>
                    <TD>MacBook Pro</TD>
                    <TD>Laptop</TD>
                    <TD>$2000</TD>
                    <TD>12</TD>
                    <TD>Available</TD>
                    <TD>4.8</TD>
                  </TRow>

                  <TRow>
                    <TD>iPhone 15</TD>
                    <TD>Mobile</TD>
                    <TD>$1200</TD>
                    <TD>30</TD>
                    <TD>Available</TD>
                    <TD>4.7</TD>
                  </TRow>

                  <TRow>
                    <TD>AirPods Pro</TD>
                    <TD>Accessories</TD>
                    <TD>$250</TD>
                    <TD>50</TD>
                    <TD>In Stock</TD>
                    <TD>4.6</TD>
                  </TRow>

                  <TRow>
                    <TD>iPad Air</TD>
                    <TD>Tablet</TD>
                    <TD>$900</TD>
                    <TD>8</TD>
                    <TD>Limited</TD>
                    <TD>4.5</TD>
                  </TRow>
                </TBody>
              </Table>
            }
          />
        </section>

        {/* Custom Styling */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Custom Styling
          </h2>
          <CodePreviewBlock
            language="tsx"
            code={`<Table className="rounded-xl" striped hoverable>
  <THead>
    <TRow>
      <TH className="text-primary">Name</TH>
      <TH className="text-primary">Role</TH>
      <TH className="text-primary">Status</TH>
    </TRow>
  </THead>
  <TBody>
    <TRow>
      <TD className="font-semibold">Sarah</TD>
      <TD>Developer</TD>
      <TD>Active</TD>
    </TRow>
    <TRow>
      <TD className="font-semibold">Mike</TD>
      <TD>Designer</TD>
      <TD>Active</TD>
    </TRow>
  </TBody>
</Table>`}
            previewContent={
              <Table className="rounded-xl" striped hoverable>
                <THead>
                  <TRow>
                    <TH className="text-primary">Name</TH>
                    <TH className="text-primary">Role</TH>
                    <TH className="text-primary">Status</TH>
                  </TRow>
                </THead>
                <TBody>
                  <TRow>
                    <TD className="font-semibold">Sarah</TD>
                    <TD>Developer</TD>
                    <TD>Active</TD>
                  </TRow>
                  <TRow>
                    <TD className="font-semibold">Mike</TD>
                    <TD>Designer</TD>
                    <TD>Active</TD>
                  </TRow>
                </TBody>
              </Table>
            }
          />
        </section>

        {/* Table Component Props */}
        <section>
          <h3 className="text-xl font-semibold mb-3 text-foreground">
            Props Reference
          </h3>

          <div className="space-y-8">
            <div>
              <h4 className="text-lg font-semibold mb-2 text-foreground">Table</h4>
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
                      <td className="p-3">columns / data</td>
                      <td className="p-3">&#123; key, header, cell?, sortable?, align? &#125;[] / object[]</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Data mode (former DataTable): renders rows from data. Adds getRowId, sort, onSort, selectable, selectedIds, onSelectedIdsChange, pagination, loading, emptyState, caption.</td>
                    </tr>
                    <tr>
                      <td className="p-3">responsive</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">true</td>
                      <td className="p-3">
                        Enable horizontal scrolling on narrow screens.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">striped</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">false</td>
                      <td className="p-3">
                        Alternate row backgrounds in the body.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">hoverable</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">true</td>
                      <td className="p-3">
                        Apply hover state styling to rows.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">bordered</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">false</td>
                      <td className="p-3">Add row border separators.</td>
                    </tr>
                    <tr>
                      <td className="p-3">dense</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">false</td>
                      <td className="p-3">
                        Use smaller cell padding for compact layouts.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">className</td>
                      <td className="p-3">string</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom wrapper container classes.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">style</td>
                      <td className="p-3">CSSProperties</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Custom wrapper inline styles.</td>
                    </tr>
                    <tr>
                      <td className="p-3">tableClassName</td>
                      <td className="p-3">string</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom class for the inner <code>table</code> element.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">tableStyle</td>
                      <td className="p-3">CSSProperties</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom inline styles for the inner <code>table</code>{" "}
                        element.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-2 text-foreground">THead</h4>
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
                      <td className="p-3">children</td>
                      <td className="p-3">ReactNode</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Header rows and cells.</td>
                    </tr>
                    <tr>
                      <td className="p-3">className</td>
                      <td className="p-3">string</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom class names for the header section.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">style</td>
                      <td className="p-3">CSSProperties</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom inline styles for the header section.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">bordered</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Pass border state into header rows.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-2 text-foreground">TBody</h4>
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
                      <td className="p-3">children</td>
                      <td className="p-3">ReactNode</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Body rows and cells.</td>
                    </tr>
                    <tr>
                      <td className="p-3">className</td>
                      <td className="p-3">string</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom class names for the body section.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">style</td>
                      <td className="p-3">CSSProperties</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom inline styles for the body section.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">striped</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Forward striped state to child rows.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">hoverable</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Forward hoverable state to child rows.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">bordered</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Forward bordered state to child rows.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-2 text-foreground">TRow</h4>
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
                      <td className="p-3">children</td>
                      <td className="p-3">ReactNode</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Row cells and nested content.</td>
                    </tr>
                    <tr>
                      <td className="p-3">className</td>
                      <td className="p-3">string</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Custom class names for the row.</td>
                    </tr>
                    <tr>
                      <td className="p-3">style</td>
                      <td className="p-3">CSSProperties</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom inline styles for the row.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">onClick</td>
                      <td className="p-3">() =&gt; void</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Add a click handler to the row.</td>
                    </tr>
                    <tr>
                      <td className="p-3">striped</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Set striped state on this row.</td>
                    </tr>
                    <tr>
                      <td className="p-3">hoverable</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Enable hover styling for this row.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">bordered</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Show the row border in the row.</td>
                    </tr>
                    <tr>
                      <td className="p-3">index</td>
                      <td className="p-3">number</td>
                      <td className="p-3">0</td>
                      <td className="p-3">
                        Row index used for striped styling.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-2 text-foreground">TH</h4>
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
                      <td className="p-3">children</td>
                      <td className="p-3">ReactNode</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Header cell content.</td>
                    </tr>
                    <tr>
                      <td className="p-3">className</td>
                      <td className="p-3">string</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom classes for the header cell.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">style</td>
                      <td className="p-3">CSSProperties</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom inline styles for the header cell.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">bordered</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Apply bottom border to the header cell.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">dense</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">false</td>
                      <td className="p-3">
                        Reduce cell padding for compact display.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-2 text-foreground">TD</h4>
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
                      <td className="p-3">children</td>
                      <td className="p-3">ReactNode</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Cell content.</td>
                    </tr>
                    <tr>
                      <td className="p-3">className</td>
                      <td className="p-3">string</td>
                      <td className="p-3">-</td>
                      <td className="p-3">Custom classes for the cell.</td>
                    </tr>
                    <tr>
                      <td className="p-3">style</td>
                      <td className="p-3">CSSProperties</td>
                      <td className="p-3">-</td>
                      <td className="p-3">
                        Custom inline styles for the cell.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3">dense</td>
                      <td className="p-3">boolean</td>
                      <td className="p-3">false</td>
                      <td className="p-3">
                        Reduce cell padding for compact display.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Tips */}
        <section>
          <h2 className="text-2xl font-semibold mb-3 text-foreground">Pro Tips</h2>
          <ul className="list-disc list-inside space-y-1 text-secondary">
            <li>
              Use <code>responsive</code> to enable horizontal scrolling on
              small screens.
            </li>
            <li>
              Combine <code>striped</code> and <code>hoverable</code> for
              better readability.
            </li>
            <li>
              Use <code>dense</code> mode to display more data in limited
              space.
            </li>
            <li>
              Override individual cell styles using <code>className</code> on{" "}
              <code>TH</code> and <code>TD</code>.
            </li>
            <li>
              Add row click handlers with <code>onClick</code> on{" "}
              <code>TRow</code> component.
            </li>
            <li>Combine with pagination components for large datasets.</li>
            <li>Keep columns minimal for better UX on small screens.</li>
          </ul>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={tableFaq} />

        {/* Footer */}
        <DocsFooter />
      </div>
    </div>
  );
};

export default TableDocs;
