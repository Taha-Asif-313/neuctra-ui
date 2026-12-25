import Link from "next/link";
import { Sparkles, CheckCircle2, ArrowRight, Layers, ShieldCheck, Smartphone, KeyRound } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import ComponentFaq from "@/components/ComponentFaq";
import { effectsFaq } from "./faq";

const neuctraOwns = [
  "Forms and fields: Input, Select, Combobox, DatePicker, Checkbox, Switch, FileUpload",
  "Buttons, including icon-only (Button icon) and copy (Button copyValue) buttons",
  "Cards, stats, tables, lists and timelines",
  "Modals, drawers, popovers, tooltips and toasts",
  "Navigation: AppShell, Sidebar, Navbar, Tabs, Breadcrumb",
  "Onboarding tours, steppers and wizards",
  "Theme tokens, light and dark mode, ThemeProvider",
];

const effectsAdd = [
  "Animated hero and section backgrounds",
  "Headline and accent-word text effects",
  "Hover and spotlight effects around Neuctra cards",
  "Animated borders around the primary call to action",
  "Logo and testimonial marquees",
  "Count-up numbers and scroll reveals",
];

const changes = [
  ["src/app/effects.css", "New, empty stylesheet for CSS that effect installs add (keyframes, utilities). It is imported right after Tailwind and before the Neuctra theme block, so Neuctra colours always win."],
  ["src/app/globals.css", "One line added: @import \"./effects.css\"; directly after @import \"tailwindcss\";. Nothing else changes."],
  ["components.json", "Created with the @aceternity and @react-bits registries. If you already have one, only the registries are added."],
  ["src/lib/utils.ts", "cn() helper (clsx + tailwind-merge) that the components import. Left alone if it already exists."],
  ["package.json", "motion, clsx and tailwind-merge. Each component installs its own extra packages (gsap, three) when you add it."],
  [".mcp.json", "The shadcn MCP server, so your assistant can search and install from both registries. Cursor and VS Code get their own config files."],
];

const rules = [
  "Neuctra UI renders every real control and surface. Effects only wrap, decorate or sit behind Neuctra components.",
  "Colour effects with Neuctra tokens (bg-primary, text-foreground, var(--primary)). Replace the demo hex colours and neutral-* classes.",
  "At most one WebGL or canvas effect per page, at most two full backgrounds, and one decorated call to action per view.",
  "No effects on forms, navigation, tables, FAQs or legal text.",
  "Below the md breakpoint, swap WebGL backgrounds for a static token gradient. Nothing important may appear only on hover.",
  "Honour prefers-reduced-motion: show the final state and stop loops. Keep decorative layers aria-hidden and pointer-events-none.",
  "Spend the boldest effect on the hero; later sections stay quieter so the page has rhythm.",
];

const heroExample = `import { Button, Container, Text } from "@neuctra/ui";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background">
      {/* Decorative layer behind the content */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <BackgroundBeams />
      </div>

      <Container size="lg" className="py-24 text-center">
        <Text as="h1" className="text-4xl font-bold text-foreground sm:text-6xl">
          Ship invoices your clients pay on time
        </Text>
        <Text className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Send, track and chase invoices from one place.
        </Text>

        {/* The effect wraps the Neuctra Button; it does not replace it */}
        <HoverBorderGradient
          as="div"
          containerClassName="mx-auto mt-8 rounded-full"
          className="bg-background p-0"
        >
          <Button>Start free trial</Button>
        </HoverBorderGradient>
      </Container>
    </section>
  );
}`;

const themeColorHook = `"use client";
import { useEffect, useState } from "react";

// Neuctra token value for effects that need a real colour string (WebGL, canvas).
// Re-reads when ThemeProvider toggles .dark on <html>.
export function useThemeColor(token = "--primary") {
  const [color, setColor] = useState("");
  useEffect(() => {
    const read = () =>
      setColor(getComputedStyle(document.documentElement).getPropertyValue(token).trim());
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [token]);
  return color;
}`;

