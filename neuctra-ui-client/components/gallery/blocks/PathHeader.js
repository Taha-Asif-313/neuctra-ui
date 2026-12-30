"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";

const TREE = {
  Northgate: { "Web shop": ["Overview", "Releases", "Errors", "Settings"], "Mobile app": ["Overview", "Builds", "Crashes"] },
  Lowfield: { "Booking site": ["Overview", "Visitors", "Settings"], "Staff portal": ["Overview", "People"] },
};
const NAMES = ["Team", "Project", "Page"];

/** The header is the path to where you are. Every part opens and jumps to its neighbours. */
export default function PathHeader() {
  const [path, setPath] = useState(["Northgate", "Web shop", "Releases"]);
  const [open, setOpen] = useState(null);
  const box = useRef(null);
  const choices = [Object.keys(TREE), Object.keys(TREE[path[0]]), TREE[path[0]][path[1]]];

  useEffect(() => {
    if (open === null) return undefined;
    const close = (event) => { if (event.key === "Escape" || (event.type === "pointerdown" && !box.current.contains(event.target))) setOpen(null); };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", close); };
  }, [open]);

  // Choosing a team or a project moves on to the first thing inside it.
  const pick = (level, name) => {
    const team = level === 0 ? name : path[0];
    const project = level === 1 ? name : level === 0 ? Object.keys(TREE[team])[0] : path[1];
    setPath([team, project, level === 2 ? name : TREE[team][project][0]]);
    setOpen(null);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background text-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <a href="#top" aria-label="Railyard, home" className="grid size-11 shrink-0 place-items-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary"><svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true"><path d="M3 3h9v9H3zM16 16h9v9h-9z" className="fill-foreground" /><path d="M16 3h9v9h-9zM3 16h9v9H3z" className="fill-primary" /></svg></a>
        <nav ref={box} aria-label="Where you are" className="min-w-0 flex-1">
          <ol className="flex min-w-0 items-center">
            {path.map((name, level) => (
              <li key={NAMES[level]} className={`relative flex items-center ${level === 0 ? "max-md:hidden" : "min-w-0"}`}>
                <span aria-hidden="true" className={`h-6 w-px shrink-0 rotate-[20deg] bg-foreground ${level === 1 ? "max-md:hidden" : ""} mx-1`} />
                <button type="button" aria-expanded={open === level} aria-label={`${NAMES[level]}: ${name}`} onClick={() => setOpen(open === level ? null : level)} className={`flex h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary sm:px-3 ${level === 2 ? "font-semibold" : ""} ${open === level ? "bg-muted" : ""}`}><span className="truncate">{name}</span><ChevronsUpDown size={14} aria-hidden="true" className="shrink-0" /></button>
                {open === level && (
                  <div className={`absolute top-full z-10 mt-2 w-60 rounded-xl border border-foreground bg-background p-1.5 ${level === 2 ? "max-md:right-0 md:left-0" : "left-0"}`}>
                    <p className="px-3 pb-1 pt-2 text-sm text-secondary">{NAMES[level]}</p>
                    <ul>{choices[level].map((choice) => <li key={choice}><button type="button" aria-current={choice === name ? "true" : undefined} onClick={() => pick(level, choice)} className="flex h-11 w-full cursor-pointer items-center justify-between rounded-lg px-3 text-left font-medium hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-primary">{choice}{choice === name && <Check size={17} aria-hidden="true" />}</button></li>)}</ul>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <a href="#docs" className="flex h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary max-sm:hidden">Docs</a>
        <a href="#account" aria-label="Your account" className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><img src="/gallery/photos/man-smile-close.webp" alt="" width={80} height={80} className="size-9 rounded-full object-cover" /></a>
      </div>
    </header>
  );
}
