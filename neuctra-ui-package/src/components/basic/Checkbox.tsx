"use client";

import React, { useState, useId, useReducer, useRef, useEffect } from "react";
import { cn } from "../../lib/cn";
import { controlBorder } from "../../lib/tone";
import { useControllableState } from "../../lib/useControllableState";
import { useFormReset } from "../../lib/useFormReset";
import { Switch, type SwitchGroupProps } from "./Switch";
import { Toggle, type ToggleProps } from "./Toggle";

/* =========================
   Types
========================= */
export interface Option {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  /** `"single"` renders one standalone checkbox; `"group"` renders an independent multi-select list from `options`. */
  mode?: "single" | "group";

  /** Name attribute applied to the underlying checkbox input(s). */
  name?: string;

  /* ---------- GROUP MODE ---------- */
  /** Options rendered in `mode="group"`. Each is toggled independently (not mutually exclusive). */
  options?: Option[];
  /** Currently checked values in `mode="group"`. */
  selectedValues?: string[];
  /** Initially checked values in `mode="group"` when `selectedValues` is not passed. */
  defaultValue?: string[];
  /** Called with the full updated array of checked values in `mode="group"`. */
  onChange?: (values: string[]) => void;

  /* ---------- SINGLE MODE ---------- */
  /** Label text shown next to the checkbox in `mode="single"`. */
  label?: string;
  /** Checked state in `mode="single"`. */
  checked?: boolean;
  /** Initial state in `mode="single"` when `checked` is not passed. */
  defaultChecked?: boolean;
  /** Called with the next checked state in `mode="single"`. */
  onCheckedChange?: (checked: boolean) => void;
  /** Renders the mixed (partially checked) state in `mode="single"`, e.g. a "select all" box when only some rows are selected. Shows a dash and sets `aria-checked="mixed"`. Toggling still calls `onCheckedChange(!checked)`. */
  indeterminate?: boolean;
  /** Accessible name. In `mode="single"` it labels the input (use it when there is no visible `label`); in `mode="group"` it labels the group. */
  "aria-label"?: string;
  /** Id applied to the input in `mode="single"`. */
  id?: string;

  /** Disables the checkbox(es) and prevents toggling. */
  disabled?: boolean;
  /** Prevents toggling while keeping the checkbox(es) focusable and in the form's data. */
  readOnly?: boolean;
  /** Native form validation: the checkbox, or at least one of the group, has to be checked. */
  required?: boolean;
  /** Error message rendered below the component. */
  error?: string;

  /* ---------- Styling ---------- */
  /** Additional classes for the outer wrapper. */
  className?: string;
  /** Additional classes for the group container (falls back to `className`). */
  containerClassName?: string;
  /** Additional classes for each checkbox's `<label>` row. */
  itemClassName?: string;
  /** Additional classes for each checkbox's `<label>` row (merged with `itemClassName`). */
  labelClassName?: string;
  /** Additional classes for the label text. */
  textClassName?: string;
  /** Additional classes for the checkbox box/icon. */
  iconClassName?: string;
  /** Additional classes for the checkmark SVG inside the checkbox. */
  checkClassName?: string;
  /** Additional classes for the error message. */
  errorClassName?: string;

  /** Inline styles for the outer wrapper. */
  style?: React.CSSProperties;
  /** Inline styles for the group container. */
  containerStyle?: React.CSSProperties;
  /** Inline styles for each checkbox's row. */
  itemStyle?: React.CSSProperties;
  /** Inline styles for each checkbox's row. */
  labelStyle?: React.CSSProperties;
  /** Inline styles for the label text. */
  textStyle?: React.CSSProperties;
  /** Inline styles for the checkbox box/icon. */
  iconStyle?: React.CSSProperties;
  /** Inline styles for the error message. */
  errorStyle?: React.CSSProperties;

  /* ---------- Icon ---------- */
  /** Renders a custom checkbox indicator in place of the default box/checkmark. */
  customIcon?: (checked: boolean, option?: Option) => React.ReactNode;
  /** Size (in pixels) of the default checkbox icon. */
  iconSize?: number;

  /* ---------- Advanced ---------- */
  /** Fully replaces the rendering of each checkbox (or the single checkbox) with custom markup. */
  renderItem?: (params: {
    option?: Option;
    checked: boolean;
    focused: boolean;
    toggle: () => void;
  }) => React.ReactNode;
}

