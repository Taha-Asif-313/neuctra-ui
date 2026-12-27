# @neuctra/ui-mcp

Give your AI coding assistant accurate, ready-to-use knowledge of [`@neuctra/ui`](https://www.npmjs.com/package/@neuctra/ui). The Neuctra UI MCP server helps an assistant set up a project, plan pages, find components with their real props, apply Neuctra design rules, and follow framework-specific SEO guidance.

## What you can do

- Set up Neuctra UI in a React project with the guided setup tool.
- Plan a website, dashboard, store or app from a catalogue of ready-made sections with `neuctra-ui-design-plan`, then build it with `neuctra-ui-design`.
- Find the right prebuilt component from a natural-language description and get its exact import, props, and example.
- Retrieve Neuctra UI theme tokens and design rules.
- Get SEO, AEO, and GEO rules with implementation guidance for your framework.
- Design landing pages that feel authored rather than AI-generated, with animated diagrams, scroll-driven workflows, and working source code.

## Install and connect

You do not need to install this package into your app. Add it as an MCP server in your AI coding client; the client runs it with `npx`.

### Claude Code

```bash
claude mcp add neuctra-ui -- npx -y @neuctra/ui-mcp
```

### Cursor

Add this server to your project’s `.cursor/mcp.json` (create the file if needed):

```json
{
  "mcpServers": {
    "neuctra-ui": {
      "command": "npx",
      "args": ["-y", "@neuctra/ui-mcp"]
    }
  }
}
```

### Other MCP clients

Add a server with command `npx` and arguments `-y`, `@neuctra/ui-mcp`. If your client uses JSON configuration, the server entry is:

```json
{
  "command": "npx",
  "args": ["-y", "@neuctra/ui-mcp"]
}
```

Restart or reload your AI client after changing its MCP settings. On first launch, `npx` downloads the package from npm.

## Recommended workflow

1. Ask your assistant to analyze the current project with `neuctra-ui-setup`. Analyze now reports the detected framework, whether Neuctra UI is installed, its declared version, and likely theme files.
2. Use `neuctra-ui-design-plan`. It asks the questions first, then gives your assistant the section catalogue to write a full design plan from. Approve or change that plan.
3. Build it with `neuctra-ui-design`: `output: "plan"` for a page's rules, components and effects, then `sections` with the ids from the plan for their code. The default `sourcePolicy: "neuctra-first"` keeps Neuctra UI as the default source while allowing narrowly scoped fallbacks for returned gaps.
4. Use `output: "code"` when you want a starting JSX skeleton with verified imports, followed by `validate-ui-code` on the generated code. Fix reported errors before presenting the result.
5. If you only need the page recipe, use `neuctra-ui-design` with `output: "plan"`. If you only need component discovery, use `get-neuctra-ui-component`.
6. Use `neuctra-ui-setup` with `action: "theme"` and `get_design_rules` for theme tokens and broader design topics. Component-level composition and usage rules already come with every component search result.
7. For public pages, use `neuctra-ui-seo-setup` with the project’s framework so the assistant can apply the right SEO steps.

The assistant writes the final application code. `output: "code"` supplies a scaffold, not a production-complete page; the design brief, contract, and validator are guardrails for accuracy and consistency.

## Available tools

### `neuctra-ui-setup`

One tool that sets up everything a Neuctra UI project needs: framework, packages, theme, website type, utilities, effects and project SEO. It replaces `neuctra-ui-theme-setup`.

- First call with `action: "analyze"` to detect the existing framework, project state, `hasNeuctraUi`, `neuctraUiVersion`, and likely `themeFiles`.
- `action: "theme"` returns the semantic theme tokens, Tailwind mappings and theme guidance without touching the project. Use the tokens (such as `bg-primary` and `text-foreground`) so components work in light and dark mode.
- Then call with `action: "setup"` and choose `setupMode: "cli"` or `"manual"`. On a fresh setup it asks, one `needsInput` at a time:
  - `siteType`: the same 9 website types as `neuctra-ui-design`. Classic sites get no effects layer; content sites get `@tailwindcss/typography`; the type also picks the JSON-LD organization type.
  - `seo`: `none`, `basic` (site config, title template, description, canonical, robots and sitemap) or `pro` (basic plus Open Graph, Twitter, web manifest and site-wide JSON-LD), with `siteName`, `siteDescription` and optional `siteUrl`. Existing files are never overwritten; custom layout metadata gets a merge note instead. Page-level SEO and audits stay in `neuctra-ui-seo-setup`.
- Every setup adds utilities: the import alias, `cn()` (clsx + tailwind-merge) and `motion`.
- Choices are saved in `neuctra.config.json`, so re-running setup (for example after `npx shadcn add`) never asks again.
- Supported setup frameworks: `nextjs`, `vite`, `remix`, and `react-router`.
- If no framework is specified, Next.js App Router with JavaScript, Tailwind, and static export is the recommended default.
- Existing matching projects are initialized in place. Replacing or clearing files requires explicit confirmation.
- CLI setup runs `npx @neuctra/ui-cli@latest init` and installs `lucide-react`.

Example analyze request:

```json
{
  "action": "analyze"
}
```

Example setup request after selecting Next.js and CLI setup:

```json
{
  "action": "setup",
  "framework": "nextjs",
  "setupMode": "cli",
  "siteType": "services",
  "seo": "pro",
  "siteName": "Northside Plumbing",
  "siteDescription": "Emergency and planned plumbing across North London.",
  "siteUrl": "https://northsideplumbing.example"
}
```

### `neuctra-ui-design-plan`

Call it first for any new website, page or app screen. It replaces `neuctra-ui-sections`.

1. It asks the questions described under `neuctra-ui-design`: context, website type, then the design details.
2. With the answers it returns the full catalogue, read live from https://ui.neuctra.com/ai-catalog.json (`data/ai-catalog.json` is the offline fallback): every block, template and layout on ui.neuctra.com with its id and when to use it, plus the sections wired to Neuctra Authix or Neuctra Finance. It also returns the steps and the format for a complete design plan.
3. The assistant writes the plan (pages, section ids, why each is there, real content) and shows it to you for approval.

```json
{ "request": "A website for a neighbourhood bakery that takes orders" }
```

Then `neuctra-ui-design` builds it:

```json
{ "sections": ["order-header", "order-hero", "food-menu", "authix-app-header", "footer-hours"] }
```

This returns each section's code in the plan's order. Blocks, templates and layouts are read from ui.neuctra.com on every call, so it needs an internet connection. Answers over about 60,000 characters are split: `remaining` lists the ids to ask for next. Pro sections come back as `locked` without a Pro API key.

A section added or changed on the site needs no MCP release: deploying the site is enough, and running servers pick it up within about 5 minutes. `npm run sync-catalog` refreshes the offline copy (publishing runs it too); `npm test` fails when it is old.

#### Adding a wired section

1. Make a folder `sections/<kebab-case-id>/`.
2. Add the code (`.jsx`/`.js`; relative imports between them are fine) and a `section.json`:

   ```json
   {
     "name": "Pricing with plan toggle",
     "category": "pricing",
     "backend": null,
     "description": "What it shows and does.",
     "bestFor": ["pricing", "saas", "plans"],
     "packages": ["lucide-react"],
     "env": {},
     "setup": [],
     "adapt": "What to change for each product.",
     "props": {}
   }
   ```

   `category` is one of hero, navigation, features, pricing, social-proof, cta, faq, footer, auth, account, billing, dashboard, commerce, content, contact. `backend` is `authix`, `finance` or `null`.
3. Run `npm run sync-sections`. It fails if the metadata is incomplete, if an import is not shipped or listed in `packages`, or if `validate-ui-code` reports an error. Otherwise it writes `data/sections.json`.

`npm test` and `prepublishOnly` run the sync too, so the published package always has every section.

### `neuctra-ui-design`

Builds the design: section code for the ids in your design plan (`sections`), or the brief for one page. It replaces `neuctra-ui-design-from-prompt` and `neuctra-ui-landing-design`.

The first call returns open context questions: what is being built and for whom, the offer, why customers choose it, the pages needed, existing assets (logo, colours, photos, copy) and reference sites. Pass the answers as `preferences.context` (`summary` is required) on every later call; the copy, suggestions and image prompts are written from it. The second call returns a single question, the website type: product landing page, services website, business landing page, WordPress-style content site, classic (traditional, not modern) design, e-commerce store, e-commerce product landing page, web app or dashboard, or something custom. Pass the answer as `preferences.siteType`. The next call asks about style, animation, visuals, the main action, the audience and brand colour. Visuals can be `placeholders`, `diagrams` (animated workflow diagrams from Neuctra UI components and Framer Motion, with Aceternity UI or React Bits effects), `mix` or `own`; with placeholders or a mix, the next call asks whether the user wants image-generation prompts (`preferences.imagePrompts`). With all answers in `preferences` (or `skipQuestions: true` when the user says to just build it), it:

1. resolves the UX/design rules relevant to the prompt
2. uses those rules plus the prompt to select the best real-world page layout
3. retrieves the real `@neuctra/ui` components and their usage guidance
4. returns the page-builder design brief with variants, motion, and SEO context
5. attaches an `implementationContract`, explicit `neuctraGaps`, and an optional code skeleton
6. for landing-style sites, adds a `landingPlan` (see below); classic sites get a note to stay plain instead
7. on non-app pages with `preferences.visuals`, adds `visuals`: each image's path in `public/assets/`, size, alt guidance and (with `imagePrompts`) a generation prompt built from the context, style and brand colour; the sections to build as animated diagrams and their signatures; and `tellUser`, the note telling the user where to put each file. Slots render a themed placeholder (the `LazyImage.jsx` foundation file, `fallbackLabel="Add public/assets/<file>"`), so added images appear without code changes

```json
{
  "request": "Build a responsive dashboard with a confirmation modal for deleting records",
  "framework": "auto",
  "detail": "full",
  "limit": 24,
  "guidance": "lean",
  "sourcePolicy": "neuctra-first",
  "output": "code",
  "projectContext": {
    "framework": "nextjs",
    "neuctraUiVersion": "1.1.7"
  }
}
```

The response is ordered as `uxRules` → `layout` → `components` → `designUi`, followed by `implementationContract`, `neuctraGaps`, and optional `codeSkeleton`.

`sourcePolicy` controls how strict the Neuctra priority is:

- `neuctra-first` (default): use Neuctra for everything it covers; fill only explicit gaps with scoped fallbacks.
- `neuctra-only`: forbid other UI libraries and raw control replacements; unsupported needs remain reported gaps.
- `universal`: allow any UI source, but still prefer Neuctra when it has an equivalent component.

`output` controls response size:

- `brief` (default): full design brief and contract.
- `code`: adds a starting JSX skeleton using the returned verified imports.
- `minimal`: compact routing view with rule numbers, layout ID, component names, variants, and contract.

Leave `pageType: "auto"` unless you need to force a specific layout. Use `detail: "full"` when you need every prop and example; the default summaries are cheaper.

#### Landing plan and section code

For product, services, business and e-commerce product landing pages, `neuctra-ui-design` also returns `landingPlan`, so the page does not look AI-generated or like other pages. It holds the landing design rules, common signs of generic AI design, known motion pitfalls, and a **brief** for that product:

- **Archetype:** the order of the story, such as *From mess to fixed*, *Follow the work*, *Show the terminal*, or *Help them decide*. There are seven.
- **Direction:** one choice on each of four axes: composition, type, motion personality, and surface.
- **Plan:** a section for each slot in the archetype, with two alternatives each.
- **usedIds:** every id the brief used.

```json
{
  "request": "An open-source API testing tool for backend developers."
}
```

To get a different page shape, pass the `usedIds` from earlier pages as `avoid`, or raise `variation`:

```json
{
  "request": "An open-source API testing tool for backend developers.",
  "avoid": ["developer-first", "terminal-hero", "sideways-pipeline"],
  "variation": 1
}
```

Then call `neuctra-ui-design` again with the signatures you want (no request needed). Coded signatures return their source; recipe signatures return build steps. Both come with the Framer Motion techniques they use, as snippets with caveats, plus the shared motion code and CSS. Set `includeFoundation` to `false` if the project already has the shared code. Use `techniques` on its own to get any technique by id.

```json
{
  "signatures": ["scroll-flowchart", "before-after-wipe"],
  "techniques": ["motion-along-path"]
}
```

The catalog has 29 signatures, 18 with code. They include a drawn workflow with parallel branches, a stacking deck, a fly-in product hero, a before-and-after wipe, self-running feature tabs, a kinetic headline, a live bento grid, and a terminal replay. The technique library has 18 entries, such as scroll-drawn paths, sticky stacks, horizontal tracks, clip-path wipes, layout morphs, travel along a path, and scroll-velocity effects.

The code is a reference, not a template. Follow the `remixRules` so that the page follows your product's own story. Application screens get the page plan without a landing plan.

#### Lighter page plan: `output: "plan"`

`neuctra-ui-design` with `output: "plan"` replaces the old `neuctra-ui-page-builder` tool. It asks the same questions, then infers a page type, selects a matching layout recipe, and combines it with relevant Neuctra UI component specs, design rules, and framework-aware SEO guidance.

Supported page recipes include tool pages, blog pages, dashboards, landing pages, forms, authentication, settings, data tables, ecommerce, documentation, and custom pages.

```json
{
  "request": "Build an online image compressor with upload, preview, and download steps.",
  "pageType": "auto",
  "framework": "auto",
  "output": "plan"
}
```

Use `pageType: "auto"` to infer the closest specific layout from the request, or choose any layout ID from the grouped catalog in `data/layouts.json`. The catalog covers marketing, SaaS applications, e-commerce, publishing, support, portfolios, communities, events, forms, and system pages. Use `framework: "auto"` to have the assistant identify the project framework, or provide a framework such as `nextjs-app`, `react-vite`, `react-router`, or `remix`.

### `validate-ui-code`

Check generated code against the Neuctra-first contract. The tool is universal: the same checks are errors in `neuctra-only`, warnings in `neuctra-first`, and informational in `universal`.

```json
{
  "code": "import { Button } from '@neuctra/ui/button';\nexport default function Page() { return <Button>Go</Button> }",
  "sourcePolicy": "neuctra-first",
  "fileName": "app/page.tsx"
}
```

It reports:

- foreign UI library imports
- raw `button`, `input`, `select`, `textarea`, `table`, and `dialog` usage
- unknown Neuctra props
- Neuctra components used without a matching import
- composition problems such as `Modal` without `Modal.Body`
- deprecated components (a warning that names the replacement, for example `Switch` → `<Checkbox appearance="switch">`)
- hardcoded hex or Tailwind palette colors
- missing loading/empty/error state markers
- PageSpeed mistakes, with `category: "pagespeed"` and the same severity under every policy: React state set from a timer or `requestAnimationFrame` (error), WebGL/canvas with no visibility or interaction gate (error), ungated infinite Framer Motion loops, PNG/JPG and unsized images, analytics loaded during page load, and more than five font weights
- a 0–100 score, `passed`, and `nextAction`

Every `neuctra-ui-design` plan also returns `pageSpeed`: the target (Lighthouse mobile 90+, desktop 95+, accessibility/best practices/SEO 100) and the rules that keep effects from costing those scores. Run `npm test` to check the PageSpeed validator.

Always fix errors and rerun validation before presenting generated UI.

### `check-neuctra-ui-registry`

Read-only registry freshness report. It never syncs, writes files, or bumps versions.

```json
{
  "upstreamVersion": "1.1.7"
}
```

Returns the local version, component count, search version, rule counts, local-extension provenance, a short fingerprint, and whether the supplied upstream version is `current`, `needs-review`, or `unknown`. Use it before deciding manually to run `sync-registry`.

This fork also supports locally authored modern components. Run `npm run merge-local-components` after regenerating the sibling package registry; it adds new components, refreshes the props, examples and descriptions of components whose generated API changed, records the additions under `localExtensions`, and never runs `sync-registry`. Run it again whenever a component's props change, otherwise the MCP keeps serving the old API. The current registry contains 132 public entries from the 44 new module families (53 named exports).

### `get-neuctra-ui-component`

Find components by describing what the interface needs. Results include the component’s exact package import, full prop definitions, and documented usage example.

```json
{
  "request": "A responsive carousel for product images",
  "limit": 3
}
```

You can also provide an exact `componentName` such as `Container`, `Input`, `Carousel`, `Card`, or `Modal`. Looking up a deprecated name (for example `Drawer`) returns the component that replaces it. Use `category` to browse a component group (`layout`, `typography`, `form`, `actions`, `data-display`, `feedback`, `overlay`, or `navigation`).

#### Deep search by layout or family

For "give me every component for X" questions, use `layout` or `family` instead of a free-text `request`. These return the whole component set for an intent, not just a few ranked matches, and include the matched intent, compact summaries, family groupings, and related families.

```json
{ "layout": "forms" }
```

```json
{ "family": "drawer", "detail": "summary" }
```

Available layout IDs: `forms`, `display`, `dialogs`, `data-tables`, `navigation`, `feedback`, `layout`, `actions`, `typography`, `dashboards`, `authentication`, `settings`, `app-shells`, `ai-chat`, `onboarding`, `commerce`, `docs`. For example, `layout: "forms"` returns all form controls plus the card/toast shell and validation feedback; `layout: "dialogs"` returns modals, drawers, dropdowns, popovers, and tooltips; `layout: "app-shells"` returns sidebar/topbar shells with their skip links and theme controls; `layout: "ai-chat"` returns chat messages, streaming helpers, code blocks, and attachments.

Use `family` for a single related group, for example `family: "table"` (Table with `Table.Head`, `Table.Body`, `Table.Row`, `Table.Th`, `Table.Td`) or `family: "toast"`. Omit both `request` and `layout`/`family` to list every available layout, category, and family.

Set `detail: "full"` to get the raw specs with props and examples instead of summaries; raise `limit` (up to 80) when a layout has many members. The same search is available programmatically as `deepSearchComponents(registry, query, options)` from `@neuctra/ui-mcp/utils/component-search`.

#### Usage guidance comes with the components

Every component result includes a `guidance` object: `useFor` (where and why to use it), `avoid` (common mistakes), `requirements` (compulsory rules such as `Card.Body`, Modal scrolling, or form placeholders), and an optional `composition` tree.

The default `guidance: "compact"` mode keeps each lookup small (about 1k tokens for Button instead of 2.8k): per-component `rules` are `{ number, title }`, and the rule prose is not repeated on every lookup. The design plan already carries a one-line gist of each rule, and `get_design_rules { "numbers": [43] }` returns the full text of any rule.

```json
{ "componentName": "Modal" }
```

| Mode | Per-component rules | Top-level `designRules` | Use when |
|---|---|---|---|
| `compact` (default) | `{ number, title }` | omitted | normal code generation; smallest useful response |
| `lean` | `{ number, title }` | full prose once | one self-contained call without the design plan |
| `full` | `{ number, title, content }` | full prose too | legacy clients that expect duplicated prose |
| `none` | omitted | omitted | pure discovery / minimum context |

Use `get_design_rules` only for broader topics such as UX laws, anti-AI patterns, or landing-page rules.

In the registry, these live in `components[].search.guidance`, `search.layouts[].guidance`, `search.families[].guidance`, `search.guidanceBaseline`, `search.componentRules`, and `search.designRules`. The component-rule prose is generated from `data/component-rules.json`; `data/design-rules.json` no longer needs a `components` block. The server injects `search.componentRules` back into `aiDesignRules.blocks.components` so `get_design_rules` and the page builder still work.

Example component usage:

```jsx
import { Container } from "@neuctra/ui";

function BasicExample() {
  return (
    <Container size="md" center className="bg-zinc-800 p-4 rounded-lg">
      Hello Developer! I am a container.
    </Container>
  );
}
```

Check the returned props and example before using a component. Component APIs can differ from similarly named components in other libraries.

### `open-neuctra-ui-link`

Returns the current code of one block, template, layout or component from its link. On ui.neuctra.com, press **Connect to AI** on any block or component page, copy the link and paste it into your assistant.

```json
{ "link": "https://ui.neuctra.com/connect/hero-booking.md" }
```

It reads the site on every call, so an updated block needs no new MCP release. It needs an internet connection and only ever opens ui.neuctra.com.

### `get_design_rules`

Pass `numbers` (for example `{ "numbers": [1, 43] }`) for the full text of specific numbered rules that the plan or a component lists. Without it, it returns Neuctra UI’s design guidance, including component composition requirements, theme usage, accessibility, responsive behavior, spacing, hierarchy, and visual consistency. Use it when planning or reviewing an interface. `neuctra-ui-design` includes the rules most relevant to its selected page layout.

### `neuctra-ui-seo-setup`

Returns the complete SEO, AEO, and GEO rules and ordered implementation steps. Framework matters: Next.js metadata APIs differ from Vite React, Remix, and React Router. Pass a framework or use `auto` and give the assistant the project context when useful.

```json
{
  "framework": "auto",
  "projectContext": "React Router app using server rendering"
}
```

The guidance covers titles and descriptions, keyword and search intent, heading structure, canonical URLs, robots directives, sitemaps, structured data (JSON-LD), visible FAQs, performance, trust signals, and framework-specific implementation. It is a reference for the assistant; it does not generate a one-off metadata snippet or audit a page.

Pass `sections` (`on-page`, `technical`, `geo`, `aeo`, `local`, `launch-checklist`, `common-fixes`) to get only those parts: the whole guide is about 7k tokens, the on-page part alone about 2.4k.

The response also has a `common_fixes` guide: problems that often appear in real reviews, such as content missing from the initial HTML, lost social images, inaccurate claims, outdated URLs, and unsafe schema. Each one lists its symptoms, cause, detection, fix, and verification steps. When you pass a framework, you get only that framework’s notes.

## @neuctra/ui 1.1.5 component merges

In @neuctra/ui 1.1.5, 22 components were merged into a main component and are now set with a prop. The old names still work in 1.x but are deprecated and will be removed in 2.0. The MCP no longer lists or recommends them: `get-neuctra-ui-component` points an old name at its replacement, and `validate-ui-code` warns when code uses one.

| Old component | Use instead |
|---|---|
| `Switch` | `<Checkbox appearance="switch">` |
| `Toggle` | `<Checkbox appearance="button">` (`ToggleGroup` stays) |
| `RangeSlider` | `<Slider range>` |
| `DateRangePicker` | `<DatePicker mode="range">` |
| `DateTimePicker` | `<DatePicker mode="datetime">` |
| `TimeRangePicker` | `<TimePicker range>` |
| `Combobox` | `<Select combobox>` |
| `Drawer` | `<Modal placement="left" \| "right" \| "top" \| "bottom">` |
| `ActionSheet` | `<Modal placement="sheet">` |
| `HoverCard` | `<Popover openOn="hover">` |
| `ContextMenu` | `<Dropdown openOn="contextmenu">` |
| `ImageGallery` | `<Lightbox gallery>` |
| `PriceTag` | `<Price label>` |
| `DataTable` | `<Table columns data>` |
| `Chip` | `<Badge removable>` |
| `IconButton` | `<Button icon aria-label>` |
| `CopyButton` | `<Button copyValue>` |
| `AnnouncementBar` | `<Callout banner>` |
| `BulkActionBar` | `<FloatingToolbar selection>` |
| `Stepper` | `<Wizard stepsOnly>` |
| `LoadingOverlay` | `<Spinner overlay>` |
| `TreeView` | `<List tree>` |

`DrawerHeader`, `DrawerBody` and `DrawerFooter` become `<Modal.Header>`, `<Modal.Body>` and `<Modal.Footer>` inside `<Modal placement="right">`. `DrawerContent` is no longer needed, `DrawerButton` is a `Button`, and `DrawerTriggerButton` and `ModalTriggerButton` become your own open state.

Sub-parts are now dot-components. The named exports still work.

| Parent | Dot-components |
|---|---|
| `Modal` | `Modal.Content`, `Modal.Header`, `Modal.Body`, `Modal.Footer`, `Modal.Button` |
| `Card` | `Card.Header`, `Card.Body`, `Card.Footer` |
| `Table` | `Table.Head`, `Table.Body`, `Table.Row`, `Table.Th`, `Table.Td` |
| `Tabs` | `Tabs.List`, `Tabs.Tab`, `Tabs.Panels`, `Tabs.Panel` |
| `List` | `List.Item` |
| `FloatingToolbar` | `FloatingToolbar.Item` |
| `Menubar` | `Menubar.Menu` |
| `ActivityHeatmap` | `ActivityHeatmap.Day` |
| `ChatMessage` | `ChatMessage.List` |
| `ResizablePanelGroup` | `ResizablePanelGroup.Panel`, `ResizablePanelGroup.Handle` |

## Context budget

Neuctra UI is built to use at most about 20% of the assistant's context. Measured in tokens (about 4 characters each):

| What | Tokens |
|---|---|
| Tool list + server instructions (sent every turn) | ~5.2k |
| Each question step | 0.4k-1.1k |
| `neuctra-ui-design-plan` with the catalogue | ~6k |
| `neuctra-ui-design` plan, `budget: "normal"` (default) | ~15k landing page, ~12k dashboard |
| `neuctra-ui-design` plan, `budget: "small"` | ~7k |
| `neuctra-ui-design` plan, `budget: "full"` (everything) | ~40k |
| Section code, first call (with foundation and build rules) / later calls | ~7k / ~4k for 3 sections |
| `get-neuctra-ui-component` for one component | ~0.7k-1k |

A full landing page session (questions, plan, section code, five components, validation) comes to about 35k tokens, under 20% of a 200k window.

How the plan stays small at `normal`:

- one component list with a compact props signature (`variant?: primary | secondary = primary`, `*` = required) instead of two lists with full prop prose
- compulsory theme and anti-AI rules cut to their lead sentence; numbered rules as number, title and a one-line gist; full text on demand with `get_design_rules { numbers }`
- SEO as rule names with the first two actions; the full guide from `neuctra-ui-seo-setup`
- landing pitfalls, motion values and technical rules arrive with the first section-code call, where they are used

Models with little context (about 64k tokens or less):

- pass `budget: "small"` to `neuctra-ui-design`, or start the server with `NEUCTRA_UI_BUDGET=small` to make it the default (`full` works the same way for very large windows)
- build one section at a time and keep short notes of the plan (layout id, components, signature ids, image paths) instead of re-reading old responses
- pass `includeFoundation: false` on section-code calls after the first, and `sharedRules: false` when planning a second page
- fetch components one by one with `componentName`, only the ones you use

```json
{
  "mcpServers": {
    "neuctra-ui": {
      "command": "npx",
      "args": ["-y", "@neuctra/ui-mcp"],
      "env": { "NEUCTRA_UI_BUDGET": "small" }
    }
  }
}
```

## Tips for better results

- Describe the page’s purpose and the user’s main task, not just its visual style.
- Mention the framework and router when you know them.
- Include important constraints such as mobile-first layout, primary actions, or existing project conventions.
- Ask the assistant to inspect component specs before writing code with unfamiliar components.
- For public pages, ask it to keep metadata and JSON-LD consistent with content that is actually visible.

## Troubleshooting

**The tools do not appear in my client**

Check that the MCP server entry uses command `npx` with arguments `-y` and `@neuctra/ui-mcp`, then restart or reload the client. Confirm that Node.js and npm are installed and available to the client process.

**The assistant selected the wrong page layout**

Specify `pageType` directly (for example, `tool-page`, `blog-page`, or `dashboard`) and describe the main user task more clearly.

**The assistant is unsure which component to use**

Call `get-neuctra-ui-component` with a concrete need, such as “date input with calendar selection” or “drawer for mobile filters.” Review the returned component names and props before implementation.

**SEO instructions do not match my app**

Pass the actual framework and router, such as `nextjs-app`, `react-vite`, `react-router`, or `remix`. For `auto`, provide relevant project details or ask the assistant to inspect the project configuration first.

## License

MIT
