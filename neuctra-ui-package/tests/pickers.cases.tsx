/* Pages for pickers.test.mjs, opened as /#<id>. */
import React, { useEffect, useRef, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import * as UI from "@lib";
import { say } from "./say";

const june = (day: number, hours = 0, minutes = 0) => new Date(2026, 5, day, hours, minutes);
/** Local "2026-06-20 14:30", whatever the browser's locale. */
const show = (d?: Date | null) =>
  d ? `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${d.toTimeString().slice(0, 5)}` : "none";
const cities = [
  { label: "New York", value: "ny", description: "USA" },
  { label: "New Delhi", value: "nd", description: "India" },
  { label: "Paris", value: "par", description: "France" },
];
const many = Array.from({ length: 30 }, (_, i) => ({ label: `Item ${i}`, value: `${i}` }));
const weekend = (d: Date) => d.getDay() % 6 === 0;

const Modal = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = useState(true);
  return (
    <UI.Modal isOpen={open} onClose={() => { say("modal closed"); setOpen(false); }}>
      <UI.ModalContent><UI.ModalBody>{children}</UI.ModalBody></UI.ModalContent>
    </UI.Modal>
  );
};
const Low = ({ children }: { children: React.ReactNode }) => <div style={{ position: "fixed", left: 40, bottom: 60, width: 300 }}>{children}</div>;
const Palette = (props: Partial<UI.CommandPaletteProps>) => (
  <UI.CommandPalette
    hotkey="k"
    groups={[{ heading: "Quick actions", items: [
      { id: "off item", label: "Locked", disabled: true },
      { id: "new item", label: "New file", description: "Creates one", onSelect: () => say("new") },
      { id: "x", label: "Close file", onSelect: () => say("close") },
    ] }]}
    {...props}
  />
);

const ServerRendered = () => {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (box.current!.childNodes.length) return;
    const page = (
      <>
        <UI.DatePicker defaultValue={june(10, 14, 30)} name="date" />
        <UI.TimePicker defaultValue={june(10, 14, 30)} name="time" />
        <UI.DateTimePicker defaultValue={june(10, 14, 30)} name="both" />
        <UI.DateRangePicker defaultValue={{ from: june(10), to: june(12) }} startName="from" />
        <UI.Calendar />
        <UI.Select options={cities} defaultValue="par" name="city" />
      </>
    );
    // A server in another locale and time zone.
    const { toLocaleDateString, toLocaleTimeString, getDate, getHours } = Date.prototype;
    Date.prototype.toLocaleDateString = () => "server";
    Date.prototype.toLocaleTimeString = () => "server";
    Date.prototype.getDate = function () { return getDate.call(this) - 1; };
    Date.prototype.getHours = () => 5;
    const html = renderToString(page);
    Object.assign(Date.prototype, { toLocaleDateString, toLocaleTimeString, getDate, getHours });
    box.current!.innerHTML = html;
    say("height", box.current!.offsetHeight);
    const error = console.error;
    console.error = (...parts) => { say("console", String(parts[0]).slice(0, 80)); error(...parts); };
    hydrateRoot(box.current!, page, { onRecoverableError: (e) => say("hydration", String(e).slice(0, 80)) });
    setTimeout(() => say("height", box.current!.offsetHeight), 300);
  }, []);
  return <div ref={box} />;
};

