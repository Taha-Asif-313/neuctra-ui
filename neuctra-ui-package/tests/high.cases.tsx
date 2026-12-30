/* Pages for high.test.mjs, opened as /#<id>. */
import React, { lazy, Suspense, useState } from "react";
import * as UI from "@lib";
import { say } from "./say";


/* A Server Component page hands client components over as lazy references, so `type.displayName` is not readable. */
const asReference = (Component: any) => lazy(() => Promise.resolve({ default: Component }));
const PanelRef = asReference(UI.ResizablePanel);
const HandleRef = asReference(UI.ResizableHandle);
const Wrapped = () => <UI.ResizablePanel defaultSize={30} id="p1">left</UI.ResizablePanel>;

const InModal = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = useState(true);
  return (
    <UI.Modal isOpen={open} onClose={() => { say("modal closed"); setOpen(false); }}>
      <UI.ModalContent><UI.ModalBody>{children}</UI.ModalBody></UI.ModalContent>
    </UI.Modal>
  );
};

const Ask = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button id="ask" onClick={() => setOpen(true)}>ask</button>
      <UI.AlertDialog open={open} onOpenChange={setOpen} title="Sure?" confirmLabel="Confirm" onConfirm={() => { say("confirmed"); }} />
    </>
  );
};

const Tabs = () => (
  <UI.Tabs onTabChange={(i) => say("tab", i)}>
    <UI.TabList>
      <UI.Tab>A</UI.Tab><UI.Tab disabled>B</UI.Tab><UI.Tab>C</UI.Tab><UI.Tab>D</UI.Tab>
    </UI.TabList>
    <UI.TabPanels>{["a", "b", "c", "d"].map((t, i) => <UI.TabPanel key={t} index={i}>panel {t}</UI.TabPanel>)}</UI.TabPanels>
  </UI.Tabs>
);

const menu = [
  { label: "Alpha", onClick: () => say("alpha") },
  { label: "Off", disabled: true },
  { label: "Beta", onClick: () => say("beta") },
];
const Menu = () => <UI.Dropdown trigger={<button id="menu">menu</button>} items={menu} />;
const inForm = (children: React.ReactNode) => (
  <form onSubmit={(e) => { e.preventDefault(); say("submit"); }}>{children}</form>
);
const cities = [{ label: "New York", value: "ny" }, { label: "New Delhi", value: "nd" }, { label: "Paris", value: "p" }];
const steps = ["one", "two", "three"];

