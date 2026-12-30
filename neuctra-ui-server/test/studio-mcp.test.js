import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../src/app.js";
import { normalizeAny } from "../src/studio.js";
import { projectId, projectMarkdown } from "../src/studio-mcp.js";
import { fakeAuthix } from "./fake-authix.js";

test("projectId takes only Studio links and ids", () => {
  assert.equal(projectId("https://ui.neuctra.com/studio#abc-1"), "abc-1");
  assert.equal(projectId("https://ui.neuctra.com/app-studio#abc-1"), "abc-1");
  assert.equal(projectId("https://ui.neuctra.com/web-app-studio#abc-1"), "abc-1");
  assert.equal(projectId(" abc-1 "), "abc-1");
  for (const link of ["https://ui.neuctra.com/studio", "https://ui.neuctra.com/studio#", "../keys", "a/b", ""]) assert.equal(projectId(link), null, link);
});

test("a large project lists its sections, then returns the ones asked for", () => {
  const part = (id) => ({ id, name: id, code: `function Section() { const [a] = useState(1); return <Button>${"x".repeat(15_000)}</Button>; }`, uses: { ui: ["Button"], icons: [] } });
  const site = { name: "Big", spec: { format: "html", kind: "site", sections: ["one", "two", "three", "four", "five"].map(part) } };
  const all = projectMarkdown(site);
  assert.match(all, /`five`/);
  assert.ok(!all.includes("function Section"), "no code until asked");
  const two = projectMarkdown(site, ["two"]);
  assert.equal(two.match(/function Section/g).length, 1);
  assert.match(two, /import \{ useState \} from "react";\nimport \{ Button \} from "@neuctra\/ui";/);
  assert.match(projectMarkdown(site, ["nope"]), /No section nope/);
});

test("a saved project keeps every component its code uses", () => {
  const site = { name: "A", spec: { format: "html", kind: "site", sections: [{ id: "a", name: "A", code: "function Section() { return <CommandPalette />; }", uses: { ui: ["CommandPalette", "NotReal"], icons: [] } }] } };
  assert.match(projectMarkdown(site), /import \{ CommandPalette \} from "@neuctra\/ui";/);
});

test("a gallery page keeps its own look, icon names and motion imports", () => {
  const code = "function Section() { const still = useReducedMotion(); return <motion.div><House2 /></motion.div>; }";
  const site = { name: "A", spec: { format: "html", kind: "site", style: { own: true }, sections: [{ id: "a", name: "A", code, uses: { ui: [], icons: ["House as House2"], motion: ["motion", "useReducedMotion"] } }] } };
  const text = projectMarkdown(site);
  assert.match(text, /import \{ House as House2 \} from "lucide-react";/);
  assert.match(text, /import \{ motion, useReducedMotion \} from "framer-motion";/);
});

test("a template's app keeps one shell, and its screens are explained", () => {
  const show = (name) => `function Section({ show }) {\n  return show("${name}");\n}`;
  const spec = normalizeAny({ format: "html", kind: "app", studio: "app", sections: [
    { id: "app-shell", name: "Ladle", shell: true, inNav: true, code: "const PAGES = {};" },
    { id: "second", name: "Second", shell: true, code: "x" },
    { id: "home", name: "Food", inNav: true, icon: "House", code: show("home") },
    { id: "faq", name: "FAQ", screen: "home", code: "function Section() { return null; }" },
    { id: "lost", name: "Lost", screen: "app-shell", code: "function Section() { return null; }" },
  ] });
  assert.deepEqual(spec.sections.map(({ shell }) => Boolean(shell)), [true, false, false, false, false]);
  assert.equal(spec.sections[0].inNav, false);
  assert.equal(spec.sections[3].screen, "home");
  assert.equal(spec.sections[4].screen, undefined, "nothing goes on the shell");
  const text = projectMarkdown({ name: "A", spec });
  assert.match(text, /`app-shell`: Ladle \(app shell\)/);
  assert.match(text, /4\. The part marked app shell/);
  const web = normalizeAny({ format: "html", kind: "app", studio: "web", sections: [{ id: "home", name: "Home", inNav: true, icon: "House", code: "function Section() { return null; }" }] });
  assert.equal(web.studio, "web", "a web app stays in Web App Studio");
  assert.match(projectMarkdown({ name: "B", spec: web }), /project \(web app\)[\s\S]*4\. This is a web app/);
  assert.equal(spec.studio, undefined, "a mobile app has no mark");
});

test("hosted MCP opens the key owner's projects and nobody else's", async () => {
  const config = { production: false, authix: { appId: "app" }, sessionSecret: "x".repeat(40), clientOrigins: [], cookieSameSite: "lax", adminToken: "a".repeat(40), accountUrl: "" };
  const server = createApp({ config, authix: fakeAuthix() }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;
  const request = async (path, body, headers) => {
    const res = await fetch(base + path, { method: "POST", headers: { "content-type": "application/json", "x-neuctra-client": "1", ...headers }, body: JSON.stringify(body) });
    return { cookie: res.headers.get("set-cookie")?.split(";")[0], body: await res.json() };
  };
  const account = async (email) => {
    const cookie = (await request("/auth/signup", { name: "A", email, password: "correct horse" })).cookie;
    const verified = (await request("/auth/verify-email", { otp: "123456" }, { cookie })).cookie;
    const { key, record } = (await request("/keys", { name: "k" }, { cookie: verified })).body;
    return { cookie: verified, key, keyId: record.id };
  };
  const open = async (key, args) => {
    const { body } = await request("/mcp", { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "open-neuctra-studio-project", arguments: args } }, { authorization: `Bearer ${key}`, accept: "application/json, text/event-stream" });
    return { text: body.result.content[0].text, isError: Boolean(body.result.isError) };
  };
  try {
    const ada = await account("ada@example.com");
    const bob = await account("bob@example.com");
    const spec = { format: "html", kind: "site", title: "Cafe", css: "html:root{--primary:#c2410c;}", sections: [{ id: "hero", name: "Hero", code: "function Section() { return <Button>Book</Button>; }", uses: { ui: ["Button"], icons: [] } }] };
    const { site } = (await request("/studio/sites", { name: "My cafe", spec }, { cookie: ada.cookie })).body;
    const link = `https://ui.neuctra.com/studio#${site.id}`;

    const mine = await open(ada.key, { link });
    assert.equal(mine.isError, false);
    assert.match(mine.text, /^# My cafe/);
    assert.match(mine.text, /--primary:#c2410c/, "the look arrives as CSS");
    assert.match(mine.text, /<Button>Book<\/Button>/);

    const theirs = await open(bob.key, { link });
    assert.equal(theirs.isError, true, "another account's key is refused");
    assert.ok(!theirs.text.includes("cafe"), "and learns nothing about the project");

    const record = await open(ada.key, { link: ada.keyId });
    assert.equal(record.isError, true, "other records, such as API keys, never open");

    const names = async () => (await request("/mcp", { jsonrpc: "2.0", id: 1, method: "tools/list" }, { authorization: `Bearer ${ada.key}`, accept: "application/json, text/event-stream" })).body.result.tools.map(({ name }) => name);
    assert.ok((await names()).includes("open-neuctra-studio-project"));
  } finally {
    server.close();
  }
});
