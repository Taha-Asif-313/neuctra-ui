const CANDIDATES =
  'a[href],area[href],button,input,select,textarea,summary,iframe,audio[controls],video[controls],[contenteditable]:not([contenteditable="false"]),[tabindex]';

/** The elements Tab stops at inside `root`, in order. A radio group counts once, as it does for the browser. */
export const getTabbable = (root: ParentNode): HTMLElement[] => {
  const all = Array.from(root.querySelectorAll<HTMLElement>(CANDIDATES)).filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.matches(":disabled") &&
      !el.closest("[inert]") &&
      el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility !== "hidden",
  );
  return all.filter((el) => {
    if (!(el instanceof HTMLInputElement) || el.type !== "radio" || !el.name) return true;
    const group = all.filter(
      (other): other is HTMLInputElement =>
        other instanceof HTMLInputElement &&
        other.type === "radio" &&
        other.name === el.name &&
        other.form === el.form,
    );
    const stop =
      group.find((radio) => radio === document.activeElement) ??
      group.find((radio) => radio.checked) ??
      group[0];
    return el === stop;
  });
};

/**
 * Where Tab lands inside `root` coming from `from`, or undefined when it would
 * leave. `from` itself does not have to be a tab stop.
 */
export const nextTabbable = (
  root: ParentNode,
  from: Element,
  backwards: boolean,
): HTMLElement | undefined => {
  const list = getTabbable(root).filter((el) => {
    const position = from.compareDocumentPosition(el);
    return backwards
      ? position & Node.DOCUMENT_POSITION_PRECEDING &&
          !(position & Node.DOCUMENT_POSITION_CONTAINS)
      : position & Node.DOCUMENT_POSITION_FOLLOWING;
  });
  return backwards ? list[list.length - 1] : list[0];
};
