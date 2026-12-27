"use client";

import { useEffect, useState } from "react";
import { Button, Drawer, EmptyState, IconButton, Input, NumberInput } from "@neuctra/ui";
import { Cable, Ear, Gift, Headphones, LayoutGrid, Menu, MessageCircle, PanelLeftClose, PanelLeftOpen, RefreshCw, Search, ShoppingBag, Smartphone, Speaker, Watch, Wrench, X } from "lucide-react";

const KINDS = [["All", 16, LayoutGrid], ["Headphones", 4, Headphones], ["Earbuds", 2, Ear], ["Phones", 2, Smartphone], ["Watches", 2, Watch], ["Speakers", 2, Speaker], ["Accessories", 4, Cable]];
const LINKS = [["Find a gift", "#gift", Gift], ["Trade in", "#trade", RefreshCw], ["Repairs", "#repair", Wrench], ["Questions", "#questions", MessageCircle]];
const FREE = 100; // free delivery from this total
// On wide screens the page moves over to make room for the sidebar.
const CSS = `
:root { --rail: 16.5rem; }
body { background-color: var(--background); }
:root:has(.shop-rail[data-small="true"]) { --rail: 6.5rem; }
@media (min-width: 1024px) { body { padding-left: var(--rail); } .shop-rail { width: calc(var(--rail) - .75rem); } }
.shop-note { animation: shop-note .5s cubic-bezier(.2,.8,.2,1) both; }
@keyframes shop-note { from { transform: translateY(-.75rem) scale(.96); } }
@media (min-width: 1024px) and (prefers-reduced-motion: no-preference) { body { transition: padding-left .5s cubic-bezier(.2,.8,.2,1); } .shop-rail { transition: width .5s cubic-bezier(.2,.8,.2,1); } }
@media (prefers-reduced-motion: reduce) { .shop-note { animation: none; } }`;
const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** Sidebar, search and bag. Other sections talk to it with window events: "shop:add" and "shop:show". */
export default function ShopShell() {
  const [small, setSmall] = useState(false);
  const [open, setOpen] = useState(null); // "menu", "bag" or null
  const [kind, setKind] = useState("All");
  const [text, setText] = useState(""); // the search field
  const [bag, setBag] = useState([]);
  const [note, setNote] = useState(null);
  const count = bag.reduce((sum, item) => sum + item.qty, 0);
  const total = bag.reduce((sum, item) => sum + item.qty * item.price, 0);

  useEffect(() => {
    const add = ({ detail }) => {
      setBag((list) => (list.some((item) => item.name === detail.name) ? list.map((item) => (item.name === detail.name ? { ...item, qty: item.qty + 1 } : item)) : [...list, { ...detail, qty: 1 }]));
      setNote({ name: detail.name, at: Date.now() });
    };
    const show = ({ detail }) => { setKind(detail); setText(""); };
    window.addEventListener("shop:add", add);
    window.addEventListener("shop:show", show);
    return () => { window.removeEventListener("shop:add", add); window.removeEventListener("shop:show", show); };
  }, []);
  useEffect(() => {
    if (!note) return undefined;
    const timer = setTimeout(() => setNote(null), 2800);
    return () => clearTimeout(timer);
  }, [note]);

  // An open drawer locks scrolling, so it closes first.
  const go = (href) => { const wait = open ? 320 : 0; setOpen(null); setTimeout(() => document.querySelector(href)?.scrollIntoView(), wait); };
  const pick = (value) => { window.dispatchEvent(new CustomEvent("shop:show", { detail: value })); go("#shop"); };
  const find = (event) => { setText(event.target.value); setKind("All"); window.dispatchEvent(new CustomEvent("shop:find", { detail: event.target.value })); };
  const setQty = (name, qty) => setBag((list) => list.map((item) => (item.name === name ? { ...item, qty } : item)).filter((item) => item.qty > 0));

  const nav = (slim) => (
    <>
      <nav aria-label="Categories" className="relative">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-11 rounded-2xl bg-primary transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none" style={{ transform: `translateY(${KINDS.findIndex(([name]) => name === kind) * 100}%)` }} />
        {KINDS.map(([name, amount, Icon]) => (
          <button key={name} type="button" title={slim ? name : undefined} aria-pressed={kind === name} onClick={() => pick(name)} className={`relative flex h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-4 text-left font-medium transition-colors duration-300 ${kind === name ? "text-primary-foreground" : "text-foreground hover:bg-background"} ${focus}`}>
            <Icon size={20} aria-hidden="true" className="shrink-0" /><span className={slim ? "sr-only" : "flex-1 truncate"}>{name === "All" ? "Everything" : name}</span>{!slim && <span className="text-sm tabular-nums">{amount}</span>}
          </button>
        ))}
      </nav>
      <nav aria-label="Help" className="mt-4">
        {LINKS.map(([label, href, Icon]) => (
          <a key={href} href={href} title={slim ? label : undefined} onClick={(event) => { event.preventDefault(); go(href); }} className={`flex h-11 items-center gap-3 rounded-2xl px-4 font-medium text-foreground transition-colors duration-300 hover:bg-background ${focus}`}><Icon size={20} aria-hidden="true" className="shrink-0" /><span className={slim ? "sr-only" : "truncate"}>{label}</span></a>
        ))}
      </nav>
    </>
  );
  const delivery = total >= FREE ? "Delivery is free" : `$${FREE - total} more for free delivery`;
  const bar = <span className="mt-3 block h-2.5 overflow-hidden rounded-full bg-current/20"><span className="block h-full origin-left rounded-full bg-current transition-transform duration-700 motion-reduce:transition-none" style={{ transform: `scaleX(${Math.min(1, total / FREE)})` }} /></span>;

  return (
    <header className="sticky top-0 z-40 bg-background text-foreground">
      <style>{CSS}</style>
      <aside aria-label="Shop" data-small={small} className="shop-rail fixed bottom-3 left-3 top-3 hidden flex-col overflow-y-auto overflow-x-hidden rounded-[2rem] bg-muted p-4 lg:flex">
        <div className={`mb-5 flex items-center ${small ? "justify-center" : "justify-between pl-4"}`}>
          {!small && <a href="#top" className={`rounded-lg text-2xl font-semibold tracking-tight ${focus}`}>Fourpin</a>}
          <IconButton size="md" variant="ghost" className="rounded-full" aria-label={small ? "Open the sidebar" : "Close the sidebar"} onClick={() => setSmall(!small)} icon={small ? <PanelLeftOpen size={20} aria-hidden="true" /> : <PanelLeftClose size={20} aria-hidden="true" />} />
        </div>
        {nav(small)}
        <button type="button" onClick={() => setOpen("bag")} className={`mt-auto w-full cursor-pointer rounded-3xl bg-primary text-left text-primary-foreground transition-transform duration-300 hover:scale-[1.02] motion-reduce:transform-none ${small ? "grid h-14 place-items-center" : "p-5"} ${focus}`}>
          {small ? <><ShoppingBag size={20} aria-hidden="true" /><span className="sr-only">Your bag, ${total}</span></> : <><span className="flex items-baseline justify-between"><span className="font-medium">Your bag</span><span className="text-2xl font-semibold tabular-nums tracking-tight">${total}</span></span>{bar}<span className="mt-2 block text-sm">{delivery}</span></>}
        </button>
      </aside>

      <div className="relative flex h-18 items-center gap-2 px-3 sm:px-5">
        <IconButton size="md" variant="ghost" className="rounded-full lg:hidden" aria-label="Open menu" onClick={() => setOpen("menu")} icon={<Menu size={22} aria-hidden="true" />} />
        <a href="#top" className={`rounded-lg text-xl font-semibold tracking-tight lg:hidden ${focus}`}>Fourpin</a>
        <form role="search" className="ml-auto hidden w-full max-w-md sm:block lg:ml-0" onSubmit={(event) => { event.preventDefault(); go("#shop"); }}>
          <Input label="Search the shop" labelClassName="sr-only" value={text} placeholder="Search sixteen things" onChange={find} size="md" prefixIcon={Search} inputClassName="rounded-full! bg-muted!" />
        </form>
        <p className="ml-auto hidden text-sm text-secondary xl:block">Order by 5pm and it leaves today</p>
        <Button size="md" className="ml-auto rounded-full sm:ml-3" iconBefore={<ShoppingBag size={18} aria-hidden="true" />} onClick={() => setOpen("bag")}>Bag<span key={count} className="shop-note ml-1 inline-block tabular-nums">{count}</span></Button>
        <div aria-live="polite" className="absolute right-3 top-full sm:right-5">{note && <p key={note.at} className="shop-note rounded-2xl bg-foreground px-5 py-3 font-medium text-background">{note.name} is in your bag</p>}</div>
      </div>

      <Drawer isOpen={open === "menu"} onClose={() => setOpen(null)} position="left" size="min(88vw, 20rem)" ariaLabel="Shop menu" panelClassName="bg-muted text-foreground">
        <div className="p-4"><div className="mb-4 flex items-center justify-between pl-4"><span className="text-2xl font-semibold tracking-tight">Fourpin</span><IconButton size="md" variant="ghost" className="rounded-full" aria-label="Close menu" onClick={() => setOpen(null)} icon={<X size={20} aria-hidden="true" />} /></div>{nav(false)}</div>
      </Drawer>

      <Drawer isOpen={open === "bag"} onClose={() => setOpen(null)} size="min(100vw, 26rem)" ariaLabel="Your bag" panelClassName="bg-background text-foreground">
        <div className="flex h-full flex-col p-5">
          <div className="flex items-center justify-between"><h2 className="text-3xl font-semibold tracking-tight">Your bag</h2><IconButton size="md" variant="ghost" className="rounded-full" aria-label="Close bag" onClick={() => setOpen(null)} icon={<X size={20} aria-hidden="true" />} /></div>
          {bag.length ? (
            <>
              <ul className="mt-5 grid flex-1 content-start gap-2 overflow-y-auto">
                {bag.map((item) => (
                  <li key={item.name} className="flex items-center gap-4 rounded-3xl bg-muted p-2 pr-5">
                    <img src={item.photo} alt="" width={180} height={180} className="size-22 shrink-0 rounded-2xl object-cover" />
                    <div className="flex-1"><p className="flex justify-between gap-2 font-medium"><span>{item.name}</span><span className="tabular-nums">${item.price * item.qty}</span></p><NumberInput aria-label={`Quantity of ${item.name}`} size="sm" min={0} max={9} value={item.qty} onChange={(value) => setQty(item.name, value ?? 0)} wrapperClassName="mt-2 max-w-32" /></div>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-3xl bg-primary p-5 text-primary-foreground"><p className="flex items-baseline justify-between"><span className="font-medium">Total</span><span className="text-4xl font-semibold tabular-nums tracking-tight">${total}</span></p>{bar}<p className="mt-2 text-sm">{delivery}</p></div>
              <Button size="lg" fullWidth variant="secondary" className="mt-2 rounded-full bg-foreground! text-background!">Check out</Button>
            </>
          ) : <div className="grid flex-1 place-items-center"><EmptyState title="Nothing in here yet" description="Add something from the shop and it shows up here." action={<Button size="md" className="rounded-full" onClick={() => pick("All")}>See everything</Button>} /></div>}
        </div>
      </Drawer>
    </header>
  );
}
