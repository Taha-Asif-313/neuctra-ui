"use client";

import { useState } from "react";
import { Accordion, Button, Drawer, EmptyState, NumberInput, Price } from "@neuctra/ui";
import { ShoppingBag, X } from "lucide-react";

const THEME =
  "[--primary:#3f5b34] [--color-primary:#3f5b34] [--color-primary-foreground:#fff] [--primary-foreground:#fff] [--color-background:#faf9f5] [--background:#faf9f5] [--color-muted:#eeece3] [--color-border:#dedbcf] [--border:#dedbcf] dark:[--primary:#b5d39f] dark:[--color-primary:#b5d39f] dark:[--color-primary-foreground:#121a0d] dark:[--primary-foreground:#121a0d] dark:[--color-background:#0f110d] dark:[--background:#0f110d] dark:[--color-muted:#1c2018] dark:[--color-border:#30362a] dark:[--border:#30362a]";

// Product colours are real glaze colours, so they do not follow the theme.
const GLAZES = [{ name: "Moss", color: "#66794f" }, { name: "Clay", color: "#b8694a" }, { name: "Salt", color: "#d9d2c1" }, { name: "Ink", color: "#33404f" }];
const POTS = [
  { id: "mug", name: "Morning mug", price: 28, detail: "300 ml, fits under an espresso machine", path: "M55 50 H135 V135 Q135 155 115 155 H75 Q55 155 55 135Z", handle: "M135 70 H150 Q165 70 165 88 V104 Q165 122 148 122 H135" },
  { id: "bowl", name: "Everyday bowl", price: 34, detail: "18 cm, stacks in fours", path: "M30 80 H170 Q166 150 115 155 H85 Q34 150 30 80Z" },
  { id: "vase", name: "Tall vase", price: 62, detail: "26 cm, holds one good branch", path: "M85 25 H115 V60 Q150 85 142 130 Q137 165 118 168 H82 Q63 165 58 130 Q50 85 85 60Z" },
  { id: "jug", name: "Kitchen jug", price: 48, detail: "900 ml, pours without a drip", path: "M65 40 L125 40 L140 30 L132 60 Q150 100 135 160 H70 Q50 100 65 40Z", handle: "M64 60 H50 Q28 62 32 95 Q36 125 60 126" },
];

function Pot({ pot, glaze, className }) {
  return (
    <svg viewBox="0 0 200 190" aria-hidden="true" className={className}>
      <ellipse cx="100" cy="168" rx="62" ry="7" className="fill-foreground opacity-10" />{pot.handle && <path d={pot.handle} fill="none" stroke={glaze} strokeWidth="11" strokeLinecap="round" className="transition-[stroke] duration-500" />}
      <path d={pot.path} fill={glaze} className="transition-[fill] duration-500" /><path d={pot.path} fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="3" />
    </svg>
  );
}

