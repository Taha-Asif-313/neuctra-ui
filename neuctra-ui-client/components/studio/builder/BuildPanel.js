"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Reorder, useDragControls } from "framer-motion";
import { Button, Callout, IconButton, Input, Spinner, Switch, Textarea, ToggleGroup } from "@neuctra/ui";
import * as Icons from "./icons";
import { AI_CHAT, MAX_PARTS, innerOf, isPhone, offered, roomInMenu, studioOf } from "@/lib/studio/builder";
import { SOLID_TOGGLE } from "@/lib/studio/theme";

const { ArrowDown, ArrowLeft, ArrowUp, Copy, GripVertical, Layers, Pencil, Plus, Search, Trash2, Wand2 } = Icons;
const TAB_ICONS = ["House", "Search", "ShoppingBag", "Heart", "Calendar", "MessageCircle", "Bell", "User", "Settings", "Star", "MapPin", "Wallet"];
const MENU_ICONS = ["LayoutDashboard", "ChartNoAxesColumn", "Inbox", "SquareKanban", "UsersRound", "Receipt"];
// Textarea has no size prop; this matches Input size="sm".
const SMALL_TEXTAREA = "px-3 py-1.5 text-xs leading-5";
const TYPES = {
  site: [{ value: "section", label: "Sections" }, { value: "component", label: "Components" }, { value: "page", label: "Pages" }],
  app: [{ value: "page", label: "Screens" }, { value: "component", label: "Components" }],
  web: [{ value: "page", label: "Pages" }, { value: "component", label: "Components" }],
};
// A web app's screens are called pages, and its tab bar is a side menu.
const nounOf = (spec) => (studioOf(spec) === "web" ? "page" : "screen");

const ADD = { value: "add", label: "Add", icon: <Plus size={15} aria-hidden="true" /> };
const OUTLINE = (label) => ({ value: "outline", label, icon: <Layers size={15} aria-hidden="true" /> });

/** Left panel, build tab: the library, the page outline, or the selected part. */
export default function BuildPanel({ builder, spec, library, retry, busy, onAsk, canAsk }) {
  const [view, setView] = useState(spec.kind === "app" ? "outline" : "add");
  if (builder.part) return <Inspector key={builder.part.id} builder={builder} spec={spec} library={library} busy={busy} onAsk={onAsk} canAsk={canAsk} />;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 space-y-3 p-3 pb-0">
        <ToggleGroup itemClassName={SOLID_TOGGLE}
          aria-label="Build"
          size="sm"
          fullWidth
          value={builder.insertAfter === undefined ? view : "add"}
          onChange={(value) => {
            if (!value) return;
            builder.setInsertAfter(undefined);
            setView(value);
          }}
          options={spec.kind === "app" ? [OUTLINE(TYPES[studioOf(spec)][0].label), ADD] : [ADD, OUTLINE("Page order")]}
        />
      </div>
      {view === "add" || builder.insertAfter !== undefined ? <LibraryList builder={builder} spec={spec} library={library} retry={retry} busy={busy} /> : <Outline builder={builder} spec={spec} busy={busy} />}
    </div>
  );
}

