"use client";

import { useEffect, useRef, useState } from "react";
import { Drawer, IconButton } from "@neuctra/ui";
import { ChevronDown, Menu, ShoppingBag, X } from "lucide-react";

const SHELVES = [
  { name: "Living room", items: [["Sofas", "sofa", "from $890"], ["Armchairs", "chair", "from $320"], ["Lamps", "lamp", "from $75"], ["Stools", "stool", "from $95"]] },
  { name: "Table", items: [["Bowls", "clay-bowl", "from $28"], ["Mugs", "mug", "from $19"], ["Vases", "pottery", "from $42"], ["Plates", "vases", "from $24"]] },
  { name: "Outside", items: [["Benches", "garden-path", "from $240"], ["Planters", "plant", "from $36"], ["Blue chair", "blue-chair", "$180"], ["Wood for the fire", "fix-wood", "from $12"]] },
];
const ring = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary";

/** Point at a product name and its photo slides in beside the list. */
export default function PhotoShelfHeader() {
  const [shelf, setShelf] = useState(null);
  const [item, setItem] = useState(0);
  const [menu, setMenu] = useState(false);
  const bar = useRef(null);
  const open = SHELVES[shelf];

  useEffect(() => {
    if (shelf === null) return undefined;
    const close = (event) => { if (event.key === "Escape" || (event.type === "pointerdown" && !bar.current.contains(event.target))) setShelf(null); };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", close); };
  }, [shelf]);

  return (
    <header ref={bar} className="sticky top-0 z-30 border-b border-border bg-background text-foreground">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <a href="#top" className="text-2xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Oakrow</a>
        <nav aria-label="Main" className="hidden h-full lg:flex">
          {SHELVES.map(({ name }, index) => (
            <button key={name} type="button" aria-expanded={shelf === index} aria-controls="shelf-panel" onClick={() => { setShelf(shelf === index ? null : index); setItem(0); }} className={`flex cursor-pointer items-center gap-2 border-b-3 px-5 font-semibold ${ring} ${shelf === index ? "border-primary" : "border-transparent hover:border-border"}`}>
              {name}<ChevronDown size={16} aria-hidden="true" className={`transition-transform duration-300 motion-reduce:transition-none ${shelf === index ? "rotate-180" : ""}`} />
            </button>
          ))}
          <a href="#sale" className={`flex items-center border-b-3 border-transparent px-5 font-semibold hover:border-border ${ring}`}>Sale</a>
        </nav>
        <div className="flex">
          <a href="#bag" aria-label="Bag" className={`grid size-11 place-items-center rounded-lg hover:bg-muted ${ring}`}><ShoppingBag size={20} aria-hidden="true" /></a>
          <IconButton size="md" variant="ghost" className="lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)} icon={<Menu size={22} aria-hidden="true" />} />
        </div>
      </div>
      <div id="shelf-panel" hidden={!open} className="absolute inset-x-0 top-full border-y border-border bg-background max-lg:hidden">
        {open && (
          <div className="mx-auto grid max-w-7xl grid-cols-[1fr_1.1fr] gap-10 px-6 py-6">
            <ul className="content-center">
              {open.items.map(([label, , price], index) => (
                <li key={label}><a href="#shelf" onClick={() => setShelf(null)} onPointerEnter={() => setItem(index)} onFocus={() => setItem(index)} className={`flex items-baseline justify-between rounded-xl px-4 py-3 transition-colors duration-200 ${ring} ${index === item ? "bg-foreground text-background" : ""}`}><span className="text-3xl font-semibold tracking-tight">{label}</span><span>{price}</span></a></li>
              ))}
            </ul>
            <div className="relative h-80 overflow-hidden rounded-xl bg-muted">
              {open.items.map(([label, photo], index) => <img key={label} src={`/gallery/photos/${photo}.webp`} alt="" width={900} height={600} style={{ transform: `translateY(${(index - item) * 100}%)` }} className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-[cubic-bezier(.7,0,.15,1)] motion-reduce:transition-none" />)}
            </div>
          </div>
        )}
      </div>
      <Drawer isOpen={menu} onClose={() => setMenu(false)} position="bottom" size="min(92dvh, 46rem)" ariaLabel="Shop menu" panelClassName="overflow-y-auto rounded-t-3xl bg-background text-foreground shadow-none">
        <div className="sticky top-0 z-10 flex items-center justify-between bg-background p-3 pl-5"><h2 className="text-2xl font-bold tracking-tight">Shop</h2><IconButton size="md" variant="ghost" aria-label="Close menu" onClick={() => setMenu(false)} icon={<X size={22} aria-hidden="true" />} /></div>
        <nav aria-label="Phone" className="space-y-6 px-5 pb-8">
          {SHELVES.map(({ name, items }) => (
            <section key={name}><h3 className="font-semibold">{name}</h3>
              <ul className="mt-2 grid grid-cols-2 gap-2">{items.map(([label, photo, price]) => <li key={label}><a href="#shelf" onClick={() => setMenu(false)} className={`block overflow-hidden rounded-xl bg-muted ${ring}`}><img src={`/gallery/photos/${photo}.webp`} alt="" width={400} height={300} loading="lazy" className="aspect-[4/3] w-full object-cover" /><span className="block px-3 py-2.5 font-semibold leading-5">{label}<span className="block text-sm font-normal text-secondary">{price}</span></span></a></li>)}</ul>
            </section>
          ))}
        </nav>
      </Drawer>
    </header>
  );
}
