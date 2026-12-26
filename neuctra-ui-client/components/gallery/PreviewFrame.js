"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Callout, CodeBlock, Spinner, ToggleGroup } from "@neuctra/ui";
import { Code2, ExternalLink, Eye, GripVertical, Monitor, Moon, Smartphone, Sun, Tablet } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useEngaged } from "@/lib/use-lite-effects";

const DESKTOP = 1280;
const MIN = 320;
const DEVICES = [
  { value: String(DESKTOP), icon: <Monitor size={16} />, ariaLabel: "Desktop" },
  { value: "820", icon: <Tablet size={16} />, ariaLabel: "Tablet" },
  { value: "390", icon: <Smartphone size={16} />, ariaLabel: "Phone" },
];
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Live preview of one gallery item: device sizes, drag to resize, theme, and its code. */
export default function PreviewFrame({ id, title, fitContent }) {
  const { isDark } = useTheme();
  const [view, setView] = useState("preview");
  const [width, setWidth] = useState(DESKTOP);
  const [dark, setDark] = useState(null); // null follows the site theme
  const [stage, setStage] = useState(0);
  // The picture is up already; the live page waits for the first move, touch, scroll or key.
  const engaged = useEngaged();
  const [loaded, setLoaded] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [source, setSource] = useState(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const drag = useRef(null);
  const previewDark = dark ?? isDark;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setStage(entry.contentRect.width));
    observer.observe(stageRef.current);
    // On a phone, a scaled-down desktop page is unreadable: open at phone size.
    if (stageRef.current.clientWidth < 640) setWidth(390);
    return () => observer.disconnect();
  }, []);

  // Same origin, so the theme and the content height are read and set directly.
  useEffect(() => {
    if (!loaded) return undefined;
    const doc = frameRef.current.contentDocument;
    doc.documentElement.classList.toggle("dark", previewDark);
    const content = doc.querySelector("[data-preview]");
    if (!fitContent || !content) return undefined;
    const observer = new ResizeObserver(() => setContentHeight(content.offsetHeight));
    observer.observe(content);
    return () => observer.disconnect();
  }, [loaded, previewDark, fitContent]);

  useEffect(() => {
    if (view !== "code" || source) return;
    fetch(`/gallery-code/${id}.json`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then(setSource)
      .catch(() => setSource("error"));
  }, [view, source, id]);

  // Wider than the page: render at full width and scale down, so desktop is really desktop.
  const scale = stage ? Math.min(1, stage / width) : 1;
  const visible = fitContent && contentHeight ? clamp(contentHeight * scale, 320, 860) : 720;
  const resize = (next) => setWidth(Math.round(clamp(next, MIN, DESKTOP)));

  const onKeyDown = (event) => {
    const step = { ArrowLeft: -20, ArrowRight: 20 }[event.key];
    if (step) resize(width + step);
    else if (event.key === "Home") resize(MIN);
    else if (event.key === "End") resize(DESKTOP);
    else return;
    event.preventDefault();
  };

  return (
    <section aria-label={`${title}, live preview`} className="overflow-hidden rounded-2xl border border-border">
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card p-2">
        <ToggleGroup size="sm" value={view} onChange={(value) => value && setView(value)} options={[{ value: "preview", label: <span className="max-sm:sr-only">Preview</span>, icon: <Eye size={15} /> }, { value: "code", label: <span className="max-sm:sr-only">Code</span>, icon: <Code2 size={15} /> }]} />
        {view === "preview" && (
          <>
            <ToggleGroup size="sm" value={String(width)} onChange={(value) => value && resize(Number(value))} options={DEVICES} className="mx-auto" />
            <span className="hidden w-16 text-right text-xs tabular-nums text-secondary sm:block">{width} px</span>
            <Button size="sm" variant="ghost" icon={previewDark ? <Sun size={16} /> : <Moon size={16} />} aria-label={previewDark ? "Preview in light theme" : "Preview in dark theme"} onClick={() => setDark(!previewDark)} />
            <a href={`/preview/${id}`} target="_blank" rel="noreferrer" aria-label="Open preview in a new tab" title="Open in a new tab" className="grid size-9 place-items-center rounded-md text-secondary hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </>
        )}
      </div>

      <div hidden={view !== "preview"} className="bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px]">
        <div ref={stageRef} style={{ height: visible }} className="relative overflow-hidden">
          <div style={{ width: width * scale || "100%", height: visible }} className={`relative mx-auto overflow-hidden bg-background ${dragging ? "" : "transition-[width] duration-300 motion-reduce:transition-none"}`}>
            {!loaded && [false, true].map((forDark) => (
              // The card image stands in until the live page is up.
              // eslint-disable-next-line @next/next/no-img-element
              <img key={String(forDark)} src={`/gallery/${id}-${forDark ? "dark" : "light"}.webp`} alt="" width={720} height={450} loading="lazy" className={`w-full ${forDark ? "hidden dark:block" : "dark:hidden"}`} />
            ))}
            {engaged && stage > 0 && (
              <iframe
                ref={frameRef}
                src={`/preview/${id}`}
                title={`${title} preview`}
                onLoad={() => setLoaded(true)}
                style={{ width, height: visible / scale, transform: `scale(${scale})` }}
                className={`absolute left-0 top-0 origin-top-left border-0 ${loaded ? "" : "opacity-0"} ${dragging ? "pointer-events-none" : ""}`}
              />
            )}
          </div>
          {width * scale < stage - 24 && (
            <div
              role="slider"
              tabIndex={0}
              aria-label="Preview width"
              aria-valuemin={MIN}
              aria-valuemax={DESKTOP}
              aria-valuenow={width}
              aria-valuetext={`${width} pixels`}
              onKeyDown={onKeyDown}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { x: event.clientX, width };
                setDragging(true);
              }}
              // The frame is centred, so each edge moves by half of the change.
              onPointerMove={(event) => drag.current && resize(Math.min(stage, drag.current.width + (event.clientX - drag.current.x) * 2))}
              onLostPointerCapture={() => {
                drag.current = null;
                setDragging(false);
              }}
              style={{ left: `calc(50% + ${(width * scale) / 2}px)` }}
              className="absolute inset-y-0 flex w-6 cursor-ew-resize touch-none items-center justify-center border-l border-border bg-card text-secondary hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            >
              <GripVertical size={16} aria-hidden="true" />
            </div>
          )}
        </div>
      </div>

      {view === "code" && (
        <div className="min-h-80 bg-card p-3">
          {!source && <div className="grid min-h-72 place-items-center"><Spinner label="Loading code" /></div>}
          {source === "error" && <Callout type="error" title="The code did not load" action={{ label: "Try again", onClick: () => setSource(null) }}>Check your connection, then try again.</Callout>}
          {Array.isArray(source) && (
            <CodeBlock
              code={source[0].code}
              language="jsx"
              maxHeight={640}
              showLineNumbers
              {...(source.length > 1 ? { tabs: source.map(({ name, code }) => ({ label: name, code, language: "jsx" })) } : { filename: source[0].name })}
            />
          )}
        </div>
      )}
    </section>
  );
}
