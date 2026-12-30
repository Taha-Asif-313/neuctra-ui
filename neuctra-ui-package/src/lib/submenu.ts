const GAP = 8;
const MARGIN = 8;

/**
 * Where a submenu goes, relative to its row: beside it, or under it on a phone,
 * where neither side has room.
 */
export const placeSubmenu = (row: HTMLElement, submenu: HTMLElement) => {
  const rect = row.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = submenu;
  const { clientWidth: vw } = document.documentElement;
  const vh = window.innerHeight;

  const right = rect.right + GAP + width + MARGIN <= vw;
  const left = rect.left - GAP - width >= MARGIN;
  const x = right
    ? rect.right + GAP
    : left
      ? rect.left - GAP - width
      : Math.max(MARGIN, Math.min(rect.left, vw - MARGIN - width));
  const y = right || left ? rect.top - 4 : rect.bottom;
  return {
    left: x - rect.left,
    top: Math.max(MARGIN, Math.min(y, vh - MARGIN - height)) - rect.top,
  };
};
