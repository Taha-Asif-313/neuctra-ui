"use client";

import { useRef, useState } from "react";
import { Red_Hat_Text } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Button, Input } from "@neuctra/ui";
import { ArrowLeft, AudioLines, FileSpreadsheet, FileText, Files, FolderPlus, HardDrive, Search, Star, Trash2, Upload, UserRound, Users, X } from "lucide-react";
import { Theme } from "./compactKit";
import { Count, EASE, Face, NavButtons, SidePanel } from "./dashboardKit";
import { Chips, photo, soft, tap } from "./phoneKit";

const font = Red_Hat_Text({ subsets: ["latin"], display: "swap", preload: false });
const title = "text-balance text-3xl font-bold leading-[1.05] tracking-[-0.045em] md:text-5xl";
const card = "bg-[#f2dcb0] text-[#33230c]";

const TABS = [["files", "Files", Files], ["shared", "Shared", Users], ["space", "Space", HardDrive]];
const TEAM = { mina: ["Mina", "person-6"], tom: ["Tom", "calm-tom"], omar: ["Omar", "calm-omar"], sara: ["Sara", "person-1"] };
const KINDS = { photo: ["Photos", null], doc: ["Documents", FileText], sheet: ["Sheets", FileSpreadsheet], sound: ["Sound", AudioLines] };
const TINT = { photo: "bg-[#7a4c12]", doc: "bg-[#b77a2b]", sheet: "bg-[#dcae62]", sound: "bg-[#f2dcb0]" };
const LIMIT = 5000;
const FOLDERS = [{ id: "shop", name: "The shop" }, { id: "menu", name: "Menus" }, { id: "press", name: "Press" }];
// Sizes are in megabytes.
const START = [
  { id: 1, name: "Shop front", kind: "photo", src: photo("shop-till"), size: 420, folder: "shop", by: "mina", with: ["tom"], star: true },
  { id: 2, name: "Counter", kind: "photo", src: photo("counter"), size: 310, folder: "shop", by: "mina", with: [] },
  { id: 3, name: "Lease 2026", kind: "doc", size: 12, folder: "shop", by: "tom", with: ["mina", "sara"] },
  { id: 4, name: "Summer menu", kind: "doc", size: 8, folder: "menu", by: "sara", with: ["tom", "omar"], star: true },
  { id: 5, name: "Prices", kind: "sheet", size: 3, folder: "menu", by: "sara", with: [] },
  { id: 6, name: "Sourdough", kind: "photo", src: photo("bread"), size: 260, folder: "press", by: "omar", with: [] },
  { id: 7, name: "Radio interview", kind: "sound", size: 640, folder: "press", by: "omar", with: ["mina"] },
  { id: 8, name: "Pouring coffee", kind: "photo", src: photo("coffee"), size: 380, folder: null, by: "mina", with: [], star: true },
  { id: 9, name: "Staff rota", kind: "sheet", size: 2, folder: null, by: "tom", with: ["mina", "omar", "sara"] },
  { id: 10, name: "Chocolate cake", kind: "photo", src: photo("cake"), size: 290, folder: null, by: "sara", with: [] },
  { id: 11, name: "Oven manual", kind: "doc", size: 96, folder: null, by: "tom", with: [] },
];
const weight = (mb) => (mb >= 1000 ? `${(mb / 1000).toFixed(1)} GB` : mb < 1 ? "Under 1 MB" : `${Math.round(mb)} MB`);
const kindOf = ({ type, name }) => type.startsWith("image/") ? "photo" : type.startsWith("audio/") ? "sound" : /\.(xlsx?|csv|ods)$/i.test(name) ? "sheet" : "doc";

