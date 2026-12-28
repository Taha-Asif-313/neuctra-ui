"use client";

import { useRef, useState } from "react";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import { MotionConfig, motion } from "framer-motion";
import { ChartNoAxesColumn, Clock3, Euro, Hash, PaintBucket, Percent, Sigma, Undo2, WalletCards } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, NavButtons } from "./dashboardKit";
import { Bars, Chips, money, soft, tap } from "./phoneKit";
import { valueOf } from "./sheetMath";

const font = Atkinson_Hyperlegible_Next({ subsets: ["latin"], display: "swap", preload: false });
const TABS = [["budget", "Budget", WalletCards], ["hours", "Hours", Clock3], ["chart", "Chart", ChartNoAxesColumn]];
const COLUMNS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const ROWS = 18;
const FILLS = [["No colour", ""], ["Mint", "#b9f0d6"], ["Lemon", "#fbeb9e"], ["Rose", "#f8cfd3"]];
/** Rows of text into { A1: "…" }. */
const fill = (rows) => Object.fromEntries(rows.flatMap((row, y) => row.map((text, x) => [COLUMNS[x] + (y + 1), String(text)])).filter(([, text]) => text));
const lines = (from, to, make) => Array.from({ length: to - from + 1 }, (_, index) => make(from + index));
const everyCell = (columns, from, to, style) => Object.fromEntries(columns.flatMap((column) => lines(from, to, (row) => [column + row, style])));
const BUDGET = [["Flour", 1240, 1310, 1190], ["Butter", 860, 910, 940], ["Rent", 2400, 2400, 2400], ["Wages", 6800, 6950, 7200], ["Power", 540, 495, 470], ["Boxes", 310, 380, 355]];
const PEOPLE = [["Mina", 8, 8, 0, 8, 6], ["Tom", 0, 8, 8, 8, 8], ["Omar", 6, 6, 6, 0, 8], ["Sara", 4, 0, 4, 8, 8]];
const START = {
  budget: {
    cells: fill([["Cost", "April", "May", "June", "Total", "Share"], ...BUDGET.map((row, index) => [...row, `=SUM(B${index + 2}:D${index + 2})`, `=E${index + 2}/E9`]), [], ["All costs", "=SUM(B2:B7)", "=SUM(C2:C7)", "=SUM(D2:D7)", "=SUM(E2:E7)", "=SUM(F2:F7)"], ["Sales", 15200, 16100, 17450, "=SUM(B10:D10)"], ["Left over", "=B10-B9", "=C10-C9", "=D10-D9", "=E10-E9", "=E11/E10"]]),
    looks: { ...everyCell(["B", "C", "D", "E"], 2, 11, { as: "euro" }), ...everyCell(["F"], 2, 11, { as: "percent" }), ...Object.fromEntries(COLUMNS.slice(0, 6).map((column) => [`${column}11`, { as: column === "F" ? "percent" : column === "A" ? undefined : "euro", fill: "#b9f0d6" }])) },
  },
  hours: {
    cells: fill([["Baker", "Tue", "Wed", "Thu", "Fri", "Sat", "Hours", "Pay"], ...PEOPLE.map((row, index) => [...row, `=SUM(B${index + 2}:F${index + 2})`, `=G${index + 2}*B9`]), [], ["Together", ...["B", "C", "D", "E", "F", "G", "H"].map((column) => `=SUM(${column}2:${column}5)`)], [], ["Per hour", 17.5]]),
    looks: { ...everyCell(["H"], 2, 7, { as: "euro" }), B9: { as: "euro", fill: "#fbeb9e" } },
  },
};
const read = (cells, id) => { try { return { value: valueOf(cells, id) }; } catch (error) { return { error: error.message }; } };
const show = (value, as) => typeof value !== "number" ? value : as === "euro" ? money(Math.round(value * 100)).replace(/\.00$/, "") : as === "percent" ? `${(value * 100).toFixed(1)}%` : String(Math.round(value * 100) / 100);

