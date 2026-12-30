"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as ops from "@/lib/studio/builder";

const MAX_CODE = 80_000; // the server keeps this much of one part
let library = null;
let asked = 0;
/** Blocks, pages, components and starters, fetched once. null while loading, "error" if it failed. */
export function useLibrary(enabled) {
  const [value, setValue] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let live = true;
    library ??= fetch("/studio-library.json").then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))));
    library.then(
      (data) => live && setValue(data),
      () => {
        library = null;
        if (live) setValue("error");
      },
    );
    return () => {
      live = false;
    };
  }, [enabled, attempt]);
  return [value, () => { setValue(null); setAttempt((n) => n + 1); }];
}

/**
 * Everything the panel and the preview share while someone builds by hand: what is
 * selected, what is being dragged, and the changes. The preview is a sandboxed frame,
 * so it reports clicks as messages and never touches the project itself.
 */
export function useBuilder({ spec, changeSpec, busy }) {
  const [selected, setSelected] = useState(null);
  const [screen, setScreen] = useState(null);
  const [mode, setMode] = useState("edit"); // edit | try
  const [dragging, setDragging] = useState(null); // the library item under the pointer
  const [insertAfter, setInsertAfter] = useState(undefined); // from a "+" in the preview; null = at the start
  const [fields, setFields] = useState(null); // { id, code, fields } for the selected part
  const [words, setWords] = useState(null); // what was clicked in the preview, to focus its field
  const frame = useRef(null);
  const specRef = useRef(spec);
  const code = useRef(""); // the selected part's code as the preview last read or wrote it
  const refreshing = useRef(false); // fields are being read again, so their positions are out of date
  const waiting = useRef(null); // an edit typed meanwhile
  const edited = useRef(null); // the field changed since the last reading
  useEffect(() => {
    specRef.current = spec;
  }, [spec]);

  const screens = spec ? ops.screensOf(spec) : [];
  // The preview starts on the first tab too.
  const currentScreen = spec?.kind === "app" ? (screens.find((item) => item.id === screen) ?? screens.find((item) => item.inNav) ?? screens[0])?.id : undefined;
  const parts = spec ? ops.partsOf(spec, currentScreen) : [];
  const part = spec?.sections?.find((item) => item.id === selected) ?? null;
  const source = part && ops.sourceOf(spec, part);
  const partCode = source?.code;
  const full = (spec?.sections?.length ?? 0) >= ops.MAX_PARTS;

  const send = useCallback((message) => frame.current?.contentWindow?.postMessage(message, "*"), []);
  /** Asks the preview (it has the code parser) and waits for its answer; null if it is not on screen or never loads. */
  const ask = useCallback((type, body) => new Promise((resolve) => {
    const token = `ask-${++asked}`;
    let missing = 0;
    const post = () => {
      // The Code view has no preview to ask.
      if (!frame.current && ++missing > 6) return finish(null);
      send({ type, token, ...body });
    };
    const finish = (answer) => {
      clearInterval(retry);
      clearTimeout(limit);
      window.removeEventListener("message", listen);
      resolve(answer);
    };
    const listen = (event) => {
      if (event.source === frame.current?.contentWindow && event.data?.type === type && event.data.token === token) finish(event.data);
    };
    // A frame that is still loading misses messages, so ask again until it answers.
    const retry = setInterval(post, 500);
    const limit = setTimeout(() => finish(null), 20_000);
    window.addEventListener("message", listen);
    post();
  }), [send]);
  const readFields = useCallback((item) => {
    if (!item?.code) return;
    const source = ops.sourceOf(specRef.current, item);
    refreshing.current = true;
    code.current = source.code;
    send({ type: "studio-fields", id: item.id, code: source.code, only: source.only });
  }, [send]);
  // Undo or the AI changed the selected part: read its words again.
  useEffect(() => {
    if (partCode && partCode !== code.current) readFields(part);
  }, [part, partCode, readFields]);

  const select = (id, clicked = null) => {
    setSelected(id);
    setWords(clicked);
    setInsertAfter(undefined);
    if (id !== selected) setFields(null);
    waiting.current = null;
    readFields(specRef.current.sections.find((item) => item.id === id));
  };
  const openScreen = (id) => {
    setScreen(id);
    send({ type: "studio-goto", id });
  };

  function add(item, index) {
    if (busy || full) return;
    const at = index ?? (insertAfter === undefined ? undefined : insertAfter === null ? 0 : parts.findIndex((entry) => entry.id === insertAfter) + 1);
    const { spec: next, id } = ops.addItem(specRef.current, item, { index: at, screen: currentScreen });
    changeSpec(next);
    const added = next.sections.find((entry) => entry.id === id);
    if (next.kind === "app" && !added.screen) setScreen(id); // the preview follows once it has the new screen
    // The next pick lands after this one, so sections can be added in a row.
    setInsertAfter(insertAfter === undefined ? undefined : id);
    setSelected(null);
  }

  function act(id, action) {
    if (busy) return;
    const current = specRef.current;
    const target = current.sections.find((item) => item.id === id);
    if (!target) return;
    const last = current.kind === "app" && !target.screen && ops.screensOf(current).length === 1; // an app keeps a screen
    if (action === "up" || action === "down") changeSpec(ops.move(current, id, action === "up" ? -1 : 1));
    if (action === "remove" && !last) {
      changeSpec(ops.remove(current, id));
      setSelected(null);
    }
    // A template's screen has one copy of its words, so a second one could not differ.
    if (action === "duplicate" && !full && !ops.innerOf(target)) {
      const { spec: next, id: copy } = ops.duplicate(current, id);
      if (next.sections.length > ops.MAX_PARTS) return;
      changeSpec(next);
      setSelected(copy);
      readFields(next.sections.find((item) => item.id === copy));
    }
  }

  /** The preview rewrites the code (it has the parser); its answer arrives as studio-code. */
  const editField = (index, value) => {
    if (!fields || busy) return;
    // `fields.code` lacks the other field's change, so read again before editing a second one.
    if (!refreshing.current && edited.current !== null && edited.current !== index) readFields(part);
    if (refreshing.current) {
      waiting.current = { index, value };
      return;
    }
    edited.current = index;
    send({ type: "studio-edit", id: fields.id, code: fields.code, only: source.only, index, value });
  };

  // Runs with the latest render's values; the frame component subscribes once.
  const onMessage = (data) => {
    const known = (id) => specRef.current.sections.some((item) => item.id === id);
    if (data.type === "studio-select") {
      if (data.id === null) setSelected(null);
      else if (known(data.id)) select(data.id, String(data.words || ""));
    } else if (data.type === "studio-action" && known(data.id)) act(data.id, data.action);
    else if (data.type === "studio-insert") {
      setInsertAfter(known(data.after) ? data.after : null);
      setSelected(null);
    } else if (data.type === "studio-screen" && known(data.id)) setScreen(data.id);
    else if (data.type === "studio-fields" && data.id === selected && Array.isArray(data.fields)) {
      if (data.code !== code.current) return; // an older answer
      refreshing.current = false;
      const typed = waiting.current;
      edited.current = typed ? typed.index : null;
      // What was typed during the reading stays in its box.
      setFields({ id: data.id, code: data.code, fields: typed ? data.fields.map((field, i) => (i === typed.index ? { ...field, value: typed.value } : field)) : data.fields });
      if (waiting.current) send({ type: "studio-edit", id: data.id, code: data.code, only: source.only, ...waiting.current });
      waiting.current = null;
    }
    else if (data.type === "studio-code" && data.id === selected && !busy && typeof data.code === "string" && data.code.length <= MAX_CODE) {
      code.current = data.code;
      changeSpec(ops.update(specRef.current, source.id, { code: data.code }), { merge: `words:${data.id}:${data.index}` });
    }
  };

  return {
    frame, send, ask, onMessage, mode, setMode, dragging, setDragging, insertAfter, setInsertAfter,
    selected: part?.id ?? null, part, select, screens, screen: currentScreen, openScreen, parts, full, fields, words, readFields, editField, add, act,
    addScreen: () => {
      const { spec: next, id } = ops.addScreen(specRef.current);
      changeSpec(next);
      setScreen(id);
    },
    reorder: (ids) => changeSpec(ops.reorder(specRef.current, ids), { merge: "order" }),
    update: (id, patch) => changeSpec(ops.update(specRef.current, id, patch), { merge: `part:${id}` }),
  };
}