export default function Store() {
  const [glaze, setGlaze] = useState(GLAZES[0]);
  const [bag, setBag] = useState([]);
  const [open, setOpen] = useState(false);
  const count = bag.reduce((sum, item) => sum + item.qty, 0);
  const setQty = (key, qty) => setBag((list) => list.map((item) => (item.key === key ? { ...item, qty } : item)).filter((item) => item.qty > 0));
  const add = (pot) => {
    const key = `${pot.id}-${glaze.name}`;
    setBag((list) => (list.some((item) => item.key === key) ? list.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item)) : [...list, { key, pot, glaze, qty: 1 }]));
    setOpen(true);
  };

  return (
    <div className={`${THEME} bg-background text-foreground`}>
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5"><a href="#top" className="font-serif text-2xl">Kiln & Co</a><nav aria-label="Main" className="hidden gap-7 text-sm sm:flex"><a href="#shop" className="hover:text-primary">Shop</a><a href="#care" className="hover:text-primary">Care</a></nav><Button variant="ghost" iconBefore={<ShoppingBag size={18} />} onClick={() => setOpen(true)}>Bag ({count})</Button></div></header>

      <main id="top">
        <section className="mx-auto max-w-7xl px-5">
          <div className="grid overflow-hidden rounded-3xl bg-muted lg:grid-cols-2">
            <div className="flex flex-col justify-between gap-12 p-7 sm:p-12"><h1 className="font-serif text-6xl leading-[0.95] tracking-tight sm:text-8xl">Pick a glaze first.</h1>
              <div><p className="max-w-sm leading-7 text-secondary">Every shape comes in four glazes, mixed by hand. Choose one and the whole shop changes with it.</p>
                <div role="radiogroup" aria-label="Glaze" className="mt-6 flex gap-3">
                  {GLAZES.map((item, index) => (
                    <button
                      key={item.name} type="button" role="radio" aria-checked={glaze.name === item.name} aria-label={item.name} tabIndex={glaze.name === item.name ? 0 : -1} onClick={() => setGlaze(item)}
                      onKeyDown={(event) => {
                        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
                        if (!step) return;
                        event.preventDefault();
                        const next = (index + step + GLAZES.length) % GLAZES.length;
                        setGlaze(GLAZES[next]);
                        event.currentTarget.parentElement.children[next].focus();
                      }}
                      style={{ backgroundColor: item.color }} className="size-12 rounded-full outline-offset-4 outline-primary focus-visible:outline-3 aria-checked:outline-2"
                    />
                  ))}
                </div><p aria-live="polite" className="mt-4 font-medium">{glaze.name}</p></div>
            </div>
            <div className="grid min-h-80 place-items-center p-6"><Pot pot={POTS[2]} glaze={glaze.color} className="w-full max-w-md" /></div>
          </div>
        </section>

        <section id="shop" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-20">
          <h2 className="font-serif text-4xl sm:text-5xl">Four shapes, in {glaze.name.toLowerCase()}</h2>
          <ul className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {POTS.map((pot) => (
              <li key={pot.id} className="group flex flex-col"><div className="grid aspect-square place-items-center rounded-2xl bg-muted p-6"><Pot pot={pot} glaze={glaze.color} className="w-full transition-transform duration-500 group-hover:-translate-y-1.5 motion-reduce:transform-none" /></div><div className="mt-4 flex justify-between gap-4"><h3 className="font-medium">{pot.name}</h3><Price value={pot.price} fractionDigits={0} size="sm" /></div><p className="mb-4 mt-1 flex-1 text-sm leading-6 text-secondary">{pot.detail}</p><Button variant="outline" fullWidth onClick={() => add(pot)} aria-label={`Add ${pot.name} in ${glaze.name} to bag`}>Add to bag</Button></li>
            ))}
          </ul>
        </section>

        <section aria-label="From the workshop" className="mx-auto grid max-w-7xl gap-5 px-5 pb-20 sm:grid-cols-[1.4fr_1fr]">
          <img src="/gallery/photos/vases.webp" alt="Stacked plates and bowls in pale blue and black glaze on a wooden shelf" width={1200} height={800} loading="lazy" className="h-full min-h-72 w-full rounded-2xl object-cover sm:row-span-2" />
          <img src="/gallery/photos/ceramics.webp" alt="A speckled jar beside three small cups" width={1200} height={800} loading="lazy" className="aspect-[3/2] w-full rounded-2xl object-cover" />
          <img src="/gallery/photos/pottery.webp" alt="Three grey bottles, one holding dried flowers" width={1200} height={800} loading="lazy" className="aspect-[3/2] w-full rounded-2xl object-cover" />
        </section>

        <section id="care" className="scroll-mt-16 border-t border-border"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-2"><h2 className="font-serif text-4xl leading-tight sm:text-5xl">Made to be used, chipped and used again.</h2><Accordion defaultOpen={[0]} items={[{ title: "Dishwasher?", content: "Yes, on a normal cycle. The glaze will soften in shine after a few years." }, { title: "What if it breaks in the post?", content: "Send one photo. We make you another." }, { title: "Can I match a set later?", content: "Yes. We keep the four glaze recipes, so new pieces sit well with old ones." }]} /></div></section>
      </main>
      <footer className="border-t border-border"><p className="mx-auto max-w-7xl px-5 py-8 text-sm text-secondary">Kiln & Co, thrown and fired in one small workshop.</p></footer>

      {/* The drawer renders outside this tree, so it carries the theme itself. */}
      <Drawer isOpen={open} onClose={() => setOpen(false)} ariaLabel="Your bag" panelClassName={`${THEME} bg-background text-foreground`}>
        <div className="flex h-full flex-col p-6">
          <div className="flex items-center justify-between"><h2 className="font-serif text-3xl">Your bag</h2><Button variant="ghost" icon={<X size={18} />} aria-label="Close bag" onClick={() => setOpen(false)} /></div>
          {bag.length ? (
            <>
              <ul className="mt-6 flex-1 divide-y divide-border overflow-y-auto">{bag.map((item) => <li key={item.key} className="flex items-center gap-4 py-4"><Pot pot={item.pot} glaze={item.glaze.color} className="w-16 shrink-0" /><div className="flex-1"><p className="font-medium">{item.pot.name}</p><p className="mb-2 text-sm text-secondary">{item.glaze.name}</p><NumberInput aria-label={`Quantity of ${item.pot.name}`} size="sm" min={0} max={9} value={item.qty} onChange={(value) => setQty(item.key, value ?? 0)} /></div></li>)}</ul>
              <div className="flex items-center justify-between border-t border-border py-5"><span>Total</span><Price value={bag.reduce((sum, item) => sum + item.pot.price * item.qty, 0)} /></div><Button size="lg" fullWidth>Check out</Button>
            </>
          ) : <EmptyState title="Nothing here yet" description="Pick a glaze, then a shape." />}
        </div>
      </Drawer>
    </div>
  );
}
