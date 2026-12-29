import Link from "next/link";
import { ArrowRight, Globe } from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { MCP_ADDRESS, MCP_CLAUDE, MCP_JSON } from "@/lib/mcp";

const link = "text-primary underline";

export default function HttpMcpPage() {
  return (
    <div className="min-h-screen space-y-10">
      <header className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/50 px-3 py-1 text-xs text-secondary"><Globe size={14} className="text-primary" aria-hidden="true" /> Hosted, nothing to install</div>
        <h1 className="text-4xl font-bold">Connect the Neuctra UI MCP</h1>
        <p className="max-w-3xl leading-7 text-secondary">One address for every AI tool. You need a free API key, and new blocks and fixes reach you without an update.</p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">1. Create an API key</h2>
        <p className="text-sm leading-6 text-secondary"><Link href="/signup" className={link}>Create a free account</Link>, verify your email, then make a key on the <Link href="/dashboard/keys" className={link}>API keys page</Link>. That page also shows the commands below with your key filled in.</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">2. Connect your AI tool</h2>
        <h3 className="font-semibold">Claude Code</h3>
        <CodeBlock language="bash" code={MCP_CLAUDE} />
        <h3 className="font-semibold">Cursor and other tools</h3>
        <CodeBlock language="json" code={MCP_JSON} />
        <p className="text-sm leading-6 text-secondary">Setting names differ between tools. What they need is the address, <code className="text-primary">{MCP_ADDRESS}</code>, and an <code className="text-primary">Authorization</code> header with <code className="text-primary">Bearer</code> and your key. Use one key per machine and never commit it to git.</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">3. Ask for a page</h2>
        <CodeBlock language="text" code="Set up this project with Neuctra UI, then build a landing page for my bakery." />
        <p className="text-sm leading-6 text-secondary">The server cannot see or change your files. It gives your assistant the exact commands and code, and your assistant applies them in your project.</p>
        <Link href="/docs/mcp" className="inline-flex items-center gap-2 text-sm text-primary">See every tool <ArrowRight size={14} aria-hidden="true" /></Link>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Moving from npx @neuctra/ui-mcp?</h2>
        <p className="text-sm leading-6 text-secondary">The local package gets no more updates. Remove the old <code className="text-primary">neuctra-ui</code> entry from your tool&apos;s MCP settings and add the one above.</p>
      </section>
    </div>
  );
}
