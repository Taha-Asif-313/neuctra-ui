"use client";

import ModeProps from "@/components/docs/ModeProps";
import listModes from "@/lib/modeProps/List.json";
import { useState } from "react";
import Link from "next/link";
import CodePreviewBlock from "@/components/CodePreviewBlock";
import CodeBlock from "@/components/CodeBlock";
import { List } from "@neuctra/ui";
import {
  Bell,
  Check,
  CreditCard,
  FileText,
  Folder,
  Home,
  LogOut,
  MoreHorizontal,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import DocsFooter from "@/components/DocsFooter";
import ComponentFaq from "@/components/ComponentFaq";
import { buildComponentFaq } from "@/lib/seo/schemas/faqSchema";

// Recomputed locally rather than imported from ./layout.js: layout.js is a
// Server Component module and this page.js is a Client Component - pulling
// a value across that boundary via import would drag the whole server
// module (including its default export) into the client bundle. Both files
// call the same pure function with the same args, so they stay in sync.
const listFaq = buildComponentFaq("List", {
  variants: ["default", "nav", "menu", "card", "ghost"],
  sizes: ["sm", "md", "lg"],
});

const basicItems = [
  { text: "First item" },
  { text: "Second item" },
  {
    text: "Third item",
    subItems: [{ text: "Nested A" }, { text: "Nested B" }],
  },
];

const navItems = [
  {
    id: "home",
    text: "Dashboard",
    description: "Overview and activity",
    icon: <Home size={16} />,
    href: "/dashboard",
    active: true,
    trailing: <span className="text-xs">⌘1</span>,
  },
  {
    id: "team",
    text: "Team",
    description: "Members and roles",
    icon: <Users size={16} />,
    trailing: <span className="text-xs text-foreground">12</span>,
  },
  {
    id: "settings",
    text: "Settings",
    icon: <Settings size={16} />,
    href: "/settings",
  },
];

const menuItems = [
  { text: "New file", icon: <FileText size={15} />, shortcut: "N" },
  { text: "New folder", icon: <Folder size={15} />, shortcut: "F" },
  { separator: true },
  {
    text: "Billing",
    icon: <CreditCard size={15} />,
    trailing: <span className="text-xs text-primary">Pro</span>,
  },
  {
    text: "Security",
    icon: <Shield size={15} />,
    trailing: <MoreHorizontal size={15} />,
  },
  { separator: true },
  { text: "Sign out", icon: <LogOut size={15} />, danger: true },
];

const propRows = [
  ["tree", "boolean", "false", "Accessible tree mode (former TreeView): takes nodes, expandedIds, defaultExpandedIds, onExpandedIdsChange, selectedId, onSelectedChange, showGuides, ariaLabel."],
  ["title", "ReactNode", "-", "Optional heading above the list."],
  ["titleIcon", "ReactNode", "-", "Icon rendered before the title."],
  ["description", "ReactNode", "-", "Supporting text under the title."],
  [
    "items",
    "ListItemType[]",
    "-",
    "Main data source for rows and nested rows.",
  ],
  [
    "type",
    '"unordered" | "ordered" | "inline"',
    '"unordered"',
    "Controls list layout.",
  ],
  [
    "variant",
    '"default" | "nav" | "menu" | "card" | "ghost"',
    '"default"',
    "Changes row styling for content lists, navs, menus, and cards.",
  ],
  ["size", '"sm" | "md" | "lg"', '"md"', "Controls row text scale."],
  [
    "iconVariant",
    '"plain" | "soft" | "solid"',
    "-",
    "Icon style for the title icon and every item icon: plain (icon only), soft (tinted box) or solid (filled box in the theme colour). Danger items use the destructive colour. Not used in tree mode.",
  ],
  [
    "density",
    '"compact" | "normal" | "comfortable"',
    '"normal"',
    "Controls row padding.",
  ],
  [
    "nestedMode",
    '"always" | "collapse"',
    '"collapse"',
    "Controls whether nested items are always visible or collapsible.",
  ],
  [
    "bulletVariant",
    '"dot" | "line" | "number" | "none"',
    '"dot"',
    "Custom marker style when showBullets is enabled.",
  ],
  ["showTree", "boolean", "false", "Shows hierarchy connector lines."],
  [
    "showBullets",
    "boolean",
    "false",
    "Shows custom markers when rows have no icon.",
  ],
  ["showDividers", "boolean", "false", "Adds borders between rows."],
  ["interactive", "boolean", "true", "Enables clickable row behavior."],
  ["fullWidth", "boolean", "true", "Makes the root fill available width."],
  ["disabled", "boolean", "false", "Disables all list items."],
  ["activeItemId", "string | number", "-", "Controlled active item id."],
  [
    "defaultActiveItemId",
    "string | number",
    "-",
    "Initial active item id for uncontrolled usage.",
  ],
  [
    "onActiveChange",
    "(id, item) => void",
    "-",
    "Called when a selectable item is activated.",
  ],
  [
    "expandedIds",
    "Array<string | number>",
    "-",
    "Controlled expanded submenu ids.",
  ],
  [
    "defaultExpandedIds",
    "Array<string | number>",
    "[]",
    "Initial expanded submenu ids for uncontrolled usage.",
  ],
  [
    "onExpandedChange",
    "(ids) => void",
    "-",
    "Called when collapsible submenu state changes.",
  ],
  ["role", "string", "-", "Role applied to the ul/ol element."],
  ["ariaLabel", "string", "-", "Accessible label for the list element."],
  [
    "emptyState",
    "ReactNode",
    '"No items to show."',
    "Rendered when items are empty.",
  ],
  [
    "linkComponent",
    "ElementType",
    '"a"',
    "Custom link component for routers such as Link.",
  ],
  [
    "renderItem",
    "(params) => ReactNode",
    "-",
    "Full custom row renderer with active, expanded, toggle, and select helpers.",
  ],
];

const itemRows = [
  ["id", "string | number", "-", "Stable id for active and expanded state."],
  ["text", "ReactNode", "-", "Primary row label. Legacy-friendly alias."],
  ["label", "ReactNode", "-", "Primary row label alternative."],
  ["description", "ReactNode", "-", "Secondary text under the label."],
  ["icon", "ReactNode", "-", "Leading icon."],
  ["leading", "ReactNode", "-", "Leading custom content. Falls back to icon."],
  ["trailing", "ReactNode", "-", "Trailing custom content."],
  ["badge", "ReactNode", "-", "Small badge beside the row label."],
  ["shortcut", "ReactNode", "-", "Keyboard shortcut hint."],
  ["href", "string", "-", "Renders the item as a link."],
  [
    "target",
    "HTMLAttributeAnchorTarget",
    "-",
    "Anchor target, such as _blank.",
  ],
  ["rel", "string", "auto", "Anchor rel. _blank defaults to noreferrer."],
  ["download", "boolean | string", "-", "Anchor download attribute."],
  ["onClick", "(event, item) => void", "-", "Click handler for the row."],
  ["subItems", "ListItemType[]", "-", "Nested children."],
  ["items", "ListItemType[]", "-", "Nested children alias."],
  ["expanded", "boolean", "-", "Per-item controlled expanded state."],
  ["defaultExpanded", "boolean", "-", "Initial expanded state for the item."],
  [
    "collapsible",
    "boolean",
    "true in collapse mode",
    "Controls the submenu chevron behavior.",
  ],
  ["active", "boolean", "false", "Marks the item active."],
  ["disabled", "boolean", "false", "Disables the item."],
  ["danger", "boolean", "false", "Applies destructive styling."],
  ["separator", "boolean", "false", "Renders a divider row."],
  ["hidden", "boolean", "false", "Excludes the item from rendering."],
  ["title", "string", "-", "Native title attribute."],
  ["ariaLabel", "string", "-", "Accessible label for the row."],
  ["role", "string", "-", "Role applied to the li element."],
  [
    "className / style",
    "string / CSSProperties",
    "-",
    "Per-item wrapper customization.",
  ],
  [
    "contentClassName / contentStyle",
    "string / CSSProperties",
    "-",
    "Per-item clickable/content row customization.",
  ],
  [
    "iconClassName / iconStyle",
    "string / CSSProperties",
    "-",
    "Per-item icon override, merged with the list's iconClassName/iconStyle.",
  ],
  [
    "iconVariant",
    '"plain" | "soft" | "solid"',
    "-",
    "Icon style for this row; overrides the list's iconVariant.",
  ],
  [
    "textClassName / textStyle",
    "string / CSSProperties",
    "-",
    "Per-item label override, merged with the list's textClassName/textStyle.",
  ],
  [
    "descriptionClassName / descriptionStyle",
    "string / CSSProperties",
    "-",
    "Per-item description text override.",
  ],
  [
    "badgeClassName / badgeStyle",
    "string / CSSProperties",
    "-",
    "Per-item badge override, merged with the list's badgeClassName/badgeStyle.",
  ],
  [
    "subListClassName / subListStyle",
    "string / CSSProperties",
    "-",
    "Per-item nested <ul> override, merged with the list's subListClassName/subListStyle.",
  ],
];

const styleRows = [
  ["className", "style", "Root wrapper."],
  ["headerClassName", "headerStyle", "Title and description wrapper."],
  ["listClassName", "listStyle", "ul/ol element."],
  ["itemClassName", "itemStyle", "li wrapper."],
  [
    "itemContentClassName",
    "itemContentStyle",
    "Clickable row/content wrapper.",
  ],
  ["titleClassName", "titleStyle", "List heading."],
  ["descriptionClassName", "descriptionStyle", "List heading description."],
  ["bulletClassName", "bulletStyle", "Custom bullet marker."],
  ["textClassName", "textStyle", "Item label text."],
  ["iconClassName", "iconStyle", "Title and item icons."],
  ["badgeClassName", "badgeStyle", "Item badge."],
  ["shortcutClassName", "shortcutStyle", "Shortcut kbd element."],
  ["trailingClassName", "trailingStyle", "Trailing item content."],
  ["subListClassName", "subListStyle", "Nested ul element."],
  ["separatorClassName", "separatorStyle", "Separator row."],
  ["chevronClassName", "-", "Expand/collapse chevron icon."],
  ["externalIconClassName", "-", "External-link icon on href items."],
  ["emptyStateClassName", "-", "Empty state message container."],
];

const PropTable = ({
  rows,
  columns = ["Prop", "Type", "Default", "Description"],
}) => (
  <div className="border border-border rounded-xl overflow-x-auto">
    <table className="w-full min-w-[560px] text-sm">
      <thead className="bg-card text-foreground">
        <tr>
          {columns.map((column) => (
            <th key={column} className="text-left p-3">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border text-secondary">
        {rows.map((row) => (
          <tr key={row.join("-")}>
            {row.map((cell, index) => (
              <td key={`${row[0]}-${index}`} className="p-3">
                {index === 0 ? <code>{cell}</code> : cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const fileTree = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "app", label: "App.jsx" },
      {
        id: "components",
        label: "components",
        children: [{ id: "button", label: "Button.jsx" }],
      },
    ],
  },
  { id: "readme", label: "README.md" },
];

const TreeModeDemo = () => {
  const [selected, setSelected] = useState("app");
  return (
    <div className="w-full max-w-xs">
      <List
        tree
        ariaLabel="Project files"
        nodes={fileTree}
        defaultExpandedIds={["src"]}
        selectedId={selected}
        onSelectedChange={setSelected}
      />
    </div>
  );
};

const ListDocs = () => {
  return (
    <div className="font-primary min-h-screen">
      <div className="space-y-10">
        <header>
          <h1 className="text-4xl font-extrabold mb-3 text-foreground">
            List Component
          </h1>

          <p className="text-sm leading-relaxed text-foreground">
            The <span className="text-primary font-semibold">List</span>{" "}
            component is a flexible UI primitive for simple lists, icon lists,
            drawer navigation, dropdown menus, nested submenus, and tree-style
            structures. Items can render as static content, buttons, or links,
            with optional leading and trailing content.
          </p>

          <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
            Use <code>variant</code>, <code>density</code>, and{" "}
            <code>size</code> for visual tone, <code>href</code> or{" "}
            <code>onClick</code> for actions, and <code>subItems</code> with{" "}
            <code>defaultExpandedIds</code> for submenu-style navigation.
            Bullets are off by default so lists drop cleanly into drawers,
            sidebars, and menus.
          </p>
        </header>

        <section>
          <h2 className="text-2xl font-semibold mb-2 text-foreground">
            Import Component From Library
          </h2>
          <CodeBlock code={`import { List } from "@neuctra/ui";`} />
        </section>

        {/* Modes */}
        <section id="modes" aria-labelledby="List-modes">
          <h2
            id="List-modes"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Modes
          </h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
            Set <code>tree</code> to render an accessible tree view from <code>nodes</code>, with roving focus, type-ahead and arrow-key expand and collapse. It then takes TreeView&apos;s props.
          </p>

          <h3 className="text-lg font-semibold mb-2 text-foreground">
            tree
          </h3>
          <p className="text-sm text-muted-foreground mb-3 max-w-3xl">
            Use tree mode for deep hierarchies people move through with the keyboard, such as file browsers or category pickers. For a simple nested menu, keep using <code>subItems</code>.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`const nodes = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "app", label: "App.jsx" },
      { id: "components", label: "components", children: [{ id: "button", label: "Button.jsx" }] },
    ],
  },
  { id: "readme", label: "README.md" },
];
const [selected, setSelected] = useState("app");

<List
  tree
  ariaLabel="Project files"
  nodes={nodes}
  defaultExpandedIds={["src"]}
  selectedId={selected}
  onSelectedChange={setSelected}
/>`}
            previewContent={
              <div className="flex w-full py-4">
                <TreeModeDemo />
              </div>
            }
          />
          <p className="text-sm text-muted-foreground mt-2 mb-8">
            Replaces{" "}
            <Link href="/docs/tree-view" className="text-primary font-medium underline">
              TreeView
            </Link>
            .
          </p>
          <ModeProps component="List" modes={listModes} />
        </section>

        {/* Icon styles */}
        <section id="icon-styles" aria-labelledby="List-icon-styles">
          <h2
            id="List-icon-styles"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Icon styles
          </h2>
          <p className="text-sm text-muted-foreground mb-4 max-w-3xl">
            New in 1.1.6. iconVariant draws every item icon plain, in a soft tinted box or in a solid box filled with the theme colour. An item&apos;s own iconVariant overrides the list&apos;s.
          </p>
          <CodePreviewBlock
            language="jsx"
            code={`const items = [
  { text: "Dashboard", icon: <Home size={16} /> },
  { text: "Team", icon: <Users size={16} /> },
  { text: "Settings", icon: <Settings size={16} /> },
];

<List iconVariant="plain" items={items} />
<List iconVariant="soft" items={items} />
<List iconVariant="solid" items={items} />`}
            previewContent={
              <div className="grid w-full gap-6 py-4 sm:grid-cols-3">
                {["plain", "soft", "solid"].map((iconVariant) => (
                  <List
                    key={iconVariant}
                    iconVariant={iconVariant}
                    items={[
                      { text: "Dashboard", icon: <Home size={16} /> },
                      { text: "Team", icon: <Users size={16} /> },
                      { text: "Settings", icon: <Settings size={16} /> },
                    ]}
                  />
                ))}
              </div>
            }
          />
        </section>

        {/* Dot syntax */}
        <section id="dot-syntax" aria-labelledby="List-dot-syntax">
          <h2
            id="List-dot-syntax"
            className="text-xl sm:text-2xl font-semibold mb-2 text-foreground"
          >
            Dot syntax
          </h2>
          <p className="text-sm text-muted-foreground mb-4 max-w-3xl">
            A single row is also available as <code>List.Item</code>, for rows you place yourself. The named export <code>ListItem</code> still works and is the same component.
          </p>
          <CodeBlock
            language="jsx"
            code={`import { List } from "@neuctra/ui";

<ul>
  <List.Item text="Profile" description="Name, photo and bio" href="/settings/profile" />
  <List.Item text="Billing" badge="Pro" href="/settings/billing" />
</ul>`}
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Usage Code
          </h2>
          <p className="text-secondary mb-4">
            Start with a normal content list. Static rows render as content,
            while rows with links, clicks, or children become interactive.
          </p>
          <CodeBlock
            language="jsx"
            code={`import { List } from "@neuctra/ui";

function BasicExample() {
  const items = [
    { text: "First item" },
    { text: "Second item" },
    {
      text: "Third item",
      subItems: [
        { text: "Nested A" },
        { text: "Nested B" }
      ]
    }
  ];

  return <List items={items} />;
}`}
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Basic Example
          </h2>

          <CodePreviewBlock
            language="jsx"
            code={`<List
  items={[
    { text: "First item" },
    { text: "Second item" },
    {
      text: "Third item",
      subItems: [
        { text: "Nested A" },
        { text: "Nested B" }
      ]
    }
  ]}
/>`}
            previewContent={<List items={basicItems} />}
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Navigation Drawer
          </h2>

          <CodePreviewBlock
            language="jsx"
            code={`<List
  title="Workspace"
  description="Drawer friendly navigation"
  variant="nav"
  density="comfortable"
  defaultExpandedIds={["team"]}
  items={[
    {
      id: "home",
      text: "Dashboard",
      description: "Overview and activity",
      icon: <Home size={16} />,
      href: "/dashboard",
      active: true,
      trailing: "⌘1",
    },
    {
      id: "team",
      text: "Team",
      icon: <Users size={16} />,
      trailing: "12",
    },
  ]}
/>`}
            previewContent={
              <div className="max-w-sm">
                <List
                  title="Workspace"
                  description="Drawer friendly navigation"
                  variant="nav"
                  density="comfortable"
                  defaultExpandedIds={["team"]}
                  items={navItems}
                />
              </div>
            }
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Dropdown Menu List
          </h2>

          <CodePreviewBlock
            language="jsx"
            code={`<List
  variant="menu"
  density="compact"
  items={[
    { text: "New file", icon: <FileText size={15} />, shortcut: "N" },
    { text: "New folder", icon: <Folder size={15} />, shortcut: "F" },
    { separator: true },
    { text: "Billing", icon: <CreditCard size={15} />, trailing: "Pro" },
    { text: "Security", icon: <Shield size={15} />, trailing: <MoreHorizontal size={15} /> },
    { separator: true },
    { text: "Sign out", icon: <LogOut size={15} />, danger: true },
  ]}
/>`}
            previewContent={
              <div className="max-w-xs">
                <List variant="menu" density="compact" items={menuItems} />
              </div>
            }
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            List Types And Markers
          </h2>

          <div className="space-y-6">
            <CodePreviewBlock
              language="jsx"
              code={`<List
  title="Inline Navigation"
  type="inline"
  variant="ghost"
  items={[
    { text: "Home", href: "/" },
    { text: "About", href: "/about" },
    { text: "Contact", href: "/contact" },
  ]}
/>`}
              previewContent={
                <List
                  title="Inline Navigation"
                  type="inline"
                  variant="ghost"
                  items={[
                    { text: "Home", href: "/" },
                    { text: "About", href: "/about" },
                    { text: "Contact", href: "/contact" },
                  ]}
                />
              }
            />

            <CodePreviewBlock
              language="jsx"
              code={`<List
  title="Setup Steps"
  showBullets
  bulletVariant="number"
  items={[
    { text: "Install dependencies" },
    { text: "Configure project" },
    { text: "Run application" },
  ]}
/>`}
              previewContent={
                <List
                  title="Setup Steps"
                  showBullets
                  bulletVariant="number"
                  items={[
                    { text: "Install dependencies" },
                    { text: "Configure project" },
                    { text: "Run application" },
                  ]}
                />
              }
            />
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Cards And Icon Lists
          </h2>

          <CodePreviewBlock
            language="jsx"
            code={`<List
  variant="card"
  size="lg"
  density="comfortable"
  items={[
    {
      text: "Notifications",
      description: "User alerts and product updates",
      icon: <Bell size={18} />,
      trailing: "Live",
    },
    {
      text: "Security",
      description: "Audit logs, permissions, and sessions",
      icon: <Shield size={18} />,
      trailing: <MoreHorizontal size={16} />,
    },
  ]}
/>`}
            previewContent={
              <List
                variant="card"
                size="lg"
                density="comfortable"
                items={[
                  {
                    text: "Notifications",
                    description: "User alerts and product updates",
                    icon: <Bell size={18} />,
                    trailing: (
                      <span className="text-xs text-primary">Live</span>
                    ),
                  },
                  {
                    text: "Security",
                    description: "Audit logs, permissions, and sessions",
                    icon: <Shield size={18} />,
                    trailing: <MoreHorizontal size={16} />,
                  },
                ]}
              />
            }
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Tree View
          </h2>

          <CodePreviewBlock
            language="jsx"
            code={`<List
  showTree
  nestedMode="always"
  items={[
    {
      text: "Project",
      subItems: [
        { text: "src" },
        { text: "package.json" },
      ],
    },
  ]}
/>`}
            previewContent={
              <List items={basicItems} showTree nestedMode="always" />
            }
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Item Structure
          </h2>

          <p className="text-sm text-secondary mb-3 leading-relaxed">
            Each item supports static content, link rows, button rows,
            separators, metadata, and nested submenus.
          </p>

          <CodeBlock
            language="tsx"
            code={`type ListItemType = {
  id?: string | number;
  text?: ReactNode;
  label?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  badge?: ReactNode;
  shortcut?: ReactNode;

  href?: string;
  target?: React.HTMLAttributeAnchorTarget;
  onClick?: (event, item) => void;

  subItems?: ListItemType[];
  items?: ListItemType[];
  active?: boolean;
  disabled?: boolean;
  danger?: boolean;
  separator?: boolean;
  hidden?: boolean;
};`}
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            List Props
          </h2>
          <PropTable rows={propRows} />
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            ListItemType Props
          </h2>
          <PropTable rows={itemRows} />
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            Styling Hooks
          </h2>
          <PropTable
            columns={["Class Prop", "Style Prop", "Target"]}
            rows={styleRows}
          />
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-4">
            Common Mistakes
          </h2>

          <div className="space-y-4 text-sm text-secondary">
            <div className="flex gap-2 text-red-500">
              <X size={16} />
              <div>
                <code>{'<List primaryColor="#f00" />'}</code>
                <p className="text-xs text-muted-foreground">
                  This prop does not exist. Use semantic theme classes or the
                  class/style hooks.
                </p>
              </div>
            </div>

            <div className="flex gap-2 text-red-500">
              <X size={16} />
              <div>
                <code>{"{ text: 'Team', subItems: [...] }"}</code>
                <p className="text-xs text-muted-foreground">
                  In collapse mode, nested items start collapsed unless you
                  use <code>defaultExpanded</code>,{" "}
                  <code>defaultExpandedIds</code>, or{" "}
                  <code>nestedMode="always"</code>.
                </p>
              </div>
            </div>

            <div className="flex gap-2 text-green-500">
              <Check size={16} />
              <div>
                <code>
                  {'<List variant="nav" defaultExpandedIds={["team"]} />'}
                </code>
                <p className="text-xs text-muted-foreground">
                  Use stable item ids for active and expanded navigation
                  state.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-foreground mb-3">Pro Tips</h2>

          <ul className="list-disc list-inside text-secondary space-y-2">
            <li>
              Use <code>variant="nav"</code> inside drawers and sidebars.
            </li>
            <li>
              Use <code>variant="menu"</code> with{" "}
              <code>density="compact"</code> for dropdown menus.
            </li>
            <li>
              Prefer stable <code>id</code> values when using active or
              expanded state.
            </li>
            <li>
              Pass a router <code>Link</code> through{" "}
              <code>linkComponent</code> when using client-side navigation.
            </li>
            <li>
              Use <code>renderItem</code> only when class and item props are
              not enough.
            </li>
          </ul>
        </section>

        {/* FAQ */}
        <ComponentFaq qa={listFaq} />

        {/* Footer */}
        <DocsFooter />
      </div>
    </div>
  );
};

export default ListDocs;
