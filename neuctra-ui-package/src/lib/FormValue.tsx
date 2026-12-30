"use client";

import React from "react";

/**
 * Puts the value of a custom control into the form around it, and blocks
 * submitting while a `required` one is empty. Render it inside a `relative`
 * element: the browser's "fill in this field" bubble points at it.
 */
export function FormValue({
  name,
  value,
  required,
  disabled,
  onFocus,
}: {
  name?: string;
  /** An array submits one entry per item, like `<select multiple>`. */
  value: string | string[];
  required?: boolean;
  disabled?: boolean;
  /** Called when the browser jumps to the empty field: focus the real control. */
  onFocus?: () => void;
}) {
  const values = Array.isArray(value) ? value : value === "" ? [] : [value];
  return (
    <>
      {name &&
        (values.length ? values : Array.isArray(value) ? [] : [""]).map((entry, i) => (
          <input key={i} type="hidden" name={name} value={entry} disabled={disabled} />
        ))}
      {required && (
        <input
          aria-hidden="true"
          tabIndex={-1}
          required
          disabled={disabled}
          value={values.length ? "filled" : ""}
          onChange={() => {}}
          onFocus={onFocus}
          className="pointer-events-none absolute bottom-0 left-1/2 h-px w-px opacity-0"
        />
      )}
    </>
  );
}