export default function FileStorage() {
  const [tab, setTab] = useState("files");
  const [files, setFiles] = useState(START);
  const [folders, setFolders] = useState(FOLDERS);
  const [open, setOpen] = useState(null);
  const [gone, setGone] = useState([]);
  const change = (id, next) => setFiles(files.map((file) => (file.id === id ? { ...file, ...next } : file)));
  const remove = (file) => { setFiles(files.filter(({ id }) => id !== file.id)); setGone([file, ...gone]); if (open === file.id) setOpen(null); };
  const back = (file) => { setGone(gone.filter(({ id }) => id !== file.id)); setFiles([...files, file]); };
  const used = files.reduce((sum, { size }) => sum + size, 0);
  const app = { files, setFiles, folders, setFolders, change, remove, open, setOpen, gone, setGone, back, used };
  const Page = PAGES[tab];
  const file = files.find(({ id }) => id === open);
  return (
    <MotionConfig reducedMotion="user"><div className={font.className}>
      <Theme light={["#7a4c12", "#7a4c12", "#ffffff", "#291c0a", "#66563f", "#f7f1e6", "#ffffff", "#e7dbc6"]} dark={["#94611f", "#f2dcb0", "#130e07", "#faf4e8", "#c1b299", "#271e11", "#1b150c", "#433521"]} />
      <div className="min-h-dvh bg-background pb-24 text-foreground md:pb-0">
        <header className="mx-auto flex max-w-7xl items-end justify-between gap-4 px-5 pt-5 md:px-8 md:pt-6"><p className="pb-3 text-xl font-bold tracking-tight">Drawerful</p>
          <NavButtons label="Main" name="drawer" items={TABS} value={tab} onChange={(next) => { setTab(next); setOpen(null); }} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-border bg-background px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 md:static md:flex md:border-0 md:p-0" itemClass="justify-center gap-2 px-7 pb-2.5 pt-2.5 font-semibold max-md:flex-col max-md:gap-1 max-md:text-xs" onClass="text-[#33230c]" offClass="text-secondary" markClass="rounded-[1.4rem] bg-[#f2dcb0] md:rounded-b-none" iconSize={19} /></header>
        <main className="mx-auto max-w-7xl md:px-3"><div className="border-t-8 border-[#f2dcb0] bg-background px-5 pb-14 pt-8 md:rounded-t-[1.75rem] md:pt-10"><div className="flex items-start gap-6"><motion.div key={tab} initial={tab === TABS[0][0] ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="min-w-0 flex-1"><Page {...app} /></motion.div>
          <SidePanel id={file?.id} label={file?.name ?? "File"} onClose={() => setOpen(null)}>{file && <Detail key={file.id} file={file} folders={folders} change={change} remove={remove} />}</SidePanel></div></div></main>
      </div>
    </div></MotionConfig>
  );
}

const Cover = ({ file, className = "" }) => { const Icon = KINDS[file.kind][1]; return file.src ? <img src={file.src} alt="" draggable={false} className={`size-full object-cover ${className}`} /> : <span aria-hidden="true" className={`grid size-full place-items-center ${card} ${className}`}>{Icon ? <Icon size={44} strokeWidth={1.4} /> : null}</span>; };

function FilesPage({ files, setFiles, folders, setFolders, change, open, setOpen, used }) {
  const [folder, setFolder] = useState(null);
  const [show, setShow] = useState("all");
  const [query, setQuery] = useState("");
  const [over, setOver] = useState(null);
  const [name, setName] = useState(null);
  const upload = useRef(null);
  const words = query.trim().toLowerCase();
  const everywhere = words || show !== "all";
  const shown = files.filter((file) => (everywhere || file.folder === folder) && (show === "all" || (show === "star" ? file.star : file.kind === show)) && file.name.toLowerCase().includes(words));
  const add = (event) => {
    const first = Math.max(...files.map(({ id }) => id)) + 1;
    // Everything stays in this browser tab. Send the files to your own storage here.
    const fresh = [...event.target.files].map((item, index) => ({ id: first + index, name: item.name.replace(/\.[^.]+$/, ""), kind: kindOf(item), src: item.type.startsWith("image/") ? URL.createObjectURL(item) : undefined, size: item.size / 1e6, folder, by: "mina", with: [] }));
    setFiles([...files, ...fresh]); event.target.value = "";
  };
  const make = (event) => { event.preventDefault(); if (!name.trim()) return; setFolders([...folders, { id: `${name.trim()}-${folders.length}`, name: name.trim() }]); setName(null); };
  const drop = (id) => (event) => { event.preventDefault(); setOver(null); const file = Number(event.dataTransfer.getData("text/plain")); if (file) change(file, { folder: id }); };
  const target = (id) => ({ onDragOver: (event) => { event.preventDefault(); setOver(id); }, onDragLeave: () => setOver(null), onDrop: drop(id) });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3">{folder && !everywhere && <button type="button" aria-label="Back to all files" onClick={() => setFolder(null)} {...target(null)} className={`grid size-12 shrink-0 place-items-center rounded-full bg-muted ${tap}`}><ArrowLeft size={20} aria-hidden="true" /></button>}<h1 className={title}>{everywhere ? `${shown.length} found` : folder ? folders.find(({ id }) => id === folder).name : "All files"}</h1></div>
        <div className="flex gap-2"><Button variant="outline" size="lg" className="rounded-full!" iconBefore={<FolderPlus size={18} aria-hidden="true" />} onClick={() => setName(name === null ? "" : null)}>Folder</Button><Button size="lg" className="rounded-full!" iconBefore={<Upload size={18} aria-hidden="true" />} disabled={used >= LIMIT} onClick={() => upload.current.click()}>Upload</Button><input ref={upload} type="file" multiple aria-label="Choose files" onChange={add} className="hidden" /></div></div>
      <AnimatePresence initial={false}>{name !== null && <motion.form onSubmit={make} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="overflow-hidden"><div className="flex max-w-md items-end gap-2 px-1 pb-1 pt-5"><Input label="Folder name" value={name} maxLength={24} onChange={(event) => setName(event.target.value)} wrapperClassName="min-w-0 flex-1" /><Button type="submit" className="rounded-full!" disabled={!name.trim()}>Make it</Button></div></motion.form>}</AnimatePresence>
      <div className="mt-6 grid items-center gap-3 lg:grid-cols-[18rem_minmax(0,1fr)]"><Input type="search" label="Search files" labelClassName="sr-only" placeholder="Search every folder" value={query} onChange={(event) => setQuery(event.target.value)} prefixIcon={Search} /><Chips label="Show" items={[["all", "All"], ["star", "Starred"], ...Object.entries(KINDS).map(([id, [text]]) => [id, text])]} value={show} onChange={setShow} className="max-lg:-mx-5 lg:mx-0! lg:px-0!" /></div>
      {!everywhere && !folder && <ul className="mt-7 grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{folders.map(({ id, name: label }) => { const inside = files.filter((file) => file.folder === id); return <li key={id} {...target(id)}><button type="button" onClick={() => setFolder(id)} className={`group relative block h-40 w-full rounded-[1.75rem] text-left ${tap}`}>
        <span aria-hidden="true" className="absolute left-0 top-0 h-12 w-2/5 rounded-t-[1.1rem] bg-[#dcae62]" /><span aria-hidden="true" className="absolute inset-x-0 bottom-0 top-4 rounded-[1.5rem] rounded-tl-none bg-[#dcae62]" />
        {inside.slice(0, 3).map((file, index) => <span key={file.id} aria-hidden="true" style={{ left: `${8 + index * 28}%` }} className={`absolute top-7 h-24 w-[26%] overflow-hidden rounded-xl transition-transform duration-300 motion-reduce:transition-none ${over === id ? "-translate-y-5" : "group-hover:-translate-y-3"}`}><Cover file={file} className={file.src ? "" : "bg-white!"} /></span>)}
        <span className={`absolute inset-x-0 bottom-0 flex h-20 items-center justify-between rounded-[1.5rem] px-5 transition-colors duration-300 ${over === id ? "bg-[#7a4c12] text-white" : card}`}><b className="truncate text-xl font-bold tracking-tight">{label}</b><span>{inside.length}</span></span></button></li>; })}</ul>}
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4"><AnimatePresence initial={false} mode="popLayout">{shown.map((file) => <motion.li key={file.id} layout initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.28, ease: EASE }} className="relative min-w-0"><div draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", String(file.id))}><button type="button" aria-pressed={open === file.id} onClick={() => setOpen(file.id)} className={`block w-full rounded-[1.75rem] text-left ${tap}`}><span className={`block aspect-[4/3] overflow-hidden rounded-[1.5rem] border-3 [corner-shape:squircle] ${open === file.id ? "border-(--lift)" : "border-transparent"}`}><Cover file={file} /></span><b className="mt-2 block truncate font-semibold">{file.name}</b><span className="block truncate text-sm text-secondary">{weight(file.size)}, {TEAM[file.by][0]}</span></button></div>
        <button type="button" aria-label={`Star ${file.name}`} aria-pressed={Boolean(file.star)} onClick={() => change(file.id, { star: !file.star })} className={`absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-white text-[#7a4c12] ${tap}`}><Star size={18} aria-hidden="true" className={file.star ? "fill-current" : ""} /></button></motion.li>)}</AnimatePresence></ul>
      {!shown.length && <p role="status" className="mt-2 text-lg text-secondary">{everywhere ? "No file matches that." : "Empty. Upload something, or move a file here."}</p>}
    </>
  );
}

