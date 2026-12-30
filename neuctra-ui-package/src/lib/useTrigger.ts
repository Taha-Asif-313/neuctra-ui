"use client";

import { useLayoutEffect, useState, type KeyboardEvent, type RefObject } from "react";

const CONTROL =
  'a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])';
const isDisabled = (el: Element | null) =>
  Boolean(el?.matches(':disabled,[aria-disabled="true"]'));

/** Sets attributes on an element React renders elsewhere, and puts the old values back later. */
const setAttributes = (el: Element, attributes: Record<string, string | undefined>) => {
  const before = Object.keys(attributes).map((name) => [name, el.getAttribute(name)] as const);
  Object.entries(attributes).forEach(
    ([name, value]) => value !== undefined && el.setAttribute(name, value),
  );
  return () =>
    before.forEach(([name, value]) =>
      value === null ? el.removeAttribute(name) : el.setAttribute(name, value),
    );
};

/** The first control inside a wrapper, or null for plain text and icons. */
export const useInnerControl = (wrapperRef: RefObject<HTMLElement | null>) => {
  const [control, setControl] = useState<HTMLElement | null>(null);
  // From the DOM, since a trigger passed by a Server Component can't be inspected
  // or cloned. After every render, because the trigger may change.
  useLayoutEffect(() => {
    setControl(wrapperRef.current?.querySelector<HTMLElement>(CONTROL) ?? null);
  });
  return control;
};

/** Adds the tooltip to what the control is already described by. */
export const useDescribedBy = (control: HTMLElement | null, id: string | undefined) => {
  useLayoutEffect(() => {
    if (!control || !id) return;
    const own = control.getAttribute("aria-describedby");
    return setAttributes(control, { "aria-describedby": own ? `${own} ${id}` : id });
  }, [control, id]);
};

/**
 * Props for the element wrapped around a popup's `trigger`. Plain content turns
 * the wrapper into a button. When the trigger already is a control, that one
 * gets the ARIA attributes instead: two nested buttons mean two tab stops.
 */
export const useTrigger = (
  wrapperRef: RefObject<HTMLElement | null>,
  {
    popup,
    open,
    panelId,
    disabled = false,
    onToggle,
  }: {
    popup: "menu" | "dialog";
    open: boolean;
    panelId: string;
    disabled?: boolean;
    /** Omit when a click doesn't open it. */
    onToggle?: () => void;
  },
) => {
  const control = useInnerControl(wrapperRef);

  useLayoutEffect(() => {
    if (!control) return;
    return setAttributes(control, {
      "aria-haspopup": popup,
      "aria-expanded": String(open),
      "aria-controls": open ? panelId : undefined,
      "aria-disabled": disabled ? "true" : undefined,
    });
  }, [control, popup, open, panelId, disabled]);

  const toggle = () => {
    if (!disabled && !isDisabled(control)) onToggle?.();
  };

  return {
    ...(control
      ? {}
      : ({
          role: "button",
          tabIndex: disabled ? -1 : 0,
          "aria-haspopup": popup,
          "aria-expanded": open,
          "aria-controls": open ? panelId : undefined,
          "aria-disabled": disabled || undefined,
        } as const)),
    ...(onToggle && {
      onClick: toggle,
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.stopPropagation();
        // These click by themselves, or need the key as text.
        if (control?.matches("a,button,input,select,textarea,summary")) return;
        if (event.target !== (control ?? event.currentTarget)) return;
        event.preventDefault();
        toggle();
      },
    }),
  };
};