function LibraryList({ builder, spec, library, retry, busy }) {
  const studio = studioOf(spec);
  const [type, setType] = useState(TYPES[studio][0].value);
  const [query, setQuery] = useState("");
  if (!library) return <div className="grid flex-1 place-items-center"><Spinner label="Loading sections" /></div>;
  if (library === "error") return <Callout type="error" title="The library did not load" action={{ label: "Try again", onClick: retry }} className="m-3">Check your connection, then try again.</Callout>;

  const search = query.trim().toLowerCase();
  const items = offered(spec, library.items).filter((item) => (search ? `${item.title} ${item.group} ${item.description ?? ""}`.toLowerCase().includes(search) : item.type === type));
  const groups = [...new Set(items.map((item) => item.group))];
  const place = builder.insertAfter ? spec.sections.find((item) => item.id === builder.insertAfter)?.name : null;
  const disabled = busy || builder.full;

  return (
    <>
      <div className="shrink-0 space-y-3 border-b border-border p-3">
        <Input size="sm" type="search" aria-label="Search the library" placeholder={`Search ${TYPES[studio][0].label.toLowerCase()} and components`} prefixIcon={Search} value={query} onChange={(event) => setQuery(event.target.value)} />
        {!search && <ToggleGroup itemClassName={SOLID_TOGGLE} aria-label="What to add" size="sm" fullWidth value={type} onChange={(value) => value && setType(value)} options={TYPES[studio]} />}
        <p role="status" className="text-xs leading-5 text-secondary">
          {builder.full ? `This project has ${MAX_PARTS} parts, which is the most Studio keeps. Delete one to add another.` : place ? `The next one goes below ${place}.` : builder.insertAfter === null ? "The next one goes at the top." : spec.kind === "app" && type === "page" && !search ? `Click one to add it as a new ${nounOf(spec)}.` : "Drag onto the preview, or click to add at the end."}
        </p>
      </div>
      <div className="min-h-0 flex-1 space-y-7 overflow-y-auto p-3">
        {!items.length && <p className="py-10 text-center text-xs text-secondary">Nothing matches &ldquo;{query.trim()}&rdquo;.</p>}
        {groups.map((group) => (
          <section key={group} aria-label={group}>
            <h3 className="mb-2.5 text-sm font-semibold">{group}</h3>
            <ul className="grid grid-cols-2 gap-2.5">
              {items.filter((item) => item.group === group).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={disabled}
                    draggable={!disabled}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = "copy";
                      event.dataTransfer.setData("text/plain", item.title); // Firefox needs data to start a drag
                      builder.setDragging(item);
                    }}
                    onDragEnd={() => builder.setDragging(null)}
                    onClick={() => builder.add(item)}
                    aria-label={`Add ${item.title}`}
                    title={item.description}
                    className="group flex size-full cursor-grab flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {item.icon ? <ItemIcon name={item.icon} /> : <Shot id={item.id} phone={isPhone(item)} />}
                    <span className={`px-2.5 text-xs font-medium leading-4 text-foreground ${item.icon ? "pb-3 text-center" : "py-2"} w-full`}>{item.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function ItemIcon({ name }) {
  const Icon = Icons[name] ?? Icons.Square;
  return <span aria-hidden="true" className="grid h-16 w-full place-items-center text-secondary transition-colors group-hover:text-primary"><Icon size={22} /></span>;
}

const Shot = ({ id, phone }) => ["light", "dark"].map((theme) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img key={theme} src={`/gallery/${id}-${theme}.webp`} alt="" width={phone ? 300 : 1040} height={phone ? 600 : 650} loading="lazy" draggable={false} className={`w-full border-b border-border object-cover ${phone ? "aspect-[1/2]" : "aspect-[8/5]"} ${theme === "light" ? "dark:hidden" : "hidden dark:block"}`} />
));

function Outline({ builder, spec, busy }) {
  const app = spec.kind === "app";
  const noun = nounOf(spec);
  // In an app the first part is the screen itself, which stays on top.
  const [base, movable] = app ? [builder.parts[0], builder.parts.slice(1)] : [null, builder.parts];
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3">
      {app && (
        <section aria-label={TYPES[studioOf(spec)][0].label} className="mb-6">
          <ul className="space-y-1.5">
            {builder.screens.map((item) => (
              <li key={item.id} className="flex items-center gap-1">
                <button type="button" onClick={() => builder.openScreen(item.id)} aria-pressed={item.id === builder.screen} className="flex min-h-8 min-w-0 flex-1 items-center gap-2 rounded-md border border-border px-3 text-left text-xs font-medium transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:outline-primary">
                  <ScreenIcon item={item} />
                  <span className="truncate">{item.name}</span>
                </button>
                <IconButton size="sm" variant="ghost" aria-label={`Edit ${item.name}`} title="Edit words, photos, name and icon" onClick={() => { builder.openScreen(item.id); builder.select(item.id); }} icon={<Pencil size={14} aria-hidden="true" />} />
                <Tools builder={builder} item={item} busy={busy} last={builder.screens.length === 1} />
              </li>
            ))}
          </ul>
          <Button variant="outline" size="sm" fullWidth className="mt-3 text-xs" onClick={builder.addScreen} disabled={busy || builder.full} iconBefore={<Plus size={15} aria-hidden="true" />}>New {noun}</Button>
        </section>
      )}
      {app && base && <h3 className="mb-2 text-sm font-semibold">{innerOf(base) ? "Added to" : "On"} {base.name}</h3>}
      {!movable.length && <p className="rounded-xl border border-dashed border-border p-5 text-xs leading-5 text-secondary">{app ? `Nothing added to this ${noun} yet.` : "The page is empty."} Open Add to choose something.</p>}
      <Reorder.Group axis="y" values={movable.map((item) => item.id)} onReorder={(ids) => !busy && builder.reorder(ids)} className="space-y-1.5">
        {movable.map((item) => <Row key={item.id} item={item} builder={builder} busy={busy} />)}
      </Reorder.Group>
    </div>
  );
}

function Row({ item, builder, busy }) {
  const controls = useDragControls();
  return (
    <Reorder.Item value={item.id} dragListener={false} dragControls={controls} className="flex items-center gap-1 rounded-lg border border-border bg-background">
      <span aria-hidden="true" onPointerDown={(event) => !busy && controls.start(event)} className="grid h-8 w-7 cursor-grab touch-none place-items-center text-muted-foreground active:cursor-grabbing"><GripVertical size={15} /></span>
      <button type="button" onClick={() => builder.select(item.id)} className="min-h-8 min-w-0 flex-1 truncate text-left text-xs font-medium hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">{item.name}</button>
      <Tools builder={builder} item={item} busy={busy} />
    </Reorder.Item>
  );
}

/** The screen's tab icon; a dash when it has no tab. */
function ScreenIcon({ item }) {
  const Icon = item.inNav ? (Icons[item.icon] ?? Icons.Circle) : Icons.Minus;
  return <Icon size={14} aria-label={item.inNav ? "In the menu" : "Not in the menu"} className="shrink-0" />;
}

function Tools({ builder, item, busy, last }) {
  return [["up", ArrowUp, "Move up"], ["down", ArrowDown, "Move down"], ["remove", Trash2, "Delete"]].map(([action, Icon, label]) => (
    <IconButton key={action} size="sm" variant="ghost" aria-label={`${label}: ${item.name}`} title={label} disabled={busy || (last && action === "remove")} onClick={() => builder.act(item.id, action)} icon={<Icon size={14} aria-hidden="true" />} />
  ));
}

/** One selected part: its words, photos and links, plus an AI request about just this part. */
function Inspector({ builder, spec, library, busy, onAsk, canAsk }) {
  const { part, fields, words } = builder;
  const [ask, setAsk] = useState("");
  const [name, setName] = useState(part.name);
  const screen = spec.kind === "app" && !part.screen;
  const inner = innerOf(part);
  const web = studioOf(spec) === "web";
  const list = fields?.id === part.id ? fields.fields : null;
  const clicked = list && words ? list.findIndex((field) => field.value === words) : -1;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-1 border-b border-border p-2">
        <IconButton size="sm" variant="ghost" aria-label="Back to the library" title="Back" onClick={() => builder.select(null)} icon={<ArrowLeft size={16} aria-hidden="true" />} />
        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">{part.name}</h2>
        <Tools builder={builder} item={part} busy={busy} last={screen && builder.screens.length === 1} />
        {!inner && <IconButton size="sm" variant="ghost" aria-label={`Duplicate: ${part.name}`} title="Duplicate" disabled={busy || builder.full} onClick={() => builder.act(part.id, "duplicate")} icon={<Copy size={14} aria-hidden="true" />} />}
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3">
        {screen && (
          <section className="space-y-3" aria-label="Screen">
            <Input size="sm" label={web ? "Page name" : "Screen name"} value={name} maxLength={40} disabled={busy} onChange={(event) => { setName(event.target.value); if (event.target.value.trim()) builder.update(part.id, { name: event.target.value.trim() }); }} />
            <Switch label={web ? "Show in the side menu" : "Show in the tab bar"} checked={Boolean(part.inNav)} disabled={busy || (!part.inNav && !roomInMenu(spec))} onCheckedChange={() => builder.update(part.id, { inNav: !part.inNav })} />
            {part.inNav && (
              <div role="radiogroup" aria-label={web ? "Menu icon" : "Tab icon"} className="grid grid-cols-6 gap-1.5">
                {[...new Set([part.icon, ...TAB_ICONS, ...(web ? MENU_ICONS : [])])].map((icon) => {
                  const Icon = Icons[icon] ?? Icons.Circle;
                  return <button key={icon} type="button" role="radio" aria-checked={part.icon === icon} aria-label={icon} disabled={busy} onClick={() => builder.update(part.id, { icon })} className="grid h-8 place-items-center rounded-md border border-border text-secondary hover:text-foreground aria-checked:border-primary aria-checked:text-primary focus-visible:outline-2 focus-visible:outline-primary"><Icon size={15} aria-hidden="true" /></button>;
                })}
              </div>
            )}
          </section>
        )}

        <section className="space-y-3" aria-label="Content">
          {inner && list?.length > 0 && <p className="text-xs leading-5 text-secondary">Words and data that other screens show too change there as well.</p>}
          {part.code && !list && <Spinner label="Reading the words" size="sm" />}
          {list?.map((field, index) => (
            <Field key={index} field={field} focus={index === clicked} photos={library?.photos} disabled={busy} onChange={(value) => builder.editField(index, value)} onDone={() => builder.readFields(part)} />
          ))}
          {(list?.length === 0 || !part.code) && <p className="text-xs leading-5 text-secondary">{part.code ? "Nothing to type here." : "This section is planned but not written yet. Build it from the chat."}</p>}
        </section>
      </div>
      {AI_CHAT && <form
        className="shrink-0 space-y-2 border-t border-border p-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (ask.trim()) onAsk(`Change only "${part.name}" (id ${part.id}): ${ask.trim()}`);
        }}
      >
        <Textarea name="ask" label="Ask the AI to change this part" value={ask} onChange={(event) => setAsk(event.target.value)} placeholder="For example: add a fourth photo" minRows={1} maxRows={4} maxLength={480} className="px-3 pt-1.5 text-xs leading-5" disabled={busy || !canAsk} />
        <Button type="submit" size="sm" className="text-xs" variant="outline" fullWidth disabled={!ask.trim() || busy || !canAsk} iconBefore={<Wand2 size={15} aria-hidden="true" />}>{canAsk ? "Ask the AI · 1 credit" : "No credits left this month"}</Button>
      </form>}
    </div>
  );
}