function Detail({ file, folders, change, remove }) {
  return (
    <div className="mt-3"><div className="aspect-[4/3] overflow-hidden rounded-[1.5rem] [corner-shape:squircle]"><Cover file={file} /></div>
      <Input label="Name" labelClassName="sr-only" value={file.name} maxLength={40} onChange={(event) => change(file.id, { name: event.target.value })} size="lg" wrapperClassName="mt-4" /><p className="mt-2 text-sm text-secondary">{weight(file.size)}, added by {TEAM[file.by][0]}</p>
      <h3 className="mt-5 text-sm font-semibold">Folder</h3><div role="group" aria-label="Folder" className="mt-2 flex flex-wrap gap-2">{[{ id: null, name: "None" }, ...folders].map(({ id, name }) => <button key={String(id)} type="button" aria-pressed={file.folder === id} onClick={() => change(file.id, { folder: id })} className={`min-h-11 rounded-full px-4 text-sm font-semibold transition-colors duration-300 ${tap} ${file.folder === id ? card : "bg-muted"}`}>{name}</button>)}</div>
      <h3 className="mt-5 text-sm font-semibold">Who can open it</h3><div role="group" aria-label="Who can open it" className="mt-2 flex gap-2">{Object.entries(TEAM).filter(([id]) => id !== file.by).map(([id, [name, face]]) => { const on = file.with.includes(id); return <button key={id} type="button" aria-pressed={on} onClick={() => change(file.id, { with: on ? file.with.filter((item) => item !== id) : [...file.with, id] })} className={`grid flex-1 justify-items-center gap-1 rounded-[1.25rem] py-3 text-sm font-semibold transition-colors duration-300 ${tap} ${on ? card : "bg-muted"}`}><Face src={photo(face)} size="sm" />{name}</button>; })}</div>
      <button type="button" onClick={() => remove(file)} className={`mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-muted font-semibold ${tap}`}><Trash2 size={18} aria-hidden="true" />Move to bin</button></div>
  );
}

