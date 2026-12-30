import type { SyntheticEvent } from "react";

const CONTROLS =
  'a[href],button,input,select,textarea,label,summary,audio,video,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="link"],[role="checkbox"],[role="switch"],[role="combobox"]';

/**
 * Whether an event started on a control nested in the element that handles it,
 * or in a portal opened from there, so a clickable row or card leaves it alone.
 */
export const fromControl = ({ target, currentTarget }: SyntheticEvent): boolean => {
  const root = currentTarget as Element;
  const hit = (target as Element).closest(CONTROLS);
  return !root.contains(target as Node) || (hit !== null && hit !== root && root.contains(hit));
};
