/* Pages for overlays.test.mjs, opened as /#<id>. */
import React, { lazy, Suspense, useState } from "react";
import { createRoot } from "react-dom/client";
import * as UI from "@lib";
import { say } from "./say";

/* A Server Component page hands client components over as lazy references. */
const LazyButton: any = lazy(() => Promise.resolve({ default: UI.Button }));

/** A button that opens `children`, which get `open` and `setOpen`. */
const Opener = ({ children, start = false }: { start?: boolean; children: (open: boolean, setOpen: (o: boolean) => void) => React.ReactNode }) => {
  const [open, setOpen] = useState(start);
  return <><button id="opener" onClick={() => setOpen(true)}>opener</button>{children(open, setOpen)}</>;
};
const InModal = ({ children }: { children: React.ReactNode }) => (
  <Opener>
    {(open, setOpen) => (
      <UI.Modal isOpen={open} onClose={() => setOpen(false)} ariaLabel="M"><UI.ModalContent><UI.ModalBody>{children}</UI.ModalBody></UI.ModalContent></UI.Modal>
    )}
  </Opener>
);
const card: React.CSSProperties = { transform: "translate(20px, 10px)", width: 400, height: 300, marginLeft: 100, marginTop: 60 };
const lines = (n: number) => Array.from({ length: n }, (_, i) => <p key={i}>line {i}</p>);
const long = Array.from({ length: 30 }, (_, i) => ({ label: `Item ${i}`, onClick: () => say("item", i) }));
const pics = [{ src: "/good.svg", alt: "Red bike" }, { src: "/good.svg?2" }];
const big = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="500"><rect width="900" height="500"/></svg>');
const steps = [{ target: "#one", title: "One", content: "first" }, { target: "#hidden", title: "Two", content: "second" }];
const press = (id: string, onClick: () => void) => <button id={id} onClick={onClick}>{id}</button>;

const Late = () => {
  const [n, setN] = useState(2);
  return <div style={{ position: "fixed", bottom: 200, left: 20 }}><UI.Dropdown trigger="menu" items={long.slice(0, n)} onOpenChange={() => setTimeout(() => setN(12), 200)} /></div>;
};