function Shared({ files, change, setOpen }) {
  const [who, setWho] = useState("tom");
  const list = files.filter((file) => file.with.includes(who));
  const [name, face] = TEAM[who];
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div role="group" aria-label="People" className="grid grid-cols-4 gap-2 lg:grid-cols-2">{Object.entries(TEAM).map(([id, [text, picture]]) => <button key={id} type="button" aria-pressed={who === id} onClick={() => setWho(id)} className={`grid justify-items-center gap-2 p-3 font-semibold transition-colors duration-300 lg:p-5 ${soft} ${tap} ${who === id ? card : "bg-muted"}`}><img src={photo(picture)} alt="" className="aspect-square w-full rounded-[1.25rem] object-cover [corner-shape:squircle]" />{text}</button>)}</div>
      <motion.div key={who} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: EASE }}><h1 className={title}>{name} can open {list.length} {list.length === 1 ? "file" : "files"}</h1>
        <ul className="mt-6 grid grid-cols-1 gap-2"><AnimatePresence initial={false} mode="popLayout">{list.map((file) => <motion.li key={file.id} layout exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.25 }} className={`flex items-center gap-4 bg-muted p-3 ${soft}`}><button type="button" onClick={() => setOpen(file.id)} className={`flex min-w-0 flex-1 items-center gap-4 rounded-[1.5rem] text-left ${tap}`}><span className="size-16 shrink-0 overflow-hidden rounded-[1.25rem] [corner-shape:squircle]"><Cover file={file} /></span><span className="min-w-0"><b className="block truncate text-lg font-semibold">{file.name}</b><span className="text-sm text-secondary">From {TEAM[file.by][0]}</span></span></button><button type="button" aria-label={`Stop sharing ${file.name} with ${name}`} onClick={() => change(file.id, { with: file.with.filter((id) => id !== who) })} className={`grid size-11 shrink-0 place-items-center rounded-full bg-background ${tap}`}><X size={18} aria-hidden="true" /></button></motion.li>)}</AnimatePresence></ul>
        {!list.length && <p className="mt-2 flex items-center gap-3 text-lg text-secondary"><Face src={photo(face)} size="sm" icon={<UserRound />} />Nothing shared yet. Open a file and pick {name}.</p>}</motion.div>
    </div>
  );
}

