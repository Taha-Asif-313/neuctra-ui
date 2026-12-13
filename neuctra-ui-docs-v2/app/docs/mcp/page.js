import { createElement } from "react";
import CodeBlock from "@/components/CodeBlock";
import {
  Bot,
  Search,
  Wrench,
  Palette,
  Terminal,
  Settings,
  Code2,
  CheckCircle2,
  Globe,
  Sparkles,
  HelpCircle,
} from "lucide-react";
import { Container, Text } from "@neuctra/ui";
import ComponentFaq from "@/components/ComponentFaq";
import { mcpFaq } from "./faq";

const REMOTE_MCP_URL = "https://mcp.ui.neuctra.com/mcp";


const McpDocPage = () => {
  return (
    <div className="min-h-screen">
      <div className="space-y-12">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/50 px-3 py-1 text-xs text-secondary">
              <Sparkles size={13} className="text-primary" />
              AI Integration
            </span>
          </div>

          <div>
            <h1 className="text-4xl font-bold text-foreground">
              Neuctra UI <code className="text-primary">MCP</code>
            </h1>

            <p className="text-foreground mt-3 max-w-3xl leading-7">
              Turn your AI coding assistant into a design agent for Neuctra UI.
              It sets up your project, asks what you want, plans complete
              animated and responsive pages with real components and design
              rules, and checks the code it writes.
            </p>
          </div>
        </div>

        {/* =====================================================
            QUICK START
        ====================================================== */}

        <DocSection
          icon={Globe}
          title="Connect Neuctra UI MCP"
          description="The easiest way to use Neuctra UI with an AI coding assistant is through the hosted remote MCP server."
        >
          <div className="border border-primary/30 rounded-xl p-5 bg-primary/5 space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2
                  size={17}
                  className="text-primary"
                />

                <h3 className="text-base font-semibold text-foreground">
                  Remote MCP - Recommended
                </h3>
              </div>

              <p className="text-secondary text-sm leading-6">
                If your AI tool supports remote MCP servers or MCP
                connectors, use the URL below. No package installation
                is required.
              </p>
            </div>

            <CodeBlock
              language="text"
              code={REMOTE_MCP_URL}
            />

            <p className="text-secondary text-sm leading-6">
              Add this URL as a remote MCP server in your AI coding
              assistant. Once connected, the assistant can query Neuctra UI
              whenever it needs component or design-system information.
            </p>
          </div>
        </DocSection>

        {/* =====================================================
            WHAT IS MCP
        ====================================================== */}

        <DocSection
          icon={Bot}
          title="What Is Neuctra UI MCP?"
          description="MCP connects your AI coding assistant to Neuctra UI's structured component knowledge."
        >
          <p className="text-foreground text-sm leading-6">
            AI coding assistants can generate React interfaces very quickly,
            but they may sometimes guess component names, props, or styling
            when they don't know a library.
          </p>

          <p className="text-foreground text-sm leading-6">
            Neuctra UI MCP gives the AI a direct way to ask Neuctra UI for
            the information it needs.
          </p>

          <CodeBlock
            language="text"
            code={`Your Project
     │
     ▼
AI Coding Assistant
     │
     │  MCP request
     ▼
Neuctra UI MCP
     │
     ├── Components
     ├── Props
     ├── TypeScript types
     ├── Examples
     ├── Theme tokens
     └── Design guidelines
     │
     ▼
AI generates Neuctra UI code`}
          />

          <div className="border border-border rounded-lg p-4 bg-background/40">
            <p className="text-sm text-foreground leading-6">
              <span className="text-primary font-semibold">
                Think of MCP as a knowledge bridge.
              </span>{" "}
              Your AI can look up Neuctra UI information instead of relying
              only on its training data.
            </p>
          </div>
        </DocSection>

        {/* =====================================================
            WHY MCP
        ====================================================== */}

        <DocSection
          icon={CheckCircle2}
          title="Why Use It?"
          description="MCP helps your AI assistant work with the real Neuctra UI API."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Benefit
              title="Less Guessing"
              description="The AI can check the actual Neuctra UI API instead of inventing component props."
            />

            <Benefit
              title="Component Discovery"
              description="The AI can find components based on names, categories, or what you want to build."
            />

            <Benefit
              title="Correct Props"
              description="The AI can inspect TypeScript types, required props, optional props, defaults, and descriptions."
            />

            <Benefit
              title="Theme Awareness"
              description="The AI can use Neuctra UI semantic tokens and follow the design system."
            />
          </div>
        </DocSection>

        {/* =====================================================
            REMOTE MCP
        ====================================================== */}

        <DocSection
          icon={Globe}
          title="Remote MCP"
          description="Use the hosted Neuctra UI MCP server without installing anything."
        >
          <p className="text-foreground text-sm leading-6">
            The remote MCP server is already hosted by Neuctra. Your AI
            application connects directly to it over the MCP protocol.
          </p>

          <InfoRow
            title="Remote MCP URL"
            value={REMOTE_MCP_URL}
          />

          <p className="text-foreground text-sm leading-6">
            This is the recommended option for MCP clients that support
            remote HTTP-based MCP servers.
          </p>

          <div className="border border-border rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              You don't need to:
            </h3>

            <ul className="list-disc pl-5 space-y-2 text-secondary text-sm">
              <li>Install Node.js packages for the MCP server.</li>
              <li>Run the MCP server manually.</li>
              <li>Clone the Neuctra UI MCP repository.</li>
              <li>Maintain a local MCP process.</li>
            </ul>
          </div>
        </DocSection>

        {/* =====================================================
            CLAUDE CODE
        ====================================================== */}

        <DocSection
          icon={Terminal}
          title="Claude Code"
          description="Connect Claude Code to the hosted Neuctra UI MCP server."
        >
          <p className="text-foreground text-sm leading-6">
            If your Claude Code version supports remote MCP servers, add the
            Neuctra UI MCP endpoint as a remote server.
          </p>

          <CodeBlock
            language="bash"
            code={`claude mcp add --scope user neuctra-ui --transport http ${REMOTE_MCP_URL}`}
          />

          <p className="text-secondary text-sm leading-6">
            The{" "}
            <code className="text-primary">--scope user</code>{" "}
            option makes the MCP server available across your projects for
            your user account.
          </p>

          <div className="border border-border rounded-lg p-4 bg-background/40">
            <p className="text-sm text-secondary leading-6">
              <span className="text-foreground font-semibold">
                Prefer local MCP?
              </span>{" "}
              You can also run the Neuctra UI MCP package locally. See{" "}
              <a className="text-primary underline" href="#local-mcp">Local MCP</a> below.
            </p>
          </div>
        </DocSection>

        <div id="local-mcp" className="scroll-mt-24">
        <DocSection
          icon={Terminal}
          title="Run a Local AI Assistant Connection"
          description="The local package starts an MCP server on your machine using stdio. Add it to an MCP-compatible coding assistant to make Neuctra UI knowledge available while it works in your project."
        >
          <p className="text-foreground text-sm leading-6">
            From your assistant&apos;s MCP settings, add a local server entry. The assistant launches the process with Node and communicates over standard input and output.
          </p>
          <CodeBlock language="json" code={`{
  "mcpServers": {
    "neuctra-ui": {
      "command": "npx",
      "args": ["-y", "@neuctra/ui-mcp"]
    }
  }
}`} />
          <p className="text-secondary text-sm leading-6">
            This runs the Neuctra MCP server locally. The AI assistant itself may run locally or as a hosted product depending on the client you choose; MCP does not require Neuctra UI components to be installed in the assistant.
          </p>
          <CodeBlock language="bash" code={`npx -y @neuctra/ui-mcp`} />
          <p className="text-secondary text-sm leading-6">
            Local stdio setup is useful for clients that launch MCP processes on your computer. For a server connection without a local process, use <a className="text-primary underline" href="/docs/mcp-http">Remote MCP over HTTP</a>.
          </p>
        </DocSection>
        </div>

        {/* =====================================================
            CURSOR
        ====================================================== */}

        <DocSection
          icon={Code2}
          title="Cursor"
          description="Add Neuctra UI MCP to Cursor using the remote server URL."
        >
          <p className="text-foreground text-sm leading-6">
            Open Cursor's MCP settings and add a new remote MCP server.
          </p>

          <InfoRow
            title="Server name"
            value="neuctra-ui"
          />

          <InfoRow
            title="Server URL"
            value={REMOTE_MCP_URL}
          />

          <p className="text-secondary text-sm leading-6">
            Once connected, Cursor can use Neuctra UI MCP tools while
            generating and modifying your application.
          </p>
        </DocSection>

        {/* =====================================================
            ANTIGRAVITY
        ====================================================== */}

        <DocSection
          icon={Bot}
          title="Antigravity"
          description="Connect Antigravity to the hosted Neuctra UI MCP server."
        >
          <p className="text-foreground text-sm leading-6">
            Open the MCP configuration in Antigravity and add the remote
            Neuctra UI MCP endpoint.
          </p>

          <InfoRow
            title="Server name"
            value="neuctra-ui"
          />

          <InfoRow
            title="Server URL"
            value={REMOTE_MCP_URL}
          />

          <p className="text-secondary text-sm leading-6">
            After connecting, the AI can query Neuctra UI information while
            building your application.
          </p>
        </DocSection>

        {/* =====================================================
            CHATGPT / CONNECTORS
        ====================================================== */}

        <DocSection
          icon={Bot}
          title="AI Apps With MCP Connectors"
          description="Some AI applications allow you to connect remote MCP servers as connectors or integrations."
        >
          <p className="text-foreground text-sm leading-6">
            If your AI application provides a remote MCP or connector
            interface, use the Neuctra UI MCP URL:
          </p>

          <CodeBlock
            language="text"
            code={REMOTE_MCP_URL}
          />

          <p className="text-secondary text-sm leading-6">
            Look for an option such as{" "}
            <span className="text-foreground font-medium">
              Connect MCP
            </span>
            ,{" "}
            <span className="text-foreground font-medium">
              Remote MCP
            </span>
            , or{" "}
            <span className="text-foreground font-medium">
              MCP Connector
            </span>
            .
          </p>

          <div className="border border-border rounded-lg p-4">
            <p className="text-sm text-secondary leading-6">
              The exact UI and setup process depends on the AI application
              and its current MCP support.
            </p>
          </div>
        </DocSection>

        {/* =====================================================
            WHAT AI CAN DO
        ====================================================== */}

        <DocSection
          icon={Sparkles}
          title="What Can the AI Do?"
          description="Neuctra UI MCP works as a design agent: it sets up your project, asks what you want, plans the page and checks the result."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Benefit
              title="Set Up the Project"
              description="Install Neuctra UI, the theme and Tailwind CSS v4, plus the Aceternity UI and React Bits effects layer, in one step."
            />
            <Benefit
              title="Ask Before Designing"
              description="Ask what kind of website you are building first, then style, animation, the main action, the audience and brand colour, before any code is written."
            />
            <Benefit
              title="Plan Whole Pages"
              description="Choose a layout from about 50 real page types and return the components, design rules, motion, SEO and a per-section effects plan."
            />
            <Benefit
              title="Use the Real API"
              description="Look up exact imports, props, defaults, examples and usage guidance instead of guessing."
            />
            <Benefit
              title="Add Professional Motion"
              description="Pick animated backgrounds, text effects and hover effects that fit your brand, coloured with your Neuctra theme."
            />
            <Benefit
              title="Check the Result"
              description="Validate generated code for foreign UI libraries, unknown props, missing imports and hardcoded colours."
            />
          </div>
        </DocSection>

        {/* =====================================================
            QUESTIONS FIRST
        ====================================================== */}

        <DocSection
          icon={HelpCircle}
          title="Questions Before Design"
          description="The page planning tools ask what you want before they return a plan, so the site matches your taste instead of a default template."
        >
          <p className="text-foreground text-sm leading-6">
            The first call to{" "}
            <code className="text-primary">neuctra-ui-page-builder</code>,{" "}
            <code className="text-primary">neuctra-ui-design-from-prompt</code> or{" "}
            <code className="text-primary">neuctra-ui-landing-design</code>{" "}
            returns one question instead of a plan: what kind of website this is.
            Your assistant shows you every option, then calls the tool again with
            your answer and gets the remaining design questions.
          </p>

          <CodeBlock
            language="json"
            code={`{
  "status": "needs-user-input",
  "step": "1 of 2: website type",
  "instruction": "STOP. Do not plan, design or write any code yet. First ask the user only this question...",
  "questions": [
    {
      "id": "siteType",
      "question": "What kind of website are we designing?",
      "options": [
        { "label": "Product landing page", "value": "product-landing" },
        { "label": "Services website (suggested)", "value": "services" },
        { "label": "Business landing page", "value": "business-landing" },
        { "label": "WordPress-style content site", "value": "content-site" },
        { "label": "Classic, traditional design", "value": "classic" },
        { "label": "E-commerce store", "value": "ecommerce" },
        { "label": "E-commerce product landing page", "value": "ecommerce-product" },
        { "label": "Web app or dashboard", "value": "web-app" },
        { "label": "Something else (describe it)", "value": "custom" }
      ]
    }
  ]
}`}
          />

          <ul className="list-disc pl-5 space-y-2 text-secondary text-sm">
            <li>
              The website type picks the page layout and how modern it looks. A
              classic site is built plain on purpose, with no effects; a
              WordPress-style site gets posts, categories and a sidebar.
            </li>
            <li>
              The second step asks about style, animation, main action, audience
              and brand colour on marketing pages, and style and density on app
              screens.
            </li>
            <li>
              The suggested option comes first, based on your request. A law firm
              gets &quot;Calm &amp; trustworthy&quot;, a developer tool gets
              &quot;Sleek &amp; technical&quot;.
            </li>
            <li>
              You can always type your own answer and name websites you like.
            </li>
            <li>
              Say &quot;just build it&quot; to skip the questions. The assistant
              then passes <code className="text-primary">skipQuestions: true</code>{" "}
              and tells you what it assumed.
            </li>
          </ul>

          <FrameworkTitle>Second call, with your answers</FrameworkTitle>

          <CodeBlock
            language="json"
            code={`{
  "request": "Landing page for a family law firm",
  "preferences": {
    "effectsMood": "trust",
    "visualDirection": "Calm and credible, like a modern private bank",
    "effects": "balanced",
    "primaryAction": "Book a free consultation",
    "audience": "families going through a divorce",
    "brandColor": "keep"
  }
}`}
          />
        </DocSection>

        {/* =====================================================
            AVAILABLE TOOLS
        ====================================================== */}

        <DocSection
          icon={Wrench}
          title="Available MCP Tools"
          description="Neuctra UI MCP has 10 tools. Your assistant chooses them itself; the inputs below show what it sends."
        >
          <FrameworkTitle>Project setup</FrameworkTitle>

          <ToolCard
            name="neuctra-ui-setup"
            description="Analyze a project, then set it up: installs @neuctra/ui and lucide-react, configures Tailwind CSS v4, merges the theme into your global CSS and wraps the app in ThemeProvider and ToastProvider. Then adds the Aceternity UI and React Bits effects layer and the shadcn MCP server. Works with Next.js, Vite, React Router and Remix."
            input={`{
  "action": "setup",
  "framework": "nextjs",
  "setupMode": "cli",
  "primaryColor": "#2563eb",
  "effects": ["aceternity", "react-bits"],
  "mcpClient": "claude"
}`}
            useCase="Call it first with action: analyze, then with action: setup. It changes files on your computer, so it needs the local MCP server."
          />

          <ToolCard
            name="neuctra-ui-theme-setup"
            description="Return the semantic colour tokens, their Tailwind CSS mappings and theme initialization guidance."
            input={`{}`}
            useCase="Use this to configure or explain the theme system by hand."
          />

          <FrameworkTitle>Plan pages</FrameworkTitle>

          <ToolCard
            name="neuctra-ui-page-builder"
            description="Plan a complete page: the layout from about 50 real page types, design variants, matching components with props, design rules, motion presets, SEO guidance and an effectsPlan with Aceternity UI and React Bits picks per section. Asks its questions first."
            input={`{
  "request": "Landing page for an API testing tool for backend developers",
  "preferences": {
    "effectsMood": "technical",
    "effects": "expressive",
    "primaryAction": "Start free trial",
    "audience": "backend developers",
    "brandColor": "keep"
  }
}`}
            useCase="Start here for any website, landing page, dashboard or app screen."
          />

          <ToolCard
            name="neuctra-ui-design-from-prompt"
            description="Plan a screen in one call: UX rules first, then the layout, the components, an implementation contract and the gaps Neuctra UI cannot fill. With output: code it also returns a starting JSX skeleton. Asks its questions first."
            input={`{
  "request": "Settings page where a team admin manages members and roles",
  "output": "code",
  "sourcePolicy": "neuctra-first",
  "preferences": { "effectsMood": "modern", "density": "balanced" }
}`}
            useCase="Use it when you want a plan and a code skeleton together. Use sourcePolicy neuctra-only to forbid other UI libraries."
          />

          <ToolCard
            name="neuctra-ui-landing-design"
            description="Design story-led marketing pages: a story archetype, a visual direction and a section plan, then working Framer Motion code for signatures such as drawn workflows, stacking and pinned sections, zoom-through heroes and before-and-after wipes."
            input={`{
  "request": "An open-source API testing tool for backend developers.",
  "avoid": ["developer-first", "terminal-hero"],
  "variation": 1
}`}
            useCase="Use it for landing pages that need their own shape. Pass the usedIds of earlier pages as avoid, then call again with signature ids to get their code."
          />

          <FrameworkTitle>Components and rules</FrameworkTitle>

          <ToolCard
            name="get-neuctra-ui-component"
            description="Find components for a need in plain words, look one up by name, or get whole sets by layout (forms, dashboards, authentication) or family (table, toast). Returns imports, props, examples, usage guidance and the related design rules. With no arguments it returns a short index of every component."
            input={`{
  "request": "a dismissible confirmation dialog"
}`}
            useCase="Use it before writing any component, to get its exact props."
          />

          <ToolCard
            name="get_design_rules"
            description="Return design guidance in blocks: core, layout, components, accessibilityInteraction, modernDesign, uxLaws and antiAiDesignRules."
            input={`{
  "blocks": ["core", "uxLaws"]
}`}
            useCase="Use it for broader design questions. The page builder already includes the rules each page needs."
          />

          <FrameworkTitle>Quality and SEO</FrameworkTitle>

          <ToolCard
            name="validate-ui-code"
            description="Check generated code for foreign UI libraries, raw controls that should be Neuctra components, unknown props, missing imports, composition gaps and hardcoded colours."
            input={`{
  "code": "import { Button } from \\"@neuctra/ui\\";\\nexport default () => <Button>Save</Button>;",
  "sourcePolicy": "neuctra-first"
}`}
            useCase="Run it on every page after it is built."
          />

          <ToolCard
            name="neuctra-ui-seo-setup"
            description="Return the SEO, AEO and GEO rules for an evidence-based review, with a prioritized list of common fixes and how to verify each one. Read-only audit by default."
            input={`{
  "framework": "nextjs-app"
}`}
            useCase="Use it before launching public pages. Private app screens only need noindex."
          />

          <ToolCard
            name="check-neuctra-ui-registry"
            description="Report the version of the component registry the MCP server uses, and compare it with a version you pass."
            input={`{
  "upstreamVersion": "1.1.2"
}`}
            useCase="Use it when the AI seems to know an older component API."
          />
        </DocSection>

        {/* =====================================================
            EFFECTS
        ====================================================== */}

        <DocSection
          icon={Sparkles}
          title="Effects with Aceternity UI and React Bits"
          description="Neuctra UI builds the page; Aceternity UI and React Bits add the motion around it."
        >
          <p className="text-foreground text-sm leading-6">
            Setup connects both libraries through the shadcn registry without
            replacing your theme. The page builder then picks animated
            backgrounds, text effects, hover effects and scroll reveals for each
            section, matched to your brand mood and coloured with Neuctra tokens.
            Forms, buttons, cards, dialogs, navigation and tours always stay
            Neuctra UI components.
          </p>

          <div className="border border-border rounded-lg p-4 bg-background/40">
            <p className="text-sm text-secondary leading-6">
              Read the{" "}
              <a className="text-primary underline" href="/docs/effects">
                Effects guide
              </a>{" "}
              for what setup changes, the rules, examples and troubleshooting.
            </p>
          </div>
        </DocSection>

        {/* =====================================================
            THEME
        ====================================================== */}

        <DocSection
          icon={Palette}
          title="Theme & Design System"
          description="Help AI-generated interfaces follow the Neuctra UI visual system."
        >
          <p className="text-foreground text-sm leading-6">
            The{" "}
            <code className="text-primary">neuctra-ui-theme-setup</code> tool
            returns the theme tokens, and every planning tool includes the
            styling rules. Generated UI uses semantic tokens such as:
          </p>

          <CodeBlock
            language="text"
            code={`bg-primary
text-primary
border-primary

bg-background
text-foreground

bg-muted
text-muted-foreground

bg-card
text-card-foreground

bg-destructive
bg-success
bg-warning
bg-info`}
          />

          <p className="text-foreground text-sm leading-6">
            Semantic tokens let the AI work with your application&apos;s theme
            instead of choosing colours from a Tailwind palette, so pages follow
            your brand colour and dark mode automatically. Effects are coloured
            with the same tokens.
          </p>
        </DocSection>

        {/* =====================================================
            AI WORKFLOW
        ====================================================== */}

        <DocSection
          icon={Bot}
          title="How AI Uses MCP"
          description="A typical request, from an empty folder to a finished page."
        >
          <CodeBlock
            language="text"
            code={`User:
"Build a landing page for my bakery with Neuctra UI."

        ↓
neuctra-ui-setup          analyze, then set up Neuctra UI + effects
        ↓
neuctra-ui-page-builder   returns questions
        ↓
AI asks you               style, animation, main action, audience, colour
        ↓
neuctra-ui-page-builder   with your answers: layout, components,
                          rules, SEO and the effects plan
        ↓
get-neuctra-ui-component  exact props for each component it uses
        ↓
AI builds the page        installs the planned effects, uses
                          Neuctra components and theme tokens
        ↓
validate-ui-code          checks the result`}
          />

          <p className="text-foreground text-sm leading-6">
            You don&apos;t have to paste Neuctra UI documentation into your
            prompts. The server also tells your assistant this workflow when it
            connects, so it uses Neuctra UI for website and page requests even if
            you don&apos;t name it.
          </p>
        </DocSection>

        {/* =====================================================
            EXAMPLES
        ====================================================== */}

        <DocSection
          icon={Sparkles}
          title="Example Requests"
          description="After connecting MCP, ask your assistant in plain words."
        >
          <CodeBlock
            language="text"
            code={`Set up this project with Neuctra UI.

Build a landing page for my bakery.

Build a premium, animated homepage for a boutique hotel.

Create a sales analytics dashboard for my team.

Build a settings page where admins manage members and roles.

Add an animated background from React Bits behind the hero, in my brand colour.

Find the best Neuctra UI component for selecting a date range.

Check this page with validate-ui-code.`}
          />
        </DocSection>

        {/* =====================================================
            LOCAL MCP
        ====================================================== */}

        <DocSection
          icon={Terminal}
          title="Advanced: Local MCP"
          description="Run the MCP server locally when you need a local development setup."
        >
          <p className="text-foreground text-sm leading-6">
            Use the local server when you want your assistant to set up your
            project: <code className="text-primary">neuctra-ui-setup</code>{" "}
            installs packages and edits files, which only works on your own
            computer. All other tools work the same on the hosted server.
          </p>

          <CodeBlock
            language="bash"
            code={`npx -y @neuctra/ui-mcp`}
          />

          <p className="text-secondary text-sm leading-6">
            MCP clients can launch the package automatically, so you normally
            don't need to install it globally.
          </p>

          <FrameworkTitle>
            Example Local Configuration
          </FrameworkTitle>

          <CodeBlock
            language="json"
            code={`{
  "mcpServers": {
    "neuctra-ui": {
      "command": "npx",
      "args": ["-y", "@neuctra/ui-mcp"]
    }
  }
}`}
          />
        </DocSection>

        {/* =====================================================
            LOCAL DEVELOPMENT
        ====================================================== */}

        <DocSection
          icon={Settings}
          title="Developing the MCP Server"
          description="Contributors can run the MCP package directly from a local checkout."
        >
          <CodeBlock
            language="bash"
            code={`npm install
npm start`}
          />

          <p className="text-foreground text-sm leading-6">
            An MCP server normally waits for an MCP client to communicate
            with it. Seeing little or no output in the terminal can therefore
            be normal.
          </p>

          <FrameworkTitle>
            Local Server Configuration
          </FrameworkTitle>

          <CodeBlock
            language="json"
            code={`{
  "mcpServers": {
    "neuctra-ui": {
      "command": "node",
      "args": [
        "/absolute/path/to/neuctra-ui-mcp/bin/cli.mjs"
      ]
    }
  }
}`}
          />
        </DocSection>

        {/* =====================================================
            REGISTRY
        ====================================================== */}

        <DocSection
          icon={Settings}
          title="Component Registry"
          description="Neuctra UI MCP uses structured component information to provide reliable answers."
        >
          <p className="text-foreground text-sm leading-6">
            Neuctra UI component information is maintained in a structured
            registry. The MCP server uses this data when responding to AI
            requests.
          </p>

          <CodeBlock
            language="text"
            code={`Neuctra UI source
       │
       ▼
Component registry
       │
       ▼
Neuctra UI MCP
       │
       ▼
AI assistant`}
          />

          <p className="text-secondary text-sm leading-6">
            This allows the AI to query structured component knowledge rather
            than trying to reverse-engineer the library from scratch.
          </p>
        </DocSection>

        {/* =====================================================
            TROUBLESHOOTING
        ====================================================== */}

        <Container className="border-t border-border pt-6 space-y-8">
          <div className="flex items-center gap-3">
            <HelpCircle
              className="text-primary"
              size={18}
            />

            <Text as="h2" size="2xl" weight={700}>
              Troubleshooting
            </Text>
          </div>

          <Trouble
            title="The remote MCP server isn't connecting"
            description="Check that your AI application supports remote MCP servers and that you entered the complete endpoint."
          >
            <CodeBlock
              language="text"
              code={REMOTE_MCP_URL}
            />
          </Trouble>

          <Trouble
            title="The AI isn't using Neuctra UI"
            description="Make sure the MCP connection is active and ask the AI explicitly to use Neuctra UI components."
          />

          <Trouble
            title="The AI is guessing component props"
            description="Ask the AI to inspect the component through MCP before generating the implementation. Also verify that the MCP tools are visible to the AI client."
          />

          <Trouble
            title="The local MCP server doesn't show anything"
            description="This can be normal. MCP servers wait for an MCP client instead of behaving like interactive terminal applications."
          />

          <Trouble
            title="Local changes aren't reflected"
            description="If you're developing the MCP package locally, regenerate or synchronize the component registry after changing component APIs."
          />

          <Trouble
            title="Setup didn't change my project"
            description="neuctra-ui-setup only works with the local MCP server (npx -y @neuctra/ui-mcp). The hosted server runs on Cloudflare and cannot reach the files on your computer."
          />

          <Trouble
            title="The AI wrote code without asking me anything"
            description="Make sure it called neuctra-ui-page-builder or neuctra-ui-design-from-prompt and answered the questions they return. Ask it to use the Neuctra UI page builder and ask you the design questions first."
          />

          <Trouble
            title="The AI can't find Aceternity UI or React Bits components"
            description="Restart your assistant after setup so it loads the shadcn MCP server, and check that components.json lists the @aceternity and @react-bits registries."
          />

          <Trouble
            title="MCP stopped working after configuration changes"
            description="Restart your AI application after changing MCP configuration so it can initialize the connection again."
          />
        </Container>

        {/* =====================================================
            FAQ
        ====================================================== */}

        <ComponentFaq qa={mcpFaq} />

        {/* =====================================================
            FINAL
        ====================================================== */}

        <Container className="border-t border-border pt-6">
          <div className="flex items-start gap-3">
            {createElement(CheckCircle2, {
              className: "text-primary mt-1",
              size: 20,
            })}

            <div>
              <Text
                as="h2"
                size="xl"
                weight={700}
                className="mb-2"
              >
                You're Ready
              </Text>

              <Text
                size="sm"
                color="muted"
                className="leading-6"
              >
                Connect Neuctra UI MCP to your AI coding assistant and let it set
                up your project, ask what you want, and build professional,
                animated, responsive pages with Neuctra UI.
              </Text>
            </div>
          </div>
        </Container>
      </div>
    </div>
  );
};