function Field({ field, focus, photos, disabled, onChange, onDone }) {
  const [value, setValue] = useState(field.value);
  const [seen, setSeen] = useState(field.value);
  const [picking, setPicking] = useState(false); // the photo list is long, so it is drawn only when open
  const box = useRef(null);
  const id = useId();
  // An undo or an AI change replaces the text; typing does not, because fields refresh on blur.
  if (seen !== field.value) {
    setSeen(field.value);
    setValue(field.value);
  }
  useEffect(() => {
    if (!focus) return;
    box.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    box.current?.querySelector("input, textarea")?.focus({ preventScroll: true });
  }, [focus]);
  const change = (next) => {
    setValue(next);
    onChange(next);
  };
  // Neuctra Textarea links its label through `name`.
  const shared = { name: id, label: field.label, value, disabled, onChange: (event) => change(event.target.value), onBlur: () => value !== field.value && onDone() };

  if (field.kind === "photo") {
    return (
      <div ref={box} className="space-y-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value && <img src={value} alt="" className="h-24 w-full rounded-lg border border-border bg-muted object-cover" />}
        <Input size="sm" {...shared} label="Photo address" type="text" inputMode="url" placeholder="https://…" />
        {photos && (
          <details onToggle={(event) => setPicking(event.currentTarget.open)}>
            <summary className="cursor-pointer text-xs font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary">Choose a ready photo</summary>
            <ul className="mt-2 grid max-h-56 grid-cols-4 gap-1.5 overflow-y-auto">
              {picking && photos.map((src) => (
                <li key={src}>
                  <button type="button" disabled={disabled} aria-label={`Use photo: ${src.split("/").pop().replace(".webp", "")}`} aria-pressed={src === value} onClick={() => { change(src); setTimeout(onDone, 300); }} className="block w-full overflow-hidden rounded-md border-2 border-transparent hover:border-primary aria-pressed:border-primary focus-visible:outline-2 focus-visible:outline-primary">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" width={120} height={90} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    );
  }
  return (
    <div ref={box}>
      {field.kind === "text" && field.value.length > 45 ? <Textarea {...shared} minRows={2} maxRows={8} className={SMALL_TEXTAREA} /> : <Input size="sm" {...shared} type={field.kind === "number" ? "number" : "text"} />}
    </div>
  );
}