/* =========================
   Component
========================= */
const CheckboxBase: React.FC<CheckboxGroupProps> = ({
  mode = "single",

  name,

  options = [],
  selectedValues,
  defaultValue = [],
  onChange,

  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  indeterminate = false,
  "aria-label": ariaLabel,
  id,

  disabled = false,
  readOnly = false,
  required = false,
  error,

  className,
  containerClassName,
  itemClassName,
  labelClassName,
  textClassName,
  iconClassName,
  checkClassName,
  errorClassName,

  style,
  containerStyle,
  itemStyle,
  labelStyle,
  textStyle,
  iconStyle,
  errorStyle,

  customIcon,
  iconSize = 20,

  renderItem,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const singleInputRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useControllableState<string[]>({
    value: selectedValues,
    defaultValue,
    onChange,
  });
  const [isOn, setIsOn] = useControllableState<boolean>({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  useFormReset(containerRef, () => {
    if (mode === "single" && checked === undefined) setIsOn(defaultChecked);
    if (mode === "group" && selectedValues === undefined) setSelected(defaultValue);
    // The browser reset the native checkboxes, also when the state stays the same.
    redraw();
  });
  const mixed = mode === "single" && indeterminate && !isOn;

  // `indeterminate` is a DOM property only (no HTML attribute), so it has to
  // be synced imperatively for the native input to expose the mixed state.
  useEffect(() => {
    if (singleInputRef.current) singleInputRef.current.indeterminate = mixed;
  }, [mixed]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const generatedId = useId();
  const errorId = error ? `${generatedId}-error` : undefined;

  /* =========================
     Handlers
  ========================= */
  const handleGroupChange = (value: string) => {
    if (disabled || readOnly) return;
    // The click path runs through the <label>, so a per-option `disabled` has
    // to be re-checked here — the input's own `disabled` attribute alone let
    // disabled options stay toggleable.
    if (options.find((o) => o.value === value)?.disabled) return;

    setSelected((current) =>
      current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value],
    );
  };

  const handleSingleChange = () => {
    if (disabled || readOnly) return;
    setIsOn(!isOn);
  };

  // `disabled` would take a read-only checkbox out of the form and the tab order.
  const keepState = readOnly
    ? (event: React.MouseEvent) => event.preventDefault()
    : undefined;

  /*
   * The old group keyboard handler lived here. It was unreachable: it bailed on
   * `focusedIndex === null`, and the only thing that set focusedIndex was
   * onFocus on a <label> whose input was display:none — so nothing was ever
   * focusable. Now that each input is `sr-only` rather than `hidden`, Tab and
   * Space work natively, which is the expected behavior for a checkbox group
   * (unlike radios, checkboxes are not arrow-navigable by spec).
   */

  /* =========================
     Default Icon
  ========================= */
  const DefaultIcon = (isChecked: boolean, isMixed = false) => (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center rounded border transition-colors shrink-0",
        isChecked || isMixed
          ? "border-primary bg-primary"
          : `${controlBorder} bg-transparent`,
        // The real input is sr-only, so the focus ring has to be rendered here.
        "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
        iconClassName,
      )}
      style={{
        width: iconSize,
        height: iconSize,
        ...iconStyle,
      }}
    >
      {isChecked && (
        <svg
          viewBox="0 0 24 24"
          // Pairs with bg-primary, so a light --primary keeps a readable tick.
          className={cn("text-primary-foreground", checkClassName)}
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          style={{ width: iconSize * 0.6, height: iconSize * 0.6 }}
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
      {!isChecked && isMixed && (
        <svg
          viewBox="0 0 24 24"
          className={cn("text-primary-foreground", checkClassName)}
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          style={{ width: iconSize * 0.6, height: iconSize * 0.6 }}
        >
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      )}
    </span>
  );

  /* =========================
     Render Single
  ========================= */
  if (mode === "single") {
    const toggle = handleSingleChange;
    const hasLabel = label !== undefined && label !== null && label !== "";

    if (renderItem) {
      return (
        <div
          ref={containerRef}
          className={className}
          style={style}
          onFocus={() => setFocusedIndex(0)}
          onBlur={() => setFocusedIndex(null)}
        >
          {renderItem({
            checked: isOn,
            focused: focusedIndex === 0,
            toggle,
          })}
        </div>
      );
    }

    return (
      <div ref={containerRef} className={className} style={style}>
        <label
          className={cn(
            // Without visible text the row collapses to just the box, so it
            // can sit in a table cell without stretching or adding a gap.
            hasLabel
              ? "relative flex items-center justify-between gap-3"
              : "relative inline-flex items-center align-middle",
            disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
            itemClassName,
            labelClassName,
          )}
          style={{ ...itemStyle, ...labelStyle }}
        >
          {hasLabel && (
            <span
              className={cn("text-sm text-foreground", textClassName)}
              style={textStyle}
            >
              {label}
            </span>
          )}

          <input
            ref={singleInputRef}
            id={id}
            type="checkbox"
            // `hidden` (display:none) took this out of the tab order and the
            // a11y tree, and made `required` block form submission. `sr-only`
            // + `peer` keeps it invisible but focusable and announced.
            className="sr-only peer"
            name={name}
            checked={isOn}
            disabled={disabled}
            aria-readonly={readOnly || undefined}
            onClick={keepState}
            required={required && !readOnly}
            aria-label={ariaLabel}
            aria-checked={mixed ? "mixed" : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={errorId}
            onChange={toggle}
          />

          {customIcon ? customIcon(isOn) : DefaultIcon(isOn, mixed)}
        </label>

        {error && (
          <p
            id={errorId}
            role="alert"
            className={cn("text-sm text-destructive mt-1", errorClassName)}
            style={errorStyle}
          >
            {error}
          </p>
        )}
      </div>
    );
  }

  /* =========================
     Render Group
  ========================= */
  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={ariaLabel}
      aria-describedby={errorId}
      className={cn("flex flex-col gap-2", containerClassName || className)}
      style={containerStyle || style}
    >
      {options.map((option, index) => {
        const isChecked = selected.includes(option.value);
        const toggle = () => handleGroupChange(option.value);

        if (renderItem) {
          return (
            <div
              key={option.value}
              className="contents"
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(null)}
            >
              {renderItem({
                option,
                checked: isChecked,
                focused: focusedIndex === index,
                toggle,
              })}
            </div>
          );
        }

        const itemDisabled = disabled || option.disabled;

        return (
          <label
            key={option.value}
            className={cn(
              "relative flex items-center justify-between gap-3",
              itemDisabled
                ? "opacity-50 cursor-not-allowed"
                : "cursor-pointer",
              itemClassName,
              labelClassName,
            )}
            style={{ ...itemStyle, ...labelStyle }}
          >
            <span
              className={cn("text-sm text-foreground", textClassName)}
              style={textStyle}
            >
              {option.label}
            </span>

            <input
              type="checkbox"
              className="sr-only peer"
              name={name}
              value={option.value}
              checked={isChecked}
              disabled={itemDisabled}
              aria-readonly={readOnly || undefined}
              onClick={keepState}
              required={required && !readOnly && selected.length === 0}
              aria-invalid={error ? true : undefined}
              onChange={toggle}
            />

            {customIcon
              ? customIcon(isChecked, option)
              : DefaultIcon(isChecked)}
          </label>
        );
      })}

      {error && (
        <p
          id={errorId}
          role="alert"
          className={cn("text-sm text-destructive mt-1", errorClassName)}
          style={errorStyle}
        >
          {error}
        </p>
      )}
    </div>
  );
};

/**
 * Props for `<Checkbox>`. `appearance` picks the control:
 * - omitted / `"checkbox"`: the classic checkbox (`CheckboxGroupProps`).
 * - `"switch"`: an on/off switch; same `mode`/`options`/`checked` API (`SwitchGroupProps`).
 * - `"button"`: a pressable two-state button (`ToggleProps`: `pressed`, `onPressedChange`, `children`).
 */
export type CheckboxProps =
  | (CheckboxGroupProps & {
      /** Visual form of the control: `"checkbox"` (default), `"switch"` or `"button"` (pressable toggle; takes `ToggleProps`). */
      appearance?: "checkbox";
    })
  | (SwitchGroupProps & { appearance: "switch" })
  | (ToggleProps & { appearance: "button" });

export const Checkbox: React.FC<CheckboxProps> = (props) => {
  if (props.appearance === "switch") {
    const { appearance: _appearance, ...switchProps } = props;
    return <Switch {...switchProps} />;
  }
  if (props.appearance === "button") {
    const { appearance: _appearance, ...toggleProps } = props;
    return <Toggle {...toggleProps} />;
  }
  const { appearance: _appearance, ...checkboxProps } = props;
  return <CheckboxBase {...checkboxProps} />;
};