/* =========================================================
   COMPONENTS
========================================================= */

const DocSection = ({
  icon: Icon,
  title,
  description,
  children,
}) => (
  <div className="space-y-4">
    <div className="flex items-center gap-3">
      {createElement(Icon, {
        className: "text-primary",
        size: 18,
      })}

      <h2 className="text-lg font-semibold text-foreground">
        {title}
      </h2>
    </div>

    <p className="text-foreground text-sm leading-6">
      {description}
    </p>

    <div className="space-y-4">
      {children}
    </div>
  </div>
);

const FrameworkTitle = ({ children }) => (
  <h3 className="pt-2 text-sm font-semibold text-primary">
    {children}
  </h3>
);

const Benefit = ({
  title,
  description,
}) => (
  <div className="border border-border rounded-lg p-4 space-y-2">
    <h3 className="text-sm font-semibold text-foreground">
      {title}
    </h3>

    <p className="text-foreground text-sm leading-6">
      {description}
    </p>
  </div>
);

const InfoRow = ({
  title,
  value,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border border-border rounded-lg px-4 py-3">
    <span className="text-sm text-foreground">
      {title}
    </span>

    <code className="text-sm text-primary break-all">
      {value}
    </code>
  </div>
);

const ToolCard = ({
  name,
  description,
  input,
  useCase,
}) => (
  <div className="border border-border rounded-lg p-4 space-y-4">
    <div>
      <h3 className="text-base font-semibold text-primary">
        <code>{name}</code>
      </h3>

      <p className="text-foreground text-sm mt-2 leading-6">
        {description}
      </p>
    </div>

    <CodeBlock
      language="json"
      code={input}
    />

    <p className="text-secondary text-sm leading-6">
      <span className="font-semibold text-foreground">
        When to use:
      </span>{" "}
      {useCase}
    </p>
  </div>
);

const Trouble = ({
  title,
  description,
  children,
}) => (
  <div>
    <Text
      as="h3"
      size="lg"
      weight={600}
      className="mb-2"
    >
      {title}
    </Text>

    <Text
      size="sm"
      color="muted"
      className="mb-3 leading-6"
    >
      {description}
    </Text>

    {children}
  </div>
);

export default McpDocPage;