export default function EffectsPage() {
  return (
    <div className="min-h-screen space-y-10">
      <header className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/50 px-3 py-1 text-xs text-secondary">
          <Sparkles size={14} className="text-primary" /> Motion and effects
        </div>
        <h1 className="text-4xl font-bold">Effects with Aceternity UI and React Bits</h1>
        <p className="max-w-3xl leading-7 text-secondary">
          Neuctra UI builds the page: forms, buttons, cards, navigation and the theme. Aceternity UI and React Bits add the
          motion around it: animated backgrounds, text effects, hover effects and scroll reveals. The Neuctra UI MCP sets
          both up in one step and keeps your Neuctra theme exactly as it is.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Who does what</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
            <h3 className="mb-3 flex items-center gap-2 font-semibold"><Layers size={17} className="text-primary" /> Neuctra UI owns</h3>
            <ul className="space-y-2 text-sm text-secondary">{neuctraOwns.map((t) => <li key={t} className="flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary" />{t}</li>)}</ul>
          </div>
          <div className="rounded-xl border border-border p-5">
            <h3 className="mb-3 flex items-center gap-2 font-semibold"><Sparkles size={17} className="text-primary" /> Aceternity UI and React Bits add</h3>
            <ul className="space-y-2 text-sm text-secondary">{effectsAdd.map((t) => <li key={t} className="flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary" />{t}</li>)}</ul>
          </div>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          Never rebuild a Neuctra component from an effect library. If a Neuctra component exists for the job, use it and
          decorate it.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Set it up with the MCP</h2>
        <p className="text-sm leading-6 text-secondary">
          Connect the <Link href="/docs/mcp" className="text-primary underline">Neuctra UI MCP</Link> as a local server, open
          your project, and ask your assistant:
        </p>
        <CodeBlock language="text" code={`Set up this project with Neuctra UI.`} />
        <p className="text-sm leading-6 text-secondary">
          The assistant runs <code className="text-primary">neuctra-ui-setup</code>. It sets up Neuctra UI with the CLI
          first, then adds the effects layer. Both effect libraries are added by default; you can also call the tool
          directly:
        </p>
        <CodeBlock language="json" code={`{
  "action": "setup",
  "framework": "nextjs",
  "setupMode": "cli",
  "effects": ["aceternity", "react-bits"],
  "mcpClient": "claude"
}`} />
        <p className="text-sm leading-6 text-muted-foreground">
          Pass <code className="text-primary">&quot;effects&quot;: []</code> for Neuctra UI only. <code className="text-primary">mcpClient</code> can
          be claude, cursor, vscode, codex (returns the config.toml snippet) or none. Setup changes files on your
          computer, so it needs the local MCP server, not the hosted one.
        </p>

        <h3 className="pt-2 text-sm font-semibold text-primary">What it changes</h3>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-card text-foreground"><tr><th scope="col" className="p-3 text-left">File</th><th scope="col" className="p-3 text-left">Change</th></tr></thead>
            <tbody className="divide-y divide-border text-secondary">{changes.map(([file, change]) => <tr key={file}><td className="whitespace-nowrap p-3 font-mono text-xs text-primary">{file}</td><td className="p-3">{change}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground">Your global stylesheet ends up in this order:</p>
        <CodeBlock language="css" code={`@import "tailwindcss";
@import "./effects.css";
@source "../../node_modules/@neuctra/ui";

@custom-variant dark (&:where(.dark, .dark *));

/* your own styles */

/* NEUCTRA_THEME_START */
/* ...Neuctra tokens, managed by the CLI... */
/* NEUCTRA_THEME_END */`} />
        <p className="text-sm text-muted-foreground">And components.json looks like this:</p>
        <CodeBlock language="json" code={`{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": { "config": "", "css": "src/app/effects.css", "baseColor": "neutral", "cssVariables": true, "prefix": "" },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/utils",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {
    "@aceternity": "https://ui.aceternity.com/registry/{name}.json",
    "@react-bits": "https://reactbits.dev/r/{name}.json"
  }
}`} />
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-5">
          <h3 className="mb-2 flex items-center gap-2 font-semibold"><ShieldCheck size={17} className="text-destructive" /> Do not run npx shadcn init</h3>
          <p className="text-sm leading-6 text-secondary">
            shadcn uses the same token names as Neuctra UI (<code className="text-primary">--background</code>,{" "}
            <code className="text-primary">--primary</code>, <code className="text-primary">--card</code> and more), so{" "}
            <code className="text-primary">shadcn init</code> would replace your theme. The setup writes components.json
            itself and points component CSS at effects.css instead. If it happened anyway, delete the{" "}
            <code className="text-primary">:root</code> and <code className="text-primary">.dark</code> blocks shadcn added and run{" "}
            <code className="text-primary">npx @neuctra/ui-cli@latest init</code> again to restore the Neuctra block.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Install effects</h2>
        <p className="text-sm leading-6 text-secondary">
          Ask your assistant for an effect in plain words, for example <em>&quot;Add the Background Beams effect from Aceternity
          behind the hero&quot;</em>. It searches the registry through the shadcn MCP server and installs it. Or run the
          command yourself:
        </p>
        <CodeBlock language="bash" code={`# Aceternity UI: installs into src/components/ui/
npx shadcn@latest add @aceternity/background-beams

# React Bits: installs into src/components/
npx shadcn@latest add @react-bits/SplitText-TS-TW

# Browse before installing
npx shadcn@latest search @aceternity -q "background"`} />
        <p className="text-sm leading-6 text-muted-foreground">
          React Bits names end in the variant: <code className="text-primary">-TS-TW</code> for TypeScript with Tailwind,{" "}
          <code className="text-primary">-JS-TW</code> for JavaScript. Pick the Tailwind variants so they use your theme.
          On pnpm, yarn or bun, replace <code className="text-primary">npx</code> with{" "}
          <code className="text-primary">pnpm dlx</code>, <code className="text-primary">yarn</code> or{" "}
          <code className="text-primary">bun x --bun</code>.
        </p>
        <p className="text-sm leading-6 text-secondary">
          After installing, run <code className="text-primary">neuctra-ui-setup</code> again (or ask your assistant to). It
          keeps your theme and fixes known problems in Aceternity files: imports of files the registry does not ship, missing
          animation keyframes, and demo colours, which it swaps for your theme tokens. Running it twice is safe.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Combine effects with Neuctra components</h2>
        <p className="text-sm leading-6 text-secondary">
          Backgrounds sit in an <code className="text-primary">aria-hidden</code> layer behind a Neuctra Container. Border
          and hover effects wrap the Neuctra component instead of replacing it:
        </p>
        <CodeBlock language="jsx" code={heroExample} />
        <p className="text-sm leading-6 text-muted-foreground">
          Demo colours come hardcoded. In <code className="text-primary">background-beams.tsx</code>, for example, replace
          each <code className="text-primary">stopColor=&quot;#18CCFC&quot;</code> with{" "}
          <code className="text-primary">{`style={{ stopColor: "var(--primary)" }}`}</code>. SVG attributes do not accept{" "}
          <code className="text-primary">var()</code>, but the style property does. The effect then follows your brand
          colour and dark mode.
        </p>
        <h3 className="pt-2 text-sm font-semibold text-primary">Theme colours for WebGL and canvas effects</h3>
        <p className="text-sm leading-6 text-secondary">
          Effects drawn on a canvas take colour strings as props. Read the Neuctra token with this hook and pass it in:
        </p>
        <CodeBlock language="jsx" code={themeColorHook} />
        <CodeBlock language="jsx" code={`"use client";
import Particles from "@/components/Particles";
import { useThemeColor } from "@/lib/use-theme-color";

export function HeroParticles() {
  const primary = useThemeColor("--primary");
  return primary ? <Particles particleColors={[primary]} /> : null;
}`} />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">How neuctra-ui-design picks effects</h2>
        <p className="text-sm leading-6 text-secondary">
          <code className="text-primary">neuctra-ui-design</code> returns an <code className="text-primary">effectsPlan</code>:
          for each section of the page, one effect with its install command and two alternatives. Picks follow the
          brand mood (technical, elegant, playful, trust, modern) and an intensity level:
        </p>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-card text-foreground"><tr><th scope="col" className="p-3 text-left">Intensity</th><th scope="col" className="p-3 text-left">Used for</th><th scope="col" className="p-3 text-left">Effects</th></tr></thead>
            <tbody className="divide-y divide-border text-secondary">
              <tr><td className="p-3 font-mono text-xs text-primary">expressive</td><td className="p-3">Marketing pages (default)</td><td className="p-3">Hero background (WebGL allowed, one per page), text effects, hover cards, CTA borders, marquees, closing background</td></tr>
              <tr><td className="p-3 font-mono text-xs text-primary">balanced</td><td className="p-3">Law, health, finance, education</td><td className="p-3">Light background, one text effect, hover and reveals. No WebGL.</td></tr>
              <tr><td className="p-3 font-mono text-xs text-primary">subtle</td><td className="p-3">Dashboards and app screens</td><td className="p-3">Fades, count-ups and card hover only</td></tr>
              <tr><td className="p-3 font-mono text-xs text-primary">none</td><td className="p-3">On request</td><td className="p-3">Neuctra UI only</td></tr>
            </tbody>
          </table>
        </div>
        <CodeBlock language="json" code={`{
  "intensity": "expressive",
  "mood": "technical",
  "sections": [
    {
      "section": "Hero with specific value proposition and primary CTA",
      "effects": [
        {
          "role": "heroBackground",
          "pick": {
            "library": "react-bits",
            "component": "DarkVeil",
            "install": "npx shadcn@latest add @react-bits/DarkVeil-TS-TW",
            "heavy": "WebGL/canvas: lazy-load, one per page, static token gradient on mobile and reduced motion"
          },
          "alternatives": ["aceternity/background-beams", "aceternity/lamp"]
        }
      ]
    }
  ]
}`} />
        <p className="text-sm leading-6 text-muted-foreground">
          The same request always gets the same picks, different products get different ones, and no effect is used twice
          on a page. Set <code className="text-primary">preferences.effects</code> and{" "}
          <code className="text-primary">preferences.effectsMood</code> to override the defaults.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Rules that keep it professional</h2>
        <ul className="space-y-3 text-sm text-secondary">{rules.map((t) => <li key={t} className="flex gap-3"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" />{t}</li>)}</ul>
        <div className="rounded-xl border border-border p-5">
          <h3 className="mb-2 flex items-center gap-2 font-semibold"><Smartphone size={17} className="text-primary" /> Check every page</h3>
          <p className="text-sm leading-6 text-muted-foreground">
            Toggle light and dark mode, view it at 375px wide, and turn on reduced motion in your browser&apos;s developer
            tools (Rendering, then emulate prefers-reduced-motion). Text must stay readable over every animated background.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Aceternity Pro blocks and pages</h2>
        <p className="text-sm leading-6 text-secondary">
          The free registry works without an account. With an Aceternity All-Access key, add it to{" "}
          <code className="text-primary">.env.local</code> (keep that file out of git) and run setup again:
        </p>
        <CodeBlock language="bash" code={`ACETERNITY_PRO_TOKEN=your-api-key`} />
        <p className="text-sm leading-6 text-secondary">The registry entry then sends the key from your environment. The key itself is never written to components.json:</p>
        <CodeBlock language="json" code={`"@aceternity": {
  "url": "https://ui.aceternity.com/registry/{name}.json",
  "headers": { "Authorization": "Bearer \${ACETERNITY_PRO_TOKEN}" }
}`} />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Vite projects</h2>
        <p className="text-sm leading-6 text-secondary">
          shadcn needs an import alias, and the Vite templates ship without one. The setup adds it for you:{" "}
          <code className="text-primary">&quot;@/*&quot;: [&quot;./src/*&quot;]</code> in tsconfig.json and tsconfig.app.json
          (jsconfig.json in JavaScript projects), and this in vite.config:
        </p>
        <CodeBlock language="js" code={`import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  plugins: [react(), tailwindcss()],
});`} />
        <p className="text-sm leading-6 text-muted-foreground">
          If your config already has its own <code className="text-primary">paths</code> or{" "}
          <code className="text-primary">resolve</code> section, setup leaves it alone and tells you the exact lines to add.
          Next.js (<code className="text-primary">@/*</code>) and React Router or Remix (<code className="text-primary">~/*</code>)
          already have an alias.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Set it up without the MCP</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-secondary">
          <li>Set up Neuctra UI: <code className="text-primary">npx @neuctra/ui-cli@latest init</code>.</li>
          <li>Create <code className="text-primary">effects.css</code> next to your global stylesheet and add <code className="text-primary">@import &quot;./effects.css&quot;;</code> right after <code className="text-primary">@import &quot;tailwindcss&quot;;</code>.</li>
          <li>Create components.json as shown above, with <code className="text-primary">tailwind.css</code> pointing at effects.css.</li>
          <li>Run <code className="text-primary">npm install motion clsx tailwind-merge</code> and add <code className="text-primary">lib/utils</code> with <code className="text-primary">cn()</code>.</li>
          <li>Optional: <code className="text-primary">npx shadcn@latest mcp init --client claude</code> (or cursor, vscode), then restart your assistant.</li>
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">React Bits web tools</h2>
        <p className="text-sm leading-6 text-secondary">
          reactbits.dev also has web tools that export assets rather than registry components. Use them for the result,
          then bring it into your Neuctra project:
        </p>
        <ul className="grid gap-3 text-sm text-secondary sm:grid-cols-2">
          <li className="rounded-lg border border-border p-4"><strong className="text-foreground">Background Studio</strong>: tune a background preset and export its code, then swap its colours for Neuctra tokens.</li>
          <li className="rounded-lg border border-border p-4"><strong className="text-foreground">Shape Magic</strong>: a logo mark, favicons or a React logo. Put the exports in <code className="text-primary">public/</code>.</li>
          <li className="rounded-lg border border-border p-4"><strong className="text-foreground">Center Stage</strong>: product shots and launch videos from screenshots.</li>
          <li className="rounded-lg border border-border p-4"><strong className="text-foreground">Texture Lab</strong>: stylised images, videos and GIFs.</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Troubleshooting</h2>
        <div className="space-y-4 text-sm leading-6">
          <div><h3 className="font-semibold">My colours changed after installing a component</h3><p className="text-muted-foreground">Something ran shadcn init or added tokens. Remove any <code className="text-primary">:root</code> or <code className="text-primary">.dark</code> blocks from effects.css and globals.css outside the Neuctra markers, then run the CLI again.</p></div>
          <div><h3 className="font-semibold">The assistant cannot find @aceternity or @react-bits</h3><p className="text-muted-foreground">Restart your assistant after setup so it loads the shadcn MCP server, and check that components.json has both registries.</p></div>
          <div><h3 className="flex items-center gap-2 font-semibold"><KeyRound size={15} className="text-primary" /> 401 Unauthorized when installing</h3><p className="text-muted-foreground">The item is a Pro component. Set ACETERNITY_PRO_TOKEN in the shell that runs the command, or pick a free component.</p></div>
          <div><h3 className="font-semibold">Cannot find module framer-motion</h3><p className="text-muted-foreground">Aceternity components use <code className="text-primary">motion</code>, the new name of Framer Motion, and import from <code className="text-primary">motion/react</code>. Run <code className="text-primary">npm install motion</code>.</p></div>
          <div><h3 className="font-semibold">An effect has no styles</h3><p className="text-muted-foreground">Check that globals.css starts with <code className="text-primary">@import &quot;tailwindcss&quot;;</code> followed by <code className="text-primary">@import &quot;./effects.css&quot;;</code>, and that the app imports globals.css.</p></div>
        </div>
      </section>

      <ComponentFaq qa={effectsFaq} />

      <Link href="/docs/mcp" className="inline-flex items-center gap-2 text-sm text-primary">Read the Neuctra UI MCP guide <ArrowRight size={14} /></Link>
    </div>
  );
}