export default function SheetApp() {
  const [tab, setTab] = useState("budget");
  const [sheets, setSheets] = useState(START);
  const [past, setPast] = useState([]);
  const save = (id, next) => { setPast([...past, sheets]); setSheets({ ...sheets, [id]: { ...sheets[id], ...next } }); };
  const undo = () => { setSheets(past.at(-1)); setPast(past.slice(0, -1)); };
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#0d6248", "#0d6248", "#ffffff", "#15201c", "#53635c", "#f0f4f2", "#ffffff", "#d3ddd8"]} dark={["#177a5c", "#b9f0d6", "#101513", "#eef5f2", "#a9b8b1", "#1f2825", "#171e1b", "#36443e"]} />
      <div className="flex h-dvh min-h-[32rem] flex-col bg-background text-foreground">
        <header className="flex items-center justify-between gap-4 px-4 pt-4 md:px-6"><h1 className="flex items-baseline gap-4 text-xl font-bold tracking-tight">Columnist<span className="text-base font-normal text-secondary">Corner Oven, 2026</span></h1><button type="button" aria-label="Undo" disabled={!past.length} onClick={undo} className={`grid size-11 place-items-center rounded-full bg-muted disabled:opacity-40 ${tap}`}><Undo2 size={19} aria-hidden="true" /></button></header>
        <main className="min-h-0 flex-1"><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="h-full">{tab === "chart" ? <Chart cells={sheets.budget.cells} go={setTab} /> : <Sheet id={tab} sheet={sheets[tab]} save={save} />}</motion.div></main>
        <NavButtons label="Main" name="sheet" items={TABS} value={tab} onChange={setTab} className="flex gap-1 border-t border-border bg-muted px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:px-6" itemClass="gap-2 px-5 pb-3 pt-3 font-semibold max-md:flex-1 max-md:justify-center max-md:px-2" onClass="text-white" offClass="text-secondary" markClass="rounded-b-[1.25rem] bg-primary" iconSize={18} />
      </div>
    </div></MotionConfig>
  );
}

