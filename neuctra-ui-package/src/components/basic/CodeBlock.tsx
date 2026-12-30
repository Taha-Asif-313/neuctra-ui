"use client";

import React, { forwardRef, useId, useMemo, useRef } from "react";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/useControllableState";
import { CopyButton } from "./CopyButton";
import { toneText } from "../../lib/tone";

/** A labelled code sample shown as a tab in a {@link CodeBlock}. */
export interface CodeBlockTab {
  /** Tab label. */
  label: string;
  /** Source shown when the tab is active. */
  code: string;
  /** Language label for this tab. */
  language?: string;
}

export interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Source code displayed in the block (used when no `tabs` are given). */
  code: string;
  /** Language label shown in the header; it also picks the colouring. "text" and "markdown" stay plain. */
  language?: string;
  /** Filename shown in the header instead of the language, or before the tabs. */
  filename?: string;
  /** Shows a line number beside each line. */
  showLineNumbers?: boolean;
  /** 1-based line numbers to highlight. */
  highlightLines?: number[];
  /** Shows a copy button in the header. */
  copyable?: boolean;
  /** Wraps long lines instead of scrolling horizontally. */
  wrap?: boolean;
  /** Caps the code area height; longer code scrolls vertically. */
  maxHeight?: number | string;
  /** Text size preset for the code. */
  size?: "sm" | "md";
  /** Optional labelled source variants, shown as tabs in the header. */
  tabs?: CodeBlockTab[];
  /** Controlled index of the active tab. */
  activeTab?: number;
  /** Initial active tab in uncontrolled mode. */
  defaultTab?: number;
  /** Fired when the active tab changes. */
  onTabChange?: (index: number) => void;
  /** Styles the header bar. */
  headerClassName?: string;
  /** Styles the scrollable `<pre>` element. */
  preClassName?: string;
  /** Styles every code line. */
  lineClassName?: string;
  /** Styles the line number gutter cells. */
  lineNumberClassName?: string;
}

const sizeConfig = {
  sm: "text-xs leading-relaxed",
  md: "text-sm leading-relaxed",
} as const;

const PLAIN_LANGS = new Set(["", "text", "txt", "plaintext", "plain", "markdown", "md"]);
const MARKUP_LANGS = new Set(["html", "xml", "svg"]);

/*
 * Comments and strings per language, tried before keywords and numbers. The
 * first group is a comment. Quotes stop at the line end, so a stray one can't
 * colour the rest of the code.
 */
const BLOCK = String.raw`\/\*[\s\S]*?(?:\*\/|$)`;
const COMMENTS: Record<string, string> = {
  // A "#" inside a word, as in a URL, is not a comment.
  hash: String.raw`(#[^\n]*)|[^\s"'\x60#]#+|"""[\s\S]*?"""|'''[\s\S]*?'''`,
  css: `(${BLOCK})`,
  sql: String.raw`(--[^\n]*|${BLOCK})`,
  // "://" is a URL.
  slash: String.raw`(\/\/[^\n]*|${BLOCK})|:\/\/`,
};
const LANG_COMMENTS: Record<string, string> = {
  css: "css", sql: "sql",
  bash: "hash", sh: "hash", shell: "hash", zsh: "hash", python: "hash", py: "hash",
  yaml: "hash", yml: "hash", toml: "hash", ruby: "hash", rb: "hash", dockerfile: "hash",
};
const STRINGS = String.raw`"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\x60(?:\\[\s\S]|[^\x60\\])*\x60`;
const WORDS =
  "\\b(?:const|let|var|function|return|import|export|default|from|class|extends|new|if|else|for|while|switch|case|async|await|try|catch|throw|typeof|instanceof|interface|type|as|null|undefined|true|false)\\b";
const NUMBERS = String.raw`\b\d+(?:\.\d+)?\b`;

