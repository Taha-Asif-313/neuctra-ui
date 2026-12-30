"use client";

import { useEffect } from "react";

/*
 * Reference-counted page scroll lock, shared by every overlay in the library.
 *
 * A naive per-component implementation ("save the current overflow, restore it
 * on unmount") corrupts itself as soon as two overlays are open at once: the
 * second one saves `overflow: hidden` as the value to restore, so closing both
 * leaves the page permanently unscrollable. Counting locks fixes that — the
 * original value is captured once, by the first locker, and restored once, by
 * the last.
 */
let lockCount = 0;
let restore = () => {};

const lock = () => {
  if (lockCount++ > 0) return;

  const { body, documentElement: html } = document;
  const htmlStyle = getComputedStyle(html);
  const bodyStyle = getComputedStyle(body);
  // The page scrolls with <html>'s overflow if that has one, else with <body>'s.
  // Hiding <body>'s in the first case would make it a scroller of its own, which
  // breaks sticky headers; it is needed only if it already is one.
  const targets =
    htmlStyle.overflowY === "visible"
      ? [body]
      : /auto|scroll/.test(bodyStyle.overflowY) && body.scrollHeight > body.clientHeight
        ? [html, body]
        : [html];
  const previous = targets.map((el) => el.style.overflow);
  const previousPaddingRight = body.style.paddingRight;

  // Removing the scrollbar reflows the page; pad by its width so the content
  // behind the overlay doesn't visibly jump. A stable gutter keeps its space.
  const scrollbarWidth = window.innerWidth - html.clientWidth;
  if (scrollbarWidth > 0 && !htmlStyle.scrollbarGutter?.includes("stable")) {
    const current = parseFloat(bodyStyle.paddingRight) || 0;
    body.style.paddingRight = `${current + scrollbarWidth}px`;
  }
  targets.forEach((el) => (el.style.overflow = "hidden"));

  restore = () => {
    targets.forEach((el, i) => (el.style.overflow = previous[i]));
    body.style.paddingRight = previousPaddingRight;
  };
};

const unlock = () => {
  if (--lockCount === 0) restore();
};

/** Locks page scroll while `active` is true. */
export const useScrollLock = (active: boolean) => {
  useEffect(() => {
    if (!active) return;
    lock();
    return unlock;
  }, [active]);
};
