/* Pages for nav.test.mjs, opened as /#<id>. */
import React, { lazy, Suspense, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import * as UI from "@lib";
import { say } from "./say";

/* See high.cases.tsx: how a Server Component page hands components over. */
const asReference = (Component: any) => lazy(() => Promise.resolve({ default: Component }));
const TabRef = asReference(UI.Tab);

const labels = (n: number) => Array.from({ length: n }, (_, i) => `Tab ${i}`);
const Tabs = ({ n = 3, inner, tab, ...props }: any) => (
  <UI.Tabs onTabChange={(i) => say("tab", i)} {...props}>
    <UI.TabList>{labels(n).map((t) => <UI.Tab key={t} {...tab}>{t}</UI.Tab>)}</UI.TabList>
    <UI.TabPanels>{labels(n).map((t, i) => <UI.TabPanel key={t} index={i}>panel {i}{i === n - 1 && inner}</UI.TabPanel>)}</UI.TabPanels>
  </UI.Tabs>
);
/** Shows the server HTML of `node`; the button hydrates it. */
const Server = ({ node }: { node: React.ReactNode }) => {
  const [html] = useState(() => renderToString(node));
  return (
    <>
      <button id="hydrate" onClick={() => hydrateRoot(document.getElementById("server")!, node, { onRecoverableError: (e) => say("hydration", String(e)) })}>hydrate</button>
      <div id="server" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
};
/** The same, in a document of its own, so that inline scripts run as they do on a real page. */
const ServerPage = ({ node, head = "" }: { node: React.ReactNode; head?: string }) => {
  const [doc] = useState(() => `${head}<div id="server">${renderToString(node)}</div><p>below</p>`);
  return <iframe srcDoc={doc} />;
};
const ThemeInfo = ({ id }: { id: string }) => {
  const theme = UI.useTheme();
  return <div id={id} className="bg-background text-foreground"><button onClick={theme.toggle}>{id} {theme.mode}</button></div>;
};
const shell = { sidebar: <a href="#there">there</a>, children: "page" };
const Long = ({ ids, last = 100 }: { ids: string[]; last?: number }) => (
  <>{ids.map((id, i) => <section key={id} style={{ height: i ? last : 900 }}><h2 id={id}>{id}</h2></section>)}</>
);
const heads = (ids: string[]) => ids.map((id) => ({ id, text: `Go ${id}`, level: 2 }));
const secs = ["s1", "s2", "s3", "s4"];
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const bar = <UI.AnnouncementBar storageKey="bar" dismissible>News</UI.AnnouncementBar>;

export const cases: Record<string, () => React.ReactNode> = {
  N5: () => <Server node={<Tabs />} />,
  N5count: () => <Tabs tabCount={3} />,
  N5server: () => (
    <Suspense>
      <UI.Tabs>
        <UI.TabList><div><TabRef>A</TabRef><TabRef>B</TabRef></div><><TabRef>C</TabRef></></UI.TabList>
        <UI.TabPanel index={0}>a</UI.TabPanel><UI.TabPanel index={2}>c</UI.TabPanel>
      </UI.Tabs>
    </Suspense>
  ),
  N5html: () => <Server node={<UI.Tabs defaultActive={2}><UI.TabList><div><UI.Tab>A</UI.Tab><UI.Tab>B</UI.Tab></div><><UI.Tab>C</UI.Tab></>{null}<UI.Tab>D</UI.Tab></UI.TabList></UI.Tabs>} />,
  N6: () => <Tabs mobileVariant="drawer" />,
  N7: () => <Tabs n={20} />,
  N8() {
    const [list, setList] = useState(["a", "b", "c"]);
    return (
      <UI.Tabs>
        <UI.TabList>{list.map((x, i) => <UI.Tab key={x} index={i}>{x}</UI.Tab>)}</UI.TabList>
        {list.map((x, i) => <UI.TabPanel key={x} index={i}>panel {x}</UI.TabPanel>)}
        <button id="remove" onClick={() => setList(["b", "c"])}>remove</button>
      </UI.Tabs>
    );
  },
  N10: () => <Tabs defaultActive={2} inner={<UI.Tabs><UI.TabList><UI.Tab>x</UI.Tab><UI.Tab>y</UI.Tab><UI.Tab>z</UI.Tab></UI.TabList></UI.Tabs>} />,
  N11: () => <Tabs />,
  N12: () => <Tabs fullWidth />,
  N13: () => <ServerPage head={`<script>${UI.getThemeScript({ attribute: "both" })}</script>`} node="x" />,
  N15: () => <Server node={<UI.ThemeProvider attribute="data-theme"><p>hi</p></UI.ThemeProvider>} />,
  N16: () => (
    <UI.ThemeProvider defaultMode="light"><ThemeInfo id="outer" />
      <UI.ThemeProvider defaultMode="light" applyTo="wrapper"><ThemeInfo id="inner" /></UI.ThemeProvider>
      <UI.ThemeProvider mode="light" onModeChange={(m) => say(m)}><ThemeInfo id="fixed" /></UI.ThemeProvider>
      <UI.ThemeProvider defaultMode="light" applyTo="wrapper" storageKey="mine"><ThemeInfo id="own" /></UI.ThemeProvider>
    </UI.ThemeProvider>
  ),
  N17: () => (
    <UI.ThemeProvider mode="dark">
      <UI.ThemeProvider mode="light" applyTo="wrapper"><ThemeInfo id="inner" /><Tabs mobileVariant="drawer" mobileBreakpoint={5000} /></UI.ThemeProvider>
    </UI.ThemeProvider>
  ),
  N18: () => <UI.AppShell {...shell} defaultMobileSidebarOpen onMobileSidebarOpenChange={(o) => say("open", o)}><div style={{ height: 3000 }}><button>first</button></div></UI.AppShell>,
  N19: () => <UI.AppShell sidebar={<><a href="#there" onClick={(e) => { e.preventDefault(); say("route"); }}>there</a><Tabs mobileVariant="drawer" onTabChange={undefined} /></>}>page</UI.AppShell>,
  N20: () => <UI.AppShell sidebar={<UI.Sidebar collapsible sections={[{ items: [{ id: "a", label: "A" }] }]} />}><p id="page">page</p></UI.AppShell>,
  N21: () => (
    <>
      <UI.Breadcrumb items={[{ label: "Shop", href: "#shop", onClick: () => say("shop") }, { label: "Now" }]} />
      <UI.Sidebar sections={[{ items: [{ id: "a", label: "Side", href: "#side" }] }]} onSelect={(id, e) => { say(id); e?.preventDefault(); }} />
    </>
  ),
  N22: () => <div style={{ display: "flex" }}><UI.TableOfContents headings={heads(secs)} /><div><h2 id="s1">s1</h2><h2 id="s2">s2</h2></div></div>,
  N22short: () => <div style={{ display: "flex" }}><UI.TableOfContents headings={heads(secs)} onActiveChange={(id) => say(id)} /><div style={{ flex: 1 }}><Long ids={secs} /></div></div>,
  N22box: () => (
    <div style={{ height: 500 }}><UI.AppShell contained sidebar={<UI.TableOfContents headings={heads(secs)} />}><Long ids={secs} last={700} /></UI.AppShell></div>
  ),
  N23: () => <><UI.Wizard steps={[{ title: "A", content: "a" }]} onFinish={async () => { throw new Error("500"); }} onError={(e) => say("error", (e as Error).message)} /></>,
  N23log: () => <UI.Wizard steps={[{ title: "A", content: "a" }]} onFinish={async () => { throw new Error("500"); }} />,
  N24: () => <UI.Wizard steps={[{ title: "A", content: "a", validate: () => sleep(200).then(() => false) }, { title: "B", content: "b" }]} />,
  N25: () => <UI.Progress label="x" />,
  N26: () => <><UI.Progress value={50} aria-label="Upload" aria-valuetext="half" id="bar" /><UI.Progress max={0} value={3} showValue label="none" /></>,
  N27: () => <><UI.Skeleton id="a" className="h-8 w-32" /><UI.Skeleton id="b" variant="circular" className="h-16 w-16" /><UI.Skeleton id="c" variant="circular" /><UI.Skeleton id="d" variant="rectangular" width={50} /><UI.Skeleton id="e" lines={2} height={30} /></>,
  N28: () => <><UI.Text className="text-destructive">red</UI.Text><UI.Text as="a" color="muted">muted</UI.Text><p className="text-destructive">ref red</p><p className="text-muted-foreground">ref muted</p></>,
  N29: () => <>{bar}<p id="below">below</p></>,
  N29server: () => <ServerPage node={bar} />,
  N29hydrate: () => <Server node={bar} />,
  N30: () => (
    <>
      <UI.Tabs variant="outline"><UI.TabList><UI.Tab>t-outline</UI.Tab></UI.TabList></UI.Tabs>
      <UI.Tabs variant="underline"><UI.TabList><UI.Tab>t-underline</UI.Tab></UI.TabList></UI.Tabs>
      <UI.TableOfContents headings={[{ id: "x", text: "t-toc", level: 1 }]} />
      <UI.Text color="primary">t-text</UI.Text>
      <UI.BottomNavigation position="static" items={[{ id: "a", label: "t-nav", icon: null }]} />
      <UI.Badge variant="outline" text="t-badge" /><UI.Badge variant="soft" text="t-soft" />
      <UI.Sidebar activeId="a" sections={[{ items: [{ id: "a", label: "t-side", badge: "t-in" }, { id: "b", label: "t-other", badge: "t-quiet" }] }]} />
      <UI.Stepper activeStep={0} steps={[{ label: "x", icon: "t-step" }]} />
      {(["info", "success", "warning", "error"] as const).map((type) => <UI.Callout key={type} type={type} title={`t-${type}`} />)}
      <UI.Kbd>t-kbd</UI.Kbd>
    </>
  ),
  N32: () => { (window as any).script = UI.getThemeScript({ storageKey: "</script><script>alert(1)</script>" }); return null; },
  N33: () => <><UI.ThemeToggleButton context={{ isDark: true, toggleTheme() {} }} /><Server node={<UI.ThemeToggleButton context={{ isDark: false, toggleTheme() {} }} />} /></>,
  N34: () => (
    <UI.ThemeProvider defaultMode="light" applyTo="wrapper" disableTransitionOnChange>
      <ThemeInfo id="inner" /><div id="slow" className="bg-background" style={{ transition: "background-color 2s", height: 20 }} />
    </UI.ThemeProvider>
  ),
  N35: () => <UI.AppShell {...shell} />,
  N36: () => {
    useState(() => say(renderToString(<><UI.AppShell {...shell} defaultMobileSidebarOpen />{bar}</>)));
    return null;
  },
  N37: () => <UI.AppShell sidebar=""><div style={{ height: 200 }}><UI.AppShell contained sidebar="">inner</UI.AppShell></div><UI.AppShell sidebar="" mainId="mine">nested</UI.AppShell></UI.AppShell>,
  N38() {
    const [all, setAll] = useState(["one", "two", "three"]);
    return <><UI.Accordion defaultOpen={[0, 1]} items={all.map((id) => ({ id, title: id, content: `text ${id}` }))} /><button id="filter" onClick={() => setAll(["two", "three"])}>filter</button></>;
  },
  N39: () => <UI.Accordion items={[{ title: "head", content: <div style={{ position: "relative" }}>text<div id="menu" style={{ position: "absolute", top: 60 }}>menu</div><a href="#x">link</a></div> }]} />,
  N42: () => <div><UI.Wizard steps={["A", "B"].map((title) => ({ title, content: <div style={{ height: 3000 }}>{title}</div> }))} /></div>,
  N43() {
    const [error, setError] = useState<string | null>("err1");
    return <><UI.Callout dismissible open={error !== null} onDismiss={() => setError(null)}>{error}</UI.Callout><button id="again" onClick={() => setError("err2")}>again</button></>;
  },
  N44: () => <UI.Breadcrumb separator="/" maxItems={2} items={["a", "b", "c", "d"].map((label) => ({ label }))} />,
  N44plain: () => <UI.Breadcrumb items={[{ label: "plain" }, { label: "now" }]} />,
  N45: () => <><UI.Container id="a" className="w-1/2">x</UI.Container><UI.Container id="b" className="mx-4">x</UI.Container></>,
  N46: () => <div style={{ color: "rgb(1, 2, 3)" }}><UI.Spinner /><UI.Spinner className="text-white" /></div>,
  N48: () => <>{(["sm", "md", "lg"] as const).map((size) => <p key={size} style={{ padding: 20 }}><UI.Badge removable size={size} label={size} onRemove={() => say(size)} /></p>)}</>,
  N49() {
    const [tag, setTag] = useState("");
    return <><UI.Badge ref={(el: any) => { if (el) setTag(el.id); }} id="b1" aria-label="Star" icon={<i>*</i>} onClick={() => say("click")} notificationDot dotColor="rgb(1, 2, 3)" dotClassName="dot" /><output>{tag}</output></>;
  },
  N50: () => <><UI.Stepper activeStep={1} steps={[{ label: "one" }, { label: "two" }]} /><UI.Stepper orientation="vertical" activeStep={1} steps={[{ label: "one" }, { label: "two" }]} /><UI.Timeline items={[{ title: "t1", status: "done" }, { title: "t2", status: "active" }, { title: "t3" }]} /></>,
  N51: () => <><UI.CardHeader title="card" headingLevel={2} /><UI.EmptyState title="empty" headingLevel={2} /><UI.Wizard headingLevel={2} steps={[{ title: "wiz", content: "" }]} /><UI.Timeline headingLevel={2} items={[{ title: "time" }]} /></>,
  N52: () => <UI.Divider label="OR" />,
  N53: () => <><Tabs transitionDuration={100} className="first" /><Tabs transitionDuration={900} className="second" /></>,
  N54: () => <><UI.SkipLink href="#mine">skip</UI.SkipLink><UI.TableOfContents headings={heads(["mine"])} /><div id="main-content">default</div><div id="mine">mine</div></>,
  N56: () => (
    <>
      <Tabs tab={{ style: { letterSpacing: 3 }, activeStyle: { opacity: 0.5 }, inactiveStyle: { opacity: 0.4 } }} />
      <UI.Accordion borderColor="rgb(1, 2, 3)" radius={20} shadow="rgb(1, 2, 3) 0px 0px 0px 2px" itemClassName="item" items={[{ title: "a", content: "b" }]} />
    </>
  ),
};
