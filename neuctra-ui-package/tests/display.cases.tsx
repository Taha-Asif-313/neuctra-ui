/* Pages for display.test.mjs, opened as /#<id>. */
import React, { useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import * as UI from "@lib";
import { say } from "./say";

/** Server-renders the element, waits (so an image can fail first), then hydrates it. */
const Hydrated = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => (
  <div
    ref={(node) => {
      if (!node || node.childNodes.length) return;
      node.innerHTML = renderToString(children);
      setTimeout(() => hydrateRoot(node, children, { onRecoverableError: (e) => say("hydration", String(e)) }), delay);
    }}
  />
);
const Slides = (n: number) => Array.from({ length: n }, (_, i) => <div key={i} style={{ height: 80 }}>Slide text {i + 1}</div>);
const rows = (...names: unknown[]) => names.map((name) => ({ name }));
const nameColumn = [{ key: "name", header: "Name" }];
const Sorted = ({ data, id, ...column }: any) => (
  <div id={id}><UI.DataTable sortable defaultSort={{ key: "name", direction: "asc" }} columns={[{ ...nameColumn[0], ...column }]} data={data} /></div>
);
const two = [{ label: "Archive", onClick: () => say("archive") }];
const NativeTree = [{ id: "a", label: <>Alpha <input id="field" /></> }, { id: "b", label: "Beta" }];

export const cases: Record<string, () => React.ReactNode> = {
  D7() {
    const [page, setPage] = useState(5);
    return <><UI.Pagination page={page} totalPages={2} onPageChange={(p) => { say(p); setPage(p); }} />
      <UI.DataTable columns={nameColumn} data={rows("A")} pagination={{ page: 3, totalPages: 1, onPageChange: (p) => say("table", p) }} /></>;
  },
  D8() {
    const [n, setN] = useState(5);
    return <><UI.Carousel defaultIndex={4}>{Slides(n)}</UI.Carousel><button id="less" onClick={() => setN(2)}>less</button></>;
  },
  D9() {
    const [n, setN] = useState(0);
    return <><output>{n}</output><UI.Carousel autoPlay={300} loop={false} onIndexChange={(i) => { say(i, n); setN(n + 1); }}>{Slides(3)}</UI.Carousel></>;
  },
  D10: () => <UI.Carousel>{[<input key="a" id="field" defaultValue="ab" />, <button key="b" id="two">two</button>, <p key="c">three</p>]}</UI.Carousel>,
  D11: () => <UI.Carousel autoPlay={1200} onIndexChange={(i) => say(i)}>{[<button key="a" id="one">one</button>, <p key="b">two</p>]}</UI.Carousel>,
  D11reduced: () => <UI.Carousel autoPlay={300} onIndexChange={(i) => say(i)}>{Slides(2)}</UI.Carousel>,
  D12: () => <Hydrated delay={700}><UI.Avatar src="/missing.png" alt="Al Bo" /></Hydrated>,
  D13: () => <><UI.ActivityHeatmap showMonthLabels showWeekdayLabels data={[{ date: "2024-03-05", count: 2 }, { date: "2024-05-05", count: 1 }]} />
    <UI.ActivityHeatmap locale="de-DE" data={[{ date: "2024-05-05", count: 3 }]} /></>,
  D14: () => <UI.ActivityHeatmap data={[{ date: "2024-03-05T00:00:00.000Z", count: 2 }]} />,
  D15: () => <Hydrated><UI.DataTable columns={nameColumn} data={rows(new Date(1970, 0, 1), new Date(2024, 2, 5, 14, 30), <b>bold</b>, new Date(NaN), true, ["a", "b"])} /></Hydrated>,
  D16: () => <>
    <Sorted id="decimals" data={rows("10.5", "10.25", "9")} />
    <Sorted id="money" data={rows("$1,200.00", "$900.00", "-$5")} />
    <Sorted id="negative" data={rows("-5", "-10", "3")} />
    <Sorted id="bigint" data={rows(-5n, -10n, 3n)} />
    <Sorted id="long" data={rows("9007199254740993", "9007199254740992")} />
    <Sorted id="versions" data={rows("1.10.0", "1.9.1", "1.9")} />
    <Sorted id="custom" data={rows("low", "high", "mid")} sortValue={(r: any) => ["low", "mid", "high"].indexOf(r.name)} />
    <Sorted id="nan" data={rows(3, NaN, 1, 5, 2)} />
  </>,
  D17: () => <UI.DataTable selectable onRowClick={(r: any) => say("row", r.name)} data={rows("Acme", "Bolt")}
    columns={[...nameColumn, { key: "x", header: "", cell: () => <button className="del" onClick={() => say("del")}>Del</button> }]} />,
  D19: () => <>
    <UI.Table striped bordered>
      <caption>People</caption>
      <UI.THead><UI.TRow><UI.TH scope="col" className="text-center px-2">Name</UI.TH></UI.TRow></UI.THead>
      <UI.TBody>
        <>
          <UI.TRow id="r1" onClick={() => say("row 1")}><UI.TD colSpan={1} aria-label="cell">One <button onKeyDown={() => {}}>b</button></UI.TD></UI.TRow>
          <UI.TRow id="r2" hoverable={false}><UI.TD>Two</UI.TD></UI.TRow>
        </>
        <UI.TRow id="r3"><UI.TD>Three</UI.TD></UI.TRow>
        <UI.TRow id="r4" striped={false} /><UI.TRow id="r5" className="bg-primary" />
      </UI.TBody>
    </UI.Table>
  </>,
  D21: () => <><UI.Avatar alt="Al B" isOnline className="w-6 h-6" /><UI.Avatar isOffline onClick={() => {}} /></>,
  D23: () => <UI.List defaultActiveItemId="a" items={["Docs", "Blog"].map((text) => ({ text, defaultExpanded: true, subItems: [{ text: "Overview", onClick: () => {}, subItems: [{ text: `${text} deep` }] }] }))} />,
  D24: () => <><UI.List onActiveChange={(id) => say("active", id)} items={[{ id: 1, text: "x" }, { id: 2, text: "y" }]} /><UI.List items={[{ text: "plain" }]} /></>,
  D25: () => <div style={{ width: 400 }}><UI.List items={[{ text: "Click", onClick: () => {} }, { text: "Link", href: "#x" }]} /></div>,
  D27() {
    const [set, setSet] = useState("a");
    return <><UI.VirtualList height={200} items={Array.from({ length: 50 }, (_, i) => ({ id: `${set}${i}` }))} onEndReached={() => { say("end", set); }}
      renderItem={({ item, style }) => <div style={style}>{item.id}</div>} ariaLabel="v" /><button id="switch" onClick={() => setSet("b")}>switch</button></>;
  },
  D28() {
    const [off, setOff] = useState(true);
    const [shown, setShown] = useState(false);
    return <div style={{ width: 320 }}>
      <UI.SwipeActions disabled={off} right={two} onOpenChange={(o) => say("open", o)}><div id="row" style={{ height: 50 }}>Row</div></UI.SwipeActions>
      <div hidden={!shown}><UI.SwipeActions right={two} threshold={400} onOpenChange={(o) => say("wide", o)}><div id="hidden-row" style={{ height: 50 }}>Row</div></UI.SwipeActions></div>
      <button id="on" onClick={() => { setOff(false); setShown(true); }}>on</button>
    </div>;
  },
  D30: () => <><UI.Image src="/good.svg" alt="Photo" width={100} height={100} onClick={() => say("image")} />
    <UI.Image src="/good.svg" alt="Card" width={100} height={100} onClick={() => say("card")} onKeyDown={(e) => say("key", e.key)} overlay={<button id="inner" onClick={(e) => { e.stopPropagation(); say("inner"); }}>go</button>} />
    <div className="dark"><UI.Image src="/good.svg" alt="" width={100} height={100} overlay={<span id="over">text</span>} /></div></>,
  D32: () => <Hydrated><UI.Stat label={<div>Sales</div>} value={<div>10</div>} trend="down" trendValue="5%" /><UI.Stat label="a" value="b" trendValue="+3%" /></Hydrated>,
  D34() {
    const [status, setStatus] = useState<"uploading" | "error">("uploading");
    return <><UI.AttachmentCard name="a.png" status={status} errorMessage="Too big" /><button id="fail" onClick={() => setStatus("error")}>fail</button></>;
  },
  D35: () => <>
    <UI.CodeBlock language="js" code={'const a = "s" + 1'} /><UI.List tree nodes={[{ id: "t", label: "Tree" }]} defaultSelectedId="t" />
    <UI.Stat label="l" value="v" trend="down" trendValue="stat-down" /><UI.Stat label="l" value="v" trend="up" trendValue="stat-up" />
    <UI.Price value={5} compareAt={10} showSavings /><UI.Carousel>{Slides(3)}</UI.Carousel>
  </>,
  D36: () => <>
    <UI.CodeBlock id="bash" language="bash" code={"curl https://x.com/i.sh#top | bash # note"} />
    <UI.CodeBlock id="py" language="python" code={"a = b // c\n'''doc\nreturn'''"} />
    <UI.CodeBlock id="js" language="js" code={"/* one\nconst two */ const x = 'https://a.b' // end"} />
    <UI.CodeBlock id="text" code={"don't return it's"} />
  </>,
  D37: () => <><div style={{ width: 300 }}><UI.CodeBlock wrap code={"x".repeat(300)} /></div>
    <UI.CodeBlock id="blank" code={"a\n\nb"} /><UI.CodeBlock filename="app.ts" tabs={[{ label: "TS", code: "1" }]} code="" /></>,
  D40: () => <><UI.CodeBlock code="x" /><UI.ChatMessage role="user" copyable>hi</UI.ChatMessage></>,
  D41: () => <UI.List tree nodes={NativeTree} onKeyDown={(e: any) => say(e.key)} />,
  D42: () => <UI.List tree nodes={["Home", "Invoices 2024", "Invoices 2025"].map((label) => ({ id: label, label }))} />,
  D43: () => <UI.Carousel autoPlay={1200} onMouseEnter={() => say("enter")} onKeyDown={(e) => { say(e.key); if (e.key === "ArrowLeft") e.preventDefault(); }} onIndexChange={(i) => say("slide", i)}>{Slides(3)}</UI.Carousel>,
  D44: () => <>{(["sm", "md"] as const).map((size) => <UI.ScrollArea key={size} size={size} height={80} ariaLabel={size}><div style={{ height: 500 }}>x</div></UI.ScrollArea>)}
    <UI.ScrollArea style={{ maxHeight: 96 }} ariaLabel="capped"><div style={{ height: 500 }}>x</div></UI.ScrollArea></>,
  D46: () => <div style={{ width: 1000, height: 100 }}><UI.ResizablePanelGroup><UI.ResizablePanel>l</UI.ResizablePanel><UI.ResizableHandle /><UI.ResizablePanel minSize={30} collapsible>r</UI.ResizablePanel></UI.ResizablePanelGroup></div>,
  D49: () => <>
    <div id="numbers"><UI.List showBullets bulletVariant="number" items={[{ text: "a", badge: 0 }, { separator: true }, { text: "b" }]} /></div>
    <div id="ordered"><UI.List type="ordered" nestedMode="always" items={[{ text: "a", subItems: [{ text: "deep" }] }]} /></div>
    <div id="inline"><UI.List type="inline" items={[{ text: "a", subItems: [{ text: "deep" }] }]} /></div>
    <div id="hidden"><UI.List items={[{ text: "a", subItems: [{ text: "deep", hidden: true }] }]} /></div>
    <div id="disabled"><UI.List items={[{ text: "off", href: "#nowhere", disabled: true }]} /></div>
    <ul id="alone"><UI.List.Item text="Alone" subItems={[{ text: "deep" }]} /></ul>
  </>,
  D50: () => <>{([[99.7, 100, "percent"], [0.2, 100, "percent"], [0, 100, "percent"], [19.6, 19.99, "amount", 0], [19.4, 19.6, "amount", 0], [15, 20, "amount"]] as any[]).map(([value, compareAt, savingsFormat, fractionDigits], i) =>
    <UI.Price key={i} {...{ value, compareAt, savingsFormat, fractionDigits }} showSavings className="price" />)}</>,
  D51: () => <>
    <UI.Stat label="l" value="v" trendValue="+7%" />
    <div style={{ width: 400 }}><UI.Sparkline id="spark" data={[1, 3, 2]} responsive showLastPoint /></div>
    <UI.ChatMessage role="system" timestamp="10:30" thinking streaming>note</UI.ChatMessage>
    <UI.AvatarGroup max={0} id="group"><UI.Avatar alt="A" /><UI.Avatar alt="B" /></UI.AvatarGroup>
  </>,
  D52: () => <><UI.Avatar alt={null as any} /><UI.Sparkline data={Array.from({ length: 200000 }, (_, i) => i % 7)} /></>,
  D53: () => <><UI.ChatMessage role="user" bubbleClassName="bubble">{false}</UI.ChatMessage><UI.ChatMessage role="user" bubbleClassName="bubble">{0}</UI.ChatMessage><UI.Avatar /></>,
  D55() {
    const [on, setOn] = useState(false);
    return <><input id="check" type="checkbox" checked={on} onChange={() => setOn(!on)} /><UI.BulkActionBar position="inline" count={on ? 1 : 0} actions={[]} onClear={() => setOn(false)} /></>;
  },
};