function Sheet({ id, sheet, save }) {
  const [at, setAt] = useState(id === "budget" ? "E9" : "G2");
  const [draft, setDraft] = useState(null);
  const table = useRef(null);
  const { cells, looks } = sheet;
  const [column, row] = [at[0], Number(at.slice(1))];
  const { value, error } = read(cells, at);
  const look = looks[at] ?? {};
  const focus = (cell) => requestAnimationFrame(() => table.current?.querySelector(`[data-cell="${cell}"]`)?.focus());
  const step = (x, y) => { const next = COLUMNS[Math.min(COLUMNS.length - 1, Math.max(0, COLUMNS.indexOf(column) + x))] + Math.min(ROWS, Math.max(1, row + y)); setAt(next); focus(next); };
  const write = (text) => { if (text !== (cells[at] ?? "")) save(id, { cells: { ...cells, [at]: text } }); };
  const keep = () => { if (draft !== null) { write(draft); setDraft(null); } };
  const style = (change) => save(id, { looks: { ...looks, [at]: { ...look, ...change } } });
  const total = () => { let first = row; while (first > 1 && typeof read(cells, column + (first - 1)).value === "number") first -= 1; if (first < row) write(`=SUM(${column}${first}:${column}${row - 1})`); };
  const canSum = row > 1 && typeof read(cells, column + (row - 1)).value === "number";
  const keys = (event) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (way) { event.preventDefault(); step(...way); }
    else if (event.key === "Enter" || event.key === "F2") { event.preventDefault(); setDraft(cells[at] ?? ""); }
    else if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); write(""); }
    else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); setDraft(event.key); }
  };
  const inCell = (event) => { if (event.key === "Enter" || event.key === "Tab") { event.preventDefault(); keep(); step(event.key === "Tab" ? (event.shiftKey ? -1 : 1) : 0, event.key === "Enter" ? 1 : 0); } else if (event.key === "Escape") { setDraft(null); focus(at); } };
  const tool = (on) => `grid h-11 min-w-11 place-items-center rounded-[0.9rem] px-3 transition-colors duration-200 disabled:opacity-40 ${tap} ${on ? "bg-foreground text-background" : ""}`;
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:px-6">
        <form onSubmit={(event) => { event.preventDefault(); keep(); step(0, 1); }} className="flex min-w-0 flex-1 basis-80 items-center overflow-hidden rounded-[1.1rem] border border-secondary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-foreground"><b className="grid h-12 w-14 shrink-0 place-items-center bg-[#b9f0d6] text-[#15201c]">{at}</b><input aria-label={`What is in ${at}`} value={draft ?? cells[at] ?? ""} maxLength={80} spellCheck={false} onChange={(event) => setDraft(event.target.value)} onBlur={keep} placeholder="Type a number, a word or =SUM(B2:B7)" className="h-12 min-w-0 flex-1 bg-transparent px-4 text-lg outline-none placeholder:text-secondary" /></form>
        <div role="toolbar" aria-label="Cell" className="flex items-center gap-1 rounded-[1.25rem] bg-muted p-1">{[["euro", "Euros", Euro], ["percent", "Percent", Percent], [undefined, "Plain", Hash]].map(([as, name, Icon]) => <button key={name} type="button" aria-label={name} title={name} aria-pressed={look.as === as} onClick={() => style({ as })} className={tool(look.as === as)}><Icon size={18} aria-hidden="true" /></button>)}<button type="button" disabled={!canSum} onClick={total} className={`${tool(false)} flex! items-center gap-2 font-semibold`}><Sigma size={18} aria-hidden="true" />Sum</button><button type="button" aria-label={`Colour: ${FILLS.find(([, colour]) => colour === (look.fill ?? ""))[0]}`} title="Colour" onClick={() => style({ fill: FILLS[(FILLS.findIndex(([, colour]) => colour === (look.fill ?? "")) + 1) % FILLS.length][1] })} style={{ background: look.fill || undefined }} className={`${tool(false)} ${look.fill ? "text-[#15201c]" : ""}`}><PaintBucket size={18} aria-hidden="true" /></button></div>
        <p role="status" className="w-full text-sm text-secondary md:w-40 md:text-right">{error ?? (typeof value === "number" && cells[at]?.startsWith("=") ? `Works out to ${show(value, look.as)}` : "")}</p>
      </div>
      <div ref={table} className="min-h-0 flex-1 overflow-auto border-t border-border">
        <table role="grid" aria-label={id === "budget" ? "Budget" : "Hours"} className="w-full min-w-[56rem] table-fixed border-separate border-spacing-0">
          <thead><tr role="row"><th scope="col" className="sticky left-0 top-0 z-20 w-11 border-b border-r border-border bg-muted"><span className="sr-only">Row</span></th>{COLUMNS.map((name) => <th key={name} scope="col" className={`sticky top-0 z-10 h-9 border-b border-r border-border text-sm font-semibold transition-colors duration-200 ${name === column ? "bg-primary text-white" : "bg-muted text-secondary"}`}>{name}</th>)}</tr></thead>
          <tbody>{lines(1, ROWS, (line) => <tr key={line} role="row"><th scope="row" className={`sticky left-0 z-10 h-11 border-b border-r border-border text-sm font-semibold transition-colors duration-200 ${line === row ? "bg-primary text-white" : "bg-muted text-secondary"}`}>{line}</th>{COLUMNS.map((name) => {
            const cell = name + line;
            const on = cell === at;
            const { value: found, error: wrong } = read(cells, cell);
            const { as, fill: paint } = looks[cell] ?? {};
            return <td key={cell} role="gridcell" data-cell={cell} tabIndex={on ? 0 : -1} aria-selected={on} onFocus={() => { if (!on) setAt(cell); }} onDoubleClick={() => setDraft(cells[cell] ?? "")} onKeyDown={on && draft === null ? keys : undefined} style={{ background: paint || undefined }} className={`relative h-11 cursor-cell overflow-hidden text-ellipsis whitespace-nowrap border-b border-r border-border px-3 outline-none ${typeof found === "number" ? "text-right tabular-nums" : ""} ${line === 1 || name === "A" ? "font-bold" : ""} ${paint ? "text-[#15201c]" : ""} ${wrong ? "text-sm font-semibold" : ""}`}>
              {wrong ? "Check this" : show(found, as)}{on && <motion.span layoutId={`cell-${id}`} aria-hidden="true" transition={{ type: "spring", stiffness: 700, damping: 48 }} className="pointer-events-none absolute inset-0 rounded-[0.4rem] border-3 border-(--lift)" />}
              {on && draft !== null && <CellInput cell={cell} draft={draft} setDraft={setDraft} keep={keep} onKeyDown={inCell} />}</td>;
          })}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

/** Lies over the cell while you type. The bar above shows the same text. */
const CellInput = ({ cell, draft, setDraft, keep, onKeyDown }) => <input ref={(node) => { if (node && node.dataset.ready !== "yes" && !document.activeElement?.matches("form input")) { node.dataset.ready = "yes"; node.focus(); } }} aria-label={`Write in ${cell}`} value={draft} maxLength={80} spellCheck={false} onChange={(event) => setDraft(event.target.value)} onBlur={keep} onKeyDown={onKeyDown} className="absolute inset-0 size-full rounded-[0.4rem] border-3 border-(--lift) bg-background px-2 font-normal text-foreground outline-none" />;

function Chart({ cells, go }) {
  const [month, setMonth] = useState("E");
  const [at, setAt] = useState(3);
  const amount = (id) => { const { value } = read(cells, id); return typeof value === "number" ? value : 0; };
  const data = lines(2, 7, (row) => [String(read(cells, `A${row}`).value ?? ""), amount(month + row)]);
  const all = data.reduce((sum, [, value]) => sum + value, 0);
  const cash = (value) => money(Math.round(value) * 100).replace(/\.00$/, "");
  return (
    <div className="h-full overflow-y-auto px-4 pb-10 pt-5 md:px-6"><div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section aria-label="Costs" className={`bg-muted p-6 md:p-9 ${soft}`}><h2 className="text-balance text-3xl font-bold leading-[1.05] tracking-[-0.04em] md:text-5xl">{data[at][0] || "This"}: {all ? Math.round((data[at][1] / all) * 100) : 0}% of the money</h2><Chips label="Month" items={[["B", "April"], ["C", "May"], ["D", "June"], ["E", "All three"]]} value={month} onChange={setMonth} className="mx-0! mt-5 px-0!" offClass="bg-background" /><div className="mt-6"><Bars label="Costs" data={data} value={at} onChange={setAt} format={cash} className="h-72 md:h-[24rem] xl:h-[max(24rem,calc(100dvh-29rem))]" onClass="bg-primary" offClass="bg-background" /></div></section>
      <aside aria-label="Left over" className={`flex flex-col justify-between gap-8 bg-[#b9f0d6] p-7 text-[#15201c] ${soft}`}><div><h2 className="text-xl font-bold tracking-tight">Left over</h2><p className="mt-1 text-5xl font-bold tracking-[-0.05em]"><Count value={amount(`${month}11`)} format={cash} /></p></div><dl className="grid gap-3">{[["Sales", 10], ["Costs", 9]].map(([name, row]) => <div key={name}><dt className="flex justify-between">{name}<b className="tabular-nums">{cash(amount(month + row))}</b></dt><dd aria-hidden="true" className="mt-1.5 h-5 overflow-hidden rounded-full bg-white"><motion.span initial={{ width: 0 }} animate={{ width: `${Math.min(100, (amount(month + row) / Math.max(1, amount(`${month}10`), amount(`${month}9`))) * 100)}%` }} transition={{ duration: 0.7, ease: EASE }} className="block h-full rounded-full bg-[#0d6248]" /></dd></div>)}</dl><button type="button" onClick={() => go("budget")} className={`min-h-12 rounded-full bg-[#15201c] px-5 font-semibold text-white ${tap}`}>Change the numbers</button></aside>
    </div></div>
  );
}