export const cases: Record<string, () => React.ReactNode> = {
  F1() {
    const [value, setValue] = useState<number | null>(null);
    return <><UI.NumberInput value={value} max={100} onChange={setValue} /><output>{String(value)}</output><button id="reset" onClick={() => setValue(7)}>7</button></>;
  },
  F1free: () => <UI.NumberInput defaultValue={2} onChange={(v) => say(v)} />,
  F2: () => <UI.FileUpload accept="image/*,.pdf" onFilesChange={(f) => say("files", f.map((x) => x.name))} onError={(m) => say("error", m)} />,
  F3: () => <UI.PinInput length={6} onChange={(v) => say(v)} onComplete={(v) => say("done", v)} />,
  F4() {
    const [value, setValue] = useState("1234");
    return <UI.PinInput length={4} value={value} onChange={setValue} />;
  },
  F5: () => <><UI.Input type="number" /><UI.Input type="number" min={0} /></>,
  D1: () => (
    <Suspense>
      <div style={{ width: 1000, height: 200 }}>
        <UI.ResizablePanelGroup>
          <PanelRef defaultSize={30} minSize={10} id="p1">left</PanelRef><HandleRef /><PanelRef>right</PanelRef>
        </UI.ResizablePanelGroup>
      </div>
    </Suspense>
  ),
  D1wrapped: () => (
    <div style={{ width: 1000, height: 200 }}>
      <UI.ResizablePanelGroup><Wrapped /><UI.ResizableHandle /><UI.ResizablePanel>right</UI.ResizablePanel></UI.ResizablePanelGroup>
    </div>
  ),
  D2: () => <UI.DataTable selectable sortable columns={[{ key: "name", header: "Name" }]} data={[{ name: "C" }, { name: "A" }, { name: "B" }]} />,
  D3: () => <UI.List nestedMode="always" items={[{ text: "Parent", subItems: [{ text: "Child" }] }]} />,
  D3open: () => <UI.List items={[{ text: "Parent", defaultExpanded: true, subItems: [{ text: "Child" }] }]} />,
  D4() {
    const [src, setSrc] = useState("/missing.png");
    return <><UI.Avatar src={src} alt="Al Bo" /><button id="fix" onClick={() => setSrc("/good.svg")}>fix</button></>;
  },
  D5: () => (
    <div style={{ width: 320 }}>
      <UI.SwipeActions right={[{ label: "Delete", onClick: () => say("delete") }]} onOpenChange={(o) => say("open", o)}>
        <div id="row" style={{ height: 60 }} onClick={() => say("row")}>Row</div>
      </UI.SwipeActions>
    </div>
  ),
  D6: () => <UI.Image src="/good.svg" alt="" width={{ base: "50%", sm: 200, lg: 400 }} height={{ base: 40, md: 90 }} />,
  P1: () => <UI.Select searchable options={cities} onValueChange={(v) => say("picked", v)} />,
  P2: () => <UI.Select options={cities} onValueChange={(v) => say("picked", v)} />,
  P3() {
    const [filters, setFilters] = useState<UI.ActiveFilter[]>([{ key: "n", value: "" }]);
    return inForm(<UI.FilterBar fields={[{ key: "n", label: "Name", type: "text" }]} filters={filters} onChange={(f) => { say(f[0].value); setFilters(f); }} />);
  },
  P4: () => (
    <UI.Combobox
      loadOptions={(q) => new Promise((done) => setTimeout(() => done(cities.filter((c) => c.label.toLowerCase().includes(q))), 400))}
      onChange={(v) => say("picked", v as string)}
    />
  ),
  P5: () => <div style={{ height: 3000, paddingTop: 200 }}><UI.DatePicker /></div>,
  N1: () => <UI.Wizard steps={["Name", "Email"].map((title) => ({ title, content: <input id="field" /> }))} />,
  N2: () => <UI.Wizard steps={steps.map((title) => ({ title, content: title }))} onStepChange={(s) => say("step", s)} onFinish={() => { say("finish"); }} />,
  N3: () => inForm(<Tabs />),
  N4: () => <Tabs />,
  O1dropdown: () => <InModal><Menu /></InModal>,
  O1select: () => <InModal><UI.Select options={cities} /></InModal>,
  O1popover: () => <InModal><UI.Popover trigger="open it">inside</UI.Popover></InModal>,
  O1date: () => <InModal><UI.DatePicker placeholder="open it" /></InModal>,
  O1range: () => <InModal><UI.DateRangePicker placeholder="open it" /></InModal>,
  O1combobox: () => <InModal><UI.Combobox options={cities} placeholder="open it" /></InModal>,
  O1alert: () => <InModal><Ask /></InModal>,
  O2: () => <><Menu /><button id="after">after</button></>,
  O2modal() {
    const [open, setOpen] = useState(false);
    return <><UI.Dropdown trigger={<button id="menu">menu</button>} items={[{ label: "Edit", onClick: () => setOpen(true) }]} /><UI.Modal isOpen={open} onClose={() => setOpen(false)}><UI.ModalContent><button id="inside">x</button></UI.ModalContent></UI.Modal></>;
  },
  O3: () => <><UI.Popover trigger={<span id="pop">pop</span>}><p>panel</p><Menu /><Ask /><UI.Select options={cities} /></UI.Popover><p id="outside" style={{ marginTop: 500 }}>outside</p></>,
  O4: () => <UI.ToastProvider><button id="toast" onClick={() => UI.toast(`https://example.com/${"abcdefghij".repeat(14)}`)}>x</button></UI.ToastProvider>,
  O5: () => <UI.ToastProvider><button id="toast" onClick={() => (["success", "error", "warning", "info"] as const).forEach((type) => UI.toast({ title: "Title", description: "Description", type, variant: "dark" }))}>x</button></UI.ToastProvider>,
};