/** Lightweight, dependency-free token colouring using semantic theme tokens, one entry per line. */
function tokenize(code: string, language: string): React.ReactNode[][] {
  const lang = language.toLowerCase();
  const lines: React.ReactNode[][] = [[]];
  const push = (text: string, className?: string) =>
    text.split("\n").forEach((part, i) => {
      if (i) lines.push([]);
      const line = lines[lines.length - 1];
      if (part) line.push(className ? <span key={line.length} className={className}>{part}</span> : part);
    });
  if (PLAIN_LANGS.has(lang)) {
    push(code);
    return lines;
  }
  const pattern = new RegExp(
    MARKUP_LANGS.has(lang)
      ? String.raw`(<!--[\s\S]*?(?:-->|$))|"[^"\n]*"`
      : [COMMENTS[LANG_COMMENTS[lang] ?? "slash"], STRINGS, WORDS, NUMBERS].join("|"),
    "g",
  );
  let end = 0;
  for (const match of code.matchAll(pattern)) {
    const [text, comment] = match;
    push(code.slice(end, match.index));
    end = match.index + text.length;
    if (comment) push(text, "italic text-muted-foreground");
    else if (/^["'`]/.test(text)) push(text, toneText.success);
    else if (/^\d/.test(text)) push(text, toneText.info);
    else if (/^[a-z]+$/.test(text)) push(text, toneText.primary);
    else push(text);
  }
  push(code.slice(end));
  return lines;
}

export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(
  function CodeBlock(
    {
      code,
      language = "text",
      filename,
      showLineNumbers = false,
      highlightLines,
      copyable = true,
      wrap = false,
      maxHeight,
      size = "sm",
      tabs,
      activeTab: activeTabProp,
      defaultTab = 0,
      onTabChange,
      className,
      style,
      headerClassName,
      preClassName,
      lineClassName,
      lineNumberClassName,
      ...rest
    },
    ref,
  ) {
    const baseId = useId();
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const [activeTab, setActiveTab] = useControllableState<number>({
      value: activeTabProp,
      defaultValue: defaultTab,
      onChange: onTabChange,
    });

    const hasTabs = Boolean(tabs?.length);
    const tabIndex = hasTabs ? Math.min(Math.max(activeTab, 0), tabs!.length - 1) : 0;
    const active = tabs?.[tabIndex];
    const currentCode = active?.code ?? code ?? "";
    const currentLanguage = active?.language ?? language;
    const lines = useMemo(
      () => tokenize(currentCode.replace(/\n$/, ""), currentLanguage),
      [currentCode, currentLanguage],
    );
    const highlighted = new Set(highlightLines ?? []);
    const gutterWidth = `${String(lines.length).length + 1}ch`;
    const showHeader = Boolean(filename || currentLanguage || hasTabs || copyable);

    const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (!tabs?.length) return;
      let next: number | null = null;
      if (event.key === "ArrowRight") next = (tabIndex + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (tabIndex - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      setActiveTab(next);
      tabRefs.current[next]?.focus();
    };

    return (
      <div
        ref={ref}
        role="region"
        aria-label={filename ? `${filename} code` : "Code block"}
        className={cn(
          "min-w-0 overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
          className,
        )}
        style={style}
        {...rest}
      >
        {showHeader && (
          <div
            className={cn(
              "flex min-h-10 items-center justify-between gap-2 border-b border-border px-3 py-1.5",
              headerClassName,
            )}
          >
            {hasTabs && filename && (
              <span className="truncate text-xs font-medium text-muted-foreground">{filename}</span>
            )}
            <div
              role={hasTabs ? "tablist" : undefined}
              aria-label={hasTabs ? "Code variants" : undefined}
              className="mr-auto flex min-w-0 items-center gap-1 overflow-x-auto"
            >
              {hasTabs ? (
                tabs!.map((tab, index) => {
                  const selected = index === tabIndex;
                  return (
                    <button
                      key={`${tab.label}-${index}`}
                      ref={(el) => {
                        tabRefs.current[index] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`${baseId}-tab-${index}`}
                      aria-selected={selected}
                      aria-controls={`${baseId}-panel`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActiveTab(index)}
                      onKeyDown={onTabKeyDown}
                      className={cn(
                        "shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        selected
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })
              ) : (
                <span className="truncate text-xs font-medium text-muted-foreground">
                  {filename ?? currentLanguage.toUpperCase()}
                </span>
              )}
            </div>
            {copyable && (
              <CopyButton
                value={currentCode}
                size="sm"
                className="shrink-0"
              />
            )}
          </div>
        )}

        <pre
          id={`${baseId}-panel`}
          role={hasTabs ? "tabpanel" : undefined}
          aria-labelledby={hasTabs ? `${baseId}-tab-${tabIndex}` : undefined}
          // Scrollable regions must be keyboard reachable.
          tabIndex={0}
          className={cn(
            "overflow-auto py-4 font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            sizeConfig[size] ?? sizeConfig.sm,
            wrap ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "whitespace-pre",
            preClassName,
          )}
          style={maxHeight !== undefined ? { maxHeight } : undefined}
        >
          <code className={cn("block", !wrap && "min-w-fit")}>
            {lines.map((line, index) => (
              <span
                key={index}
                className={cn(
                  "flex min-h-5 px-4",
                  highlighted.has(index + 1) && "bg-primary/10",
                  lineClassName,
                )}
              >
                {showLineNumbers && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mr-4 shrink-0 select-none text-right tabular-nums text-muted-foreground",
                      lineNumberClassName,
                    )}
                    style={{ width: gutterWidth }}
                  >
                    {index + 1}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  {line}
                  {/* Keeps blank lines in a hand-made selection; it draws no extra line. */}
                  {"\n"}
                </span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    );
  },
);

CodeBlock.displayName = "CodeBlock";