export const cases: Record<string, () => React.ReactNode> = {
  P6: () => <Modal><UI.DateTimePicker defaultValue={june(10, 9)} label="When" /></Modal>,
  P6palette: () => <Modal><p>text</p><Palette /></Modal>,
  P7: () => <ServerRendered />,
  P8: () => <UI.DateRangePicker label="Stay" defaultValue={{ from: june(13), to: june(14) }} isDateDisabled={weekend} />,
  P9: () => (
    <>
      <UI.DateTimePicker aria-label="later" minDate={new Date(2999, 0, 1)} />
      <UI.DateTimePicker aria-label="limits" defaultValue={june(11, 9)} minDate={june(10, 15, 10)} maxDate={june(12)} onChange={(d) => say(show(d))} />
    </>
  ),
  P10: () => <><UI.DatePicker label="Due" defaultValue={june(10, 14, 30)} onChange={(d) => say(show(d))} /><UI.Calendar value={june(10, 14, 30)} onChange={(d) => say("calendar", show(d))} /></>,
  P11: () => (
    <>
      <UI.DatePicker label="Due" defaultValue={june(10)} formatDate={() => "10 June"} />
      <UI.TimePicker label="At" defaultValue={june(10, 9)} hour12={false} />
      <UI.TimePicker range value={{ start: "10:00" }} hour12={false} />
    </>
  ),
  P12: () => (
    <>
      <UI.DatePicker label="Due" clearable defaultValue={june(10)} />
      <UI.Select aria-label="city" searchable options={cities} />
      <button id="after">after</button>
    </>
  ),
  P12filters() {
    const [filters, setFilters] = useState<UI.ActiveFilter[]>([{ key: "a", value: "" }, { key: "b", value: "" }]);
    return <UI.FilterBar fields={[{ key: "a", label: "Alpha" }, { key: "b", label: "Beta" }]} filters={filters} onChange={setFilters} />;
  },
  P13: () => <><button id="behind">behind</button><Palette defaultOpen /></>,
  P14: () => (
    <div style={{ margin: 100, width: 300, overflow: "hidden", backdropFilter: "blur(4px)", transform: "translateX(1px)" }}>
      <UI.DatePicker aria-label="date" />
      <UI.TimePicker ariaLabel="time" />
      <UI.DateTimePicker aria-label="both" />
      <UI.DateRangePicker aria-label="range" />
      <UI.Select aria-label="select" options={cities} />
      <UI.Combobox aria-label="combo" options={cities} />
      <button id="after">after</button>
    </div>
  ),
  P14nested: () => (
    <UI.Popover trigger="open it">
      <UI.DateTimePicker label="When" defaultValue={june(10, 9)} onChange={(d) => say(show(d))} />
      <UI.Combobox aria-label="combo" options={cities} onChange={(v) => say(v)} />
    </UI.Popover>
  ),
  P15: () => (
    <form onSubmit={(e) => { e.preventDefault(); say([...new FormData(e.currentTarget)].map((pair) => pair.join("=")).join("&")); }}>
      <UI.Select name="city" aria-label="city" options={cities} defaultValue="par" />
      <UI.Select name="tags" multiple aria-label="tags" options={cities} defaultValue={["ny", "nd"]} />
      <UI.Combobox name="combo" aria-label="combo" options={cities} required />
      <UI.TimePicker name="time" ariaLabel="time" defaultValue={june(1, 9)} />
      <UI.TimePicker name="disabled" ariaLabel="disabled" defaultValue={june(1, 9)} disabled />
      <UI.Combobox name="off" aria-label="off" options={cities} defaultValue="ny" disabled required />
      <UI.DatePicker name="date" defaultValue={june(5)} />
      <UI.DateTimePicker name="at" defaultValue={june(5, 14, 30)} />
      <UI.DateRangePicker startName="from" endName="to" defaultValue={{ from: june(5), to: june(7) }} />
      <button id="send">send</button>
    </form>
  ),
  P15reset: () => (
    <form onSubmit={(e) => { e.preventDefault(); say([...new FormData(e.currentTarget)].map((pair) => pair.join("=")).join("&")); }}>
      <UI.Select name="city" aria-label="city" options={cities} defaultValue="par" />
      <UI.Combobox name="combo" aria-label="combo" options={cities} />
      <UI.TimePicker name="time" ariaLabel="time" defaultValue={june(1, 9)} />
      <UI.TimeRangePicker startName="start" endName="stop" defaultValue={{ start: "09:00", end: "10:00" }} />
      <UI.DatePicker name="date" label="date" defaultValue={june(5)} clearable />
      <button id="send">send</button>
      <button type="reset" id="reset">reset</button>
    </form>
  ),
  P15required: () => (
    <form onSubmit={(e) => { e.preventDefault(); say("sent"); }}>
      <UI.Select required aria-label="select" options={cities} />
      <UI.TimePicker required ariaLabel="time" />
      <UI.DatePicker required label="date" />
      <UI.DateTimePicker required aria-label="both" />
      <UI.DateRangePicker required aria-label="range" />
      <button id="send">send</button>
    </form>
  ),
  P16: () => <UI.Combobox aria-label="combo" loadOptions={() => new Promise((done) => setTimeout(() => done(cities), 600))} />,
  P17: () => (
    <>
      <UI.TimePicker ariaLabel="step45" step={45} minHour={9} maxHour={11} hour12={false} />
      <UI.TimePicker ariaLabel="step120" step={120} hour12={false} />
      <UI.TimePicker ariaLabel="from915" minTime="09:15" maxTime="10:45" hour12={false} />
    </>
  ),
  P18: () => <UI.Select searchable options={cities} />,
  P19: () => {
    const options = [{ value: "", label: "All statuses" }, { value: "on", label: "Active" }];
    return <><UI.Select aria-label="select" options={options} /><UI.Combobox aria-label="combo" options={options} clearable /></>;
  },
  P20() {
    const [city, setCity] = useState<string>();
    const [combo, setCombo] = useState<string>();
    const [range, setRange] = useState<UI.DateRange | undefined>({ from: june(1), to: june(2) });
    const [date, setDate] = useState<Date | null | undefined>(june(3));
    return (
      <>
        <UI.Select aria-label="select" options={cities} value={city} onValueChange={(v) => setCity(v as string)} />
        <UI.Combobox aria-label="combo" placeholder="empty" options={cities} value={combo} onChange={(v) => setCombo(v as string)} />
        <UI.DateRangePicker placeholder="no range" value={range} onChange={setRange} />
        <UI.DatePicker placeholder="no date" value={date} onChange={setDate} />
        <button id="reset" onClick={() => { setCity(undefined); setCombo(undefined); setRange(undefined); setDate(undefined); }}>reset</button>
      </>
    );
  },
  P21() {
    const [value, setValue] = useState(new Date(2026, 0, 5));
    return <><UI.Calendar value={value} /><button id="june" onClick={() => setValue(june(5))}>june</button></>;
  },
  P22: () => <Low><UI.Select searchable options={many} aria-label="select" /></Low>,
  P23: () => (
    <>
      <UI.Select aria-label="select" showDescription showCheckIcon defaultValue="ny" options={cities} error="Wrong" />
      <UI.Select aria-label="plain" options={cities} />
      <UI.Calendar value={june(10)} />
      <UI.TimePicker ariaLabel="time" defaultValue={june(1, 9)} />
    </>
  ),
  P24: () => (
    <>
      <UI.Select aria-label="select" searchable options={cities} onValueChange={(v) => say(v)} />
      <UI.Combobox aria-label="combo" options={cities} onChange={(v) => say(v)} />
      <Palette />
    </>
  ),
  P25: () => <Palette defaultOpen />,
  P26: () => <Palette />,
  P27: () => <UI.Combobox multiple creatable aria-label="combo" options={cities} onCreate={(v) => say("create", v)} onChange={(v) => say(v)} />,
  P28: () => <Low><UI.DatePicker aria-label="date" /></Low>,
  P29: () => <UI.DateTimePicker aria-label="both" />,
  P30: () => <UI.DateRangePicker aria-label="range" defaultValue={{ from: new Date(2026, 2, 31), to: new Date(2026, 3, 1) }} />,
  P31: () => <UI.DateRangePicker aria-label="range" defaultValue={{ from: june(10, 15) }} onChange={(r) => say(show(r.from), show(r.to))} />,
  P32: () => (
    <UI.DateRangePicker
      aria-label="range"
      minDate={june(10)}
      presets={[{ label: "Last week", value: { from: june(3), to: june(10) } }, { label: "Next week", value: { from: june(10), to: june(17) } }]}
      onChange={(r) => say(show(r.from), show(r.to))}
    />
  ),
  P33: () => {
    const booked = (d: Date) => d.getDate() === 12;
    return ["free", "strict"].map((name) => (
      <UI.DateRangePicker key={name} aria-label={name} excludeDisabled={name === "strict"} defaultValue={{ from: june(10) }} isDateDisabled={booked} onChange={(r) => say(name, show(r.from), show(r.to))} />
    ));
  },
  P34: () => <UI.TimePicker ariaLabel="time" hour12={false} onChange={(d) => say(d!.toTimeString().slice(0, 5))} />,
  P35: () => <UI.Select options={[{ label: "One", value: "1", onClick: (o, e) => { e.stopPropagation(); say(o.value, e.type); } }]} />,
  P36: () => <UI.Select label="Cities" searchable multiple options={cities} />,
  P37: () => <UI.Combobox aria-label="combo" defaultValue="usr_1" options={[{ value: "usr_1", label: "Ada" }]} loadOptions={async () => cities} />,
  P38: () => <UI.Calendar value={june(5)} defaultMonth={new Date(2026, 0, 1)} />,
  P39: () => <><UI.Calendar value={new Date("")} /><UI.DatePicker name="d" placeholder="no date" value={new Date("")} /></>,
  P40: () => <UI.DatePicker defaultValue={june(10)} calendarProps={{ locale: "de-DE" }} />,
  P41() {
    const [filters, setFilters] = useState<UI.ActiveFilter[]>([{ key: "a", value: "" }]);
    return <UI.FilterBar fields={[{ key: "a", label: "Alpha" }]} filters={filters} onChange={setFilters} />;
  },
};
