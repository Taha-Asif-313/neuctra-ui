// Self-check for neuctra-ui-setup: node mcp/scripts/check-setup.mjs
// The MCP is hosted, so no tool may read or write files or start programs on the server.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FRAMEWORKS, setupNeuctraUi } from "../src/tools/neuctra-ui-setup/index.mjs";
import { loadDataFromDisk } from "../src/load-data.mjs";

const src = fileURLToPath(new URL("../src", import.meta.url));
for (const file of fs.readdirSync(src, { recursive: true }).filter((name) => name.endsWith(".mjs") && name !== "load-data.mjs")) {
  assert.doesNotMatch(fs.readFileSync(path.join(src, file), "utf8"), /["'](node:)?(fs|child_process)(\/promises)?["']/, `${file} must not touch files or programs`);
}

const { theme } = loadDataFromDisk();
const setup = (input) => setupNeuctraUi({ action: "setup", ...input }, { theme });
assert.ok(setupNeuctraUi({}).look.length, "analyze says what to check");
assert.equal(setup({}).needsInput, "framework");
assert.equal(setup({ framework: "vite", project: "empty" }).needsInput, "siteType");
assert.equal(setup({ framework: "vite", project: "empty", siteType: "services" }).needsInput, "seo");
assert.equal(setup({ framework: "vite", project: "empty", siteType: "services", seo: "pro" }).needsInput, "siteDetails");
assert.equal(setup({ framework: "vite", project: "empty", primaryColor: '#fff"; rm -rf ~' }).needsInput, "primaryColor", "nothing odd reaches a command");

const details = { siteType: "services", seo: "pro", siteName: 'Joe\'s "Best" </script> Pipes', siteDescription: "Plumbing in Leeds." };
for (const framework of FRAMEWORKS) {
  for (const language of ["ts", "js"]) {
    const made = setup({ framework, language, project: "empty", ...details, primaryColor: "#2563eb" });
    assert.equal(made.commands.length, 3, "scaffold, CLI, utilities");
    assert.ok(made.commands[1].includes("#2563eb") && made.ifTheCliFails.css.includes("#2563eb"));
    assert.ok(made.files["components.json"] && made.files["neuctra.config.json"]);
    assert.ok(!JSON.stringify(made).includes("undefined"), `${framework} ${language}`);
    JSON.parse(made.files["components.json"]);
  }
}
const next = setup({ framework: "nextjs", project: "empty", ...details });
assert.deepEqual(Object.keys(next.files).filter((name) => /app|site/.test(name)), ["src/lib/site.ts", "src/app/robots.ts", "src/app/sitemap.ts", "src/app/manifest.ts", "src/components/seo/site-json-ld.tsx"]);
assert.ok(next.files["src/components/seo/site-json-ld.tsx"].includes('"\\\\u003c"'));

const routes = (made) => ["robots", "sitemap", "manifest"].map((name) => made.files[`src/app/${name}.ts`].includes("force-static"));
assert.deepEqual(routes(next), [false, false, false], "Cache Components rejects the dynamic line");
assert.deepEqual(routes(setup({ framework: "nextjs", project: "empty", ...details, staticExport: true })), [true, true, true], "static export needs it");

const kept = setup({ framework: "nextjs", project: "has-neuctra" });
assert.ok(!kept.commands.some((command) => command.includes("ui-cli")), "an existing theme is kept");
assert.equal(setup({ framework: "vite", project: "existing", siteType: "classic", seo: "none" }).files["components.json"], undefined, "classic sites get no effects");

const fixes = setupNeuctraUi({ action: "fix-effects", installed: ["meteors", "aurora-background", "beams"] });
assert.equal(fixes.fixes.length, 1);
assert.equal(fixes.appendToEffectsCss.length, 2);
assert.ok(fixes.replaceFiles["components/ui/aurora-background.tsx"] && fixes.steps.at(-1).includes("beams"));
console.log("setup: all checks passed");