function Space({ files, remove, gone, setGone, back, used }) {
  const kinds = Object.entries(KINDS).map(([id, [name]]) => [id, name, files.filter(({ kind }) => kind === id).reduce((sum, { size }) => sum + size, 0)]);
  const big = [...files].sort((a, b) => b.size - a.size).slice(0, 5);
  return (
    <><h1 aria-live="polite" className={title}><Count value={(LIMIT - used) / 1000} format={(value) => value.toFixed(1)} /> GB left of {LIMIT / 1000}</h1>
      <div aria-hidden="true" className="mt-7 flex h-24 overflow-hidden rounded-[2rem] bg-muted [corner-shape:squircle] md:h-32">{kinds.map(([id, , size]) => <motion.span key={id} initial={{ width: 0 }} animate={{ width: `${(size / LIMIT) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} className={`h-full ${TINT[id]}`} />)}</div>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">{kinds.map(([id, name, size]) => <div key={id} className="flex items-center gap-2.5"><span aria-hidden="true" className={`size-4 rounded-full border border-border ${TINT[id]}`} /><dt>{name}</dt><dd className="font-semibold">{weight(size)}</dd></div>)}</dl>
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-2">{[["Biggest files", big, (file) => <button type="button" aria-label={`Move ${file.name} to bin`} onClick={() => remove(file)} className={`grid size-11 place-items-center rounded-full bg-background ${tap}`}><Trash2 size={18} aria-hidden="true" /></button>, "No files left."], ["Bin", gone, (file) => <button type="button" aria-label={`Put ${file.name} back`} onClick={() => back(file)} className={`min-h-11 rounded-full bg-background px-4 text-sm font-semibold ${tap}`}>Put back</button>, "The bin is empty."]].map(([name, list, action, none]) => <section key={name} aria-label={name}><div className="flex min-h-11 items-center justify-between"><h2 className="text-2xl font-bold tracking-tight">{name}</h2>{name === "Bin" && gone.length > 0 && <button type="button" onClick={() => setGone([])} className={`min-h-11 rounded-full px-4 text-sm font-semibold ${card} ${tap}`}>Empty bin</button>}</div><ul className="mt-3 grid grid-cols-1 gap-2"><AnimatePresence initial={false} mode="popLayout">{list.map((file) => <motion.li key={file.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="flex items-center gap-4 rounded-[1.6rem] bg-muted p-2.5 pr-3 [corner-shape:squircle]"><span className="size-13 shrink-0 overflow-hidden rounded-[1.1rem]"><Cover file={file} className="[&>svg]:size-6" /></span><span className="min-w-0 flex-1"><b className="block truncate font-semibold">{file.name}</b><span className="text-sm text-secondary">{weight(file.size)}</span></span>{action(file)}</motion.li>)}</AnimatePresence></ul>{!list.length && <p className="mt-1 text-secondary">{none}</p>}</section>)}</div></>
  );
}

const PAGES = { files: FilesPage, shared: Shared, space: Space };