export const cases: Record<string, () => React.ReactNode> = {
  O6radio: () => <InModal><button>first</button>{["a", "b"].map((v) => <input key={v} type="radio" name="r" aria-label={v} defaultChecked={v === "a"} />)}</InModal>,
  O6roving: () => <InModal><button>first</button><button>on</button><button tabIndex={-1}>off</button></InModal>,
  O6text: () => <InModal><button>first</button><button>last</button><p id="text">plain text</p></InModal>,
  O7: () => (
    <InModal>
      <button>first</button>
      <UI.AlertDialog defaultOpen title="Sure?" confirmLabel="Yes" cancelLabel="No" />
    </InModal>
  ),
  O8empty: () => <InModal><p>nothing to focus</p></InModal>,
  O8hidden: () => <InModal><input type="hidden" name="id" /><button style={{ display: "none" }}>gone</button><button>real</button></InModal>,
  O9: () => (
    <Opener>
      {(open, setOpen) => <>
        {open && <UI.Modal isOpen onClose={() => setOpen(false)}><UI.ModalContent><UI.ModalHeader title="T" onClose={() => setOpen(false)} /><input id="auto" autoFocus /></UI.ModalContent></UI.Modal>}
      </>}
    </Opener>
  ),
  O9alert: () => <Opener>{(open, setOpen) => <UI.AlertDialog open={open} onOpenChange={setOpen} title="T"><input id="auto" autoFocus /></UI.AlertDialog>}</Opener>,
  O10overlay: () => <InModal><button>x</button></InModal>,
  O10unmount: () => <Opener>{(open, setOpen) => open && <UI.Modal isOpen onClose={() => setOpen(false)}><UI.ModalContent>{press("close", () => setOpen(false))}</UI.ModalContent></UI.Modal>}</Opener>,
  O10action: () => (
    <Opener>
      {(open, setOpen) => <UI.Modal isOpen={open} onClose={() => setOpen(false)}><UI.ModalContent><UI.ModalButton closeOnClick onClose={() => setOpen(false)} action={() => new Promise((r) => setTimeout(r, 100))}>Save</UI.ModalButton></UI.ModalContent></UI.Modal>}
    </Opener>
  ),
  O10alert: () => <Opener>{(open, setOpen) => <UI.AlertDialog open={open} onOpenChange={setOpen} title="T" confirmLabel="Yes" onConfirm={() => new Promise((r) => setTimeout(r, 100))} />}</Opener>,
  O11modal() {
    const [open, setOpen] = useState(false);
    return <div onClick={() => setOpen(true)}>Card<UI.Modal isOpen={open} onClose={() => setOpen(false)} ariaLabel="M"><UI.ModalContent>x</UI.ModalContent></UI.Modal></div>;
  },
  O11alert() {
    const [open, setOpen] = useState(false);
    return <div onClick={() => setOpen(true)}>Card<UI.AlertDialog open={open} onOpenChange={setOpen} title="Sure?" /></div>;
  },
  O11menu: () => <div onClick={() => say("row")}><UI.ContextMenu items={[{ label: "Delete", onClick: () => say("delete") }]}><p>area</p></UI.ContextMenu></div>,
  O12: () => (
    <>
      <UI.Modal isOpen onClose={() => {}}><UI.ModalContent><UI.ModalHeader title="Edit" /></UI.ModalContent></UI.Modal>
      <UI.Drawer isOpen onClose={() => {}}><UI.DrawerHeader title="Cart" /></UI.Drawer>
      <UI.Modal isOpen placement="left" onClose={() => {}}><UI.Modal.Header title="Menu" /></UI.Modal>
    </>
  ),
  O13: () => (
    <div style={card}>
      <Opener>{(open, setOpen) => <UI.Modal isOpen={open} onClose={() => setOpen(false)} ariaLabel="M" overlayClassName="modal"><UI.ModalContent className="content">x</UI.ModalContent></UI.Modal>}</Opener>
      <Opener>{(open, setOpen) => <UI.Drawer isOpen={open} onClose={() => setOpen(false)} ariaLabel="D" panelClassName="drawer">x</UI.Drawer>}</Opener>
      <Opener>{(open, setOpen) => <UI.OnboardingTour open={open} onOpenChange={setOpen} steps={[{ target: "#one", title: "One", content: "first" }]} spotlightClassName="spot" />}</Opener>
      <button id="one">one</button>
    </div>
  ),
  O13layers: () => (
    <Opener>
      {(open, setOpen) => <>
        <UI.Popover trigger="pop"><button id="ask" onClick={() => setOpen(true)}>ask</button></UI.Popover>
        <UI.Modal isOpen={open} onClose={() => setOpen(false)} ariaLabel="M">
          <UI.ModalContent>
            <UI.Popover trigger="inner"><p id="innerpanel">panel</p></UI.Popover>
            <UI.Dropdown trigger="menu" items={[{ label: "Alpha", onClick: () => say("alpha") }]} />
            <Opener>{(o, s) => <UI.Drawer isOpen={o} onClose={() => s(false)} ariaLabel="D"><p id="deep">deep</p></UI.Drawer>}</Opener>
          </UI.ModalContent>
        </UI.Modal>
      </>}
    </Opener>
  ),
  O14: () => <div style={{ height: 3000 }}><InModal><button>x</button></InModal></div>,
  O15: () => <div style={{ height: 3000, paddingTop: 300 }}><UI.Popover trigger="pop">panel</UI.Popover> <UI.Tooltip content="tip"><button id="tipped">b</button></UI.Tooltip></div>,
  O16: () => (
    <div style={card}>
      <UI.Popover trigger="pop">panel</UI.Popover><br /><UI.Tooltip content="tip" position="bottom"><button id="tipped">b</button></UI.Tooltip><br />
      <UI.HoverCard trigger="hov" openDelay={0}>card</UI.HoverCard>
    </div>
  ),
  O17flip: () => <div style={{ position: "fixed", bottom: 10, left: 300 }}><UI.Popover trigger="pop"><div style={{ height: 200 }}>panel</div></UI.Popover></div>,
  O17tall: () => <UI.NotificationCenter onMarkAllRead={() => say("all")} items={Array.from({ length: 30 }, (_, i) => ({ id: `${i}`, title: `Note ${i}` }))} />,
  O17wide: () => <div style={{ position: "fixed", right: 100, top: 20 }}><UI.Popover align="end" trigger="pop">{"long text ".repeat(60)}</UI.Popover></div>,
  O17limit: () => <div style={{ position: "fixed", bottom: 10, left: 300 }}><style>{".low { max-height: 160px }"}</style><UI.Popover trigger="pop" contentClassName="low">{lines(30)}</UI.Popover></div>,
  O18: () => <><UI.Popover trigger="pop" ariaLabel="Settings"><button>one</button><button>two</button></UI.Popover><button>after</button></>,
  O18named: () => <><UI.Popover trigger="pop">a</UI.Popover><UI.HoverCard trigger="hov" openDelay={0}><button>in card</button></UI.HoverCard><UI.NotificationCenter items={[{ id: "1", title: "Hi" }]} /></>,
  O18typing() {
    const [open, setOpen] = useState(false);
    return <><input id="q" onChange={() => setOpen(true)} /><UI.Popover open={open} onOpenChange={setOpen} trigger="pop">hits</UI.Popover><UI.Popover defaultOpen trigger="two">second</UI.Popover></>;
  },
  O19: () => (
    <Suspense>
      <UI.Popover trigger={<UI.Button>Pop</UI.Button>}>panel</UI.Popover>
      <UI.Dropdown trigger={<LazyButton>Menu</LazyButton>} items={long.slice(0, 2)} />
      <UI.Dropdown trigger={<UI.Button disabled>Off</UI.Button>} items={long.slice(0, 2)} />
      <UI.Popover trigger={<UI.Button disabled>Off2</UI.Button>}>panel</UI.Popover>
      <UI.HoverCard trigger={<UI.Button>Hov</UI.Button>}>card</UI.HoverCard>
      <UI.Dropdown trigger={<span>Plain</span>} items={long.slice(0, 2)} />
    </Suspense>
  ),
  O20: () => <UI.Tooltip content="tip" delay={300}><button>b</button></UI.Tooltip>,
  O21: () => <><UI.Tooltip content="tip"><button aria-describedby="x">b</button></UI.Tooltip><span id="x">own</span></>,
  O22: () => <div style={{ position: "fixed", top: 0, left: 0 }}><UI.Dropdown trigger="menu" items={long} /></div>,
  O22late: () => <Late />,
  O23: () => <div style={{ padding: 200 }}><UI.HoverCard trigger="hov" openDelay={0} closeDelay={50}><p>text</p><input id="field" /></UI.HoverCard></div>,
  O24: () => (
    <UI.ContextMenu onOpenChange={(o) => say("open", o)} items={[{ label: "Copy", onClick: () => say("copy") }]}>
      <div id="area" style={{ width: 300, height: 200 }} onClick={() => say("area clicked")}>area <input id="field" /></div>
    </UI.ContextMenu>
  ),
  O25: () => <UI.ToastProvider>{press("loading", () => UI.toast({ type: "loading", title: "Loading" }))}{press("promise", () => UI.toast.promise(new Promise((r) => setTimeout(r, 2000)), { loading: "Saving", success: "Saved", error: "No" }, { duration: 1000 }))}</UI.ToastProvider>,
  O26: () => <UI.ToastProvider>{press("fail", () => { UI.toast.promise(Promise.reject(new Error("x")), { loading: "L", success: "S", error: "Failed" }); })}{press("own", () => { UI.toast.promise(Promise.reject(new Error("mine")), { loading: "L", success: "S", error: "E" }).catch((e) => say("caught", e.message)); })}</UI.ToastProvider>,
  O27: () => <UI.ToastProvider>{press("show", () => { UI.toast({ id: "same", title: "Hello", duration: 1200 }); })}</UI.ToastProvider>,
  O28center: () => <UI.ToastProvider position="bottom-center">{press("show", () => { UI.toast("A normal message that is long enough to need more than half of a phone screen"); })}</UI.ToastProvider>,
  O28right: () => <UI.ToastProvider>{press("show", () => { UI.toast("A normal message that is long enough to need more than half of a phone screen"); })}</UI.ToastProvider>,
  O29: () => <UI.LoadingOverlay active blockInteraction={false}><button id="under" style={{ width: 300, height: 200 }} onClick={() => say("click")}>under</button></UI.LoadingOverlay>,
  O30() {
    const [on, setOn] = useState(false);
    return <><button id="go" onClick={() => { setOn(true); setTimeout(() => setOn(false), 900); }}>go</button><UI.LoadingOverlay fullScreen active={on}><button>in</button></UI.LoadingOverlay><button id="other" onClick={() => say("other")}>other</button></>;
  },
  O32() {
    const [text, setText] = useState("Saved");
    const [saves, setSaves] = useState(0);
    const [n, setN] = useState(0);
    return <>
      <UI.LiveAnnouncer announceKey={saves} delay={50}>{text}</UI.LiveAnnouncer>
      <UI.LiveAnnouncer clearAfter={100} delay={50}><b>{5} results</b></UI.LiveAnnouncer>
      {press("again", () => setSaves(saves + 1))}{press("render", () => setN(n + 1))}{press("change", () => setText("Deleted"))}
    </>;
  },
  O33: () => (
    <UI.ToastProvider>
      {(["soft", "dark"] as const).map((variant) => press(variant, () => (["success", "error", "warning", "info"] as const).forEach((type) => UI.toast({ title: "Title", description: "Description", type, variant, duration: 0 }))))}
      <UI.NotificationCenter items={[{ id: "1", title: "Hi", description: "text", timestamp: "2m" }]} />
    </UI.ToastProvider>
  ),
  O34: () => <UI.Modal isOpen onClose={() => {}} ariaLabel="M"><UI.ModalContent showCloseButton onClose={() => {}}>x</UI.ModalContent></UI.Modal>,
  O35: () => press("go", () => {
    // The page's own root marked the document as already listening.
    for (const key of Object.keys(document)) if (key.startsWith("_reactListening")) delete (document as any)[key];
    createRoot(document as any).render(<html><body><UI.Menubar menus={[{ id: "f", label: "File", items: [{ label: "Share", submenu: [{ label: "Mail" }] }] }]} /></body></html>);
  }),
  O37: () => <UI.Dropdown trigger="menu" itemClassName="px-2" items={[{ label: "Same" }, { label: "Same" }]} />,
  O39: () => <UI.Dropdown trigger="menu" items={[{ label: "Docs", href: "#O39/there", onClick: () => say("docs") }, { label: "Off", href: "#no", disabled: true }, { label: "Last" }]} />,
  O40: () => <UI.ContextMenu items={long.slice(0, 14)}><div style={{ width: 1000, height: 740 }}>area</div></UI.ContextMenu>,
  O41: () => {
    const submenu = [{ label: "A rather long child item" }];
    return <><UI.Menubar menus={[{ id: "f", label: "File", items: [{ label: "Share this", submenu }] }]} /><UI.ContextMenu items={[{ label: "Share this", submenu }]}><p id="area">area</p></UI.ContextMenu></>;
  },
  O42: () => <div style={{ padding: 100 }}><UI.HoverCard trigger="hov" openDelay={150} closeDelay={150} onOpenChange={(o) => say(o)}>card</UI.HoverCard></div>,
  O43: () => <div style={{ position: "fixed", top: 0, left: 0 }}><UI.Tooltip content="a longer tooltip text here"><button id="tipped" style={{ width: 20 }}>b</button></UI.Tooltip></div>,
  O44: () => <UI.Lightbox defaultOpen zoomable images={[{ src: big, alt: "Big" }]} />,
  O45lightbox: () => <UI.Lightbox defaultOpen loop={false} images={pics} />,
  O45tour: () => <><button id="one">one</button><button id="two">two</button><UI.OnboardingTour defaultOpen steps={[steps[0], { ...steps[1], target: "#two" }]} /></>,
  O45notes() {
    const [read, setRead] = useState(false);
    return <UI.NotificationCenter onMarkAllRead={() => setRead(true)} items={[{ id: "1", title: "Hi", read }]} />;
  },
  O46: () => <UI.Lightbox gallery images={pics} />,
  O47: () => <><div id="hidden" style={{ display: "none" }}>x</div><UI.OnboardingTour defaultOpen steps={[steps[1]]} spotlightClassName="spot" /></>,
  O48: () => <UI.FloatingToolbar inline items={[{ icon: "B", label: "Bold", onSelect: () => {} }, { icon: "I", label: "Italic", onSelect: () => {} }]}><input id="field" defaultValue="abc" /></UI.FloatingToolbar>,
  O49: () => <><UI.FloatingToolbar.Item icon="B" label="Bold" onSelect={() => {}} separatorBefore /><UI.FloatingToolbar inline items={[{ icon: "B", label: "A", onSelect: () => {}, separatorBefore: true }, { icon: "I", label: "B", onSelect: () => {}, separatorBefore: true }]} /></>,
  O50() {
    const [on, setOn] = useState(false);
    return <UI.LoadingOverlay active={on}><button id="save" disabled={on} onClick={() => { setOn(true); setTimeout(() => setOn(false), 1200); }}>save</button></UI.LoadingOverlay>;
  },
  O51: () => <UI.ModalButton closeOnClick onClose={() => say("closed")} action={() => Promise.reject(new Error("no"))}>Save</UI.ModalButton>,
  O52: () => <UI.ModalButton closeOnClick onClose={() => say("closed")} onClick={async () => { await new Promise((r) => setTimeout(r, 1500)); say("saved"); }}>Save</UI.ModalButton>,
  O54: () => <UI.ToastProvider>{press("ok", () => { UI.toast("fine"); })}{press("bad", () => { UI.toast.error("broken"); })}</UI.ToastProvider>,
};
