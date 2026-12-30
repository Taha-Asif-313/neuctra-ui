"use client";
import React, { useId, useReducer, useRef } from "react";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/useControllableState";
import { useFormReset } from "../../lib/useFormReset";

export interface Option {
  /** Text shown next to the switch. */
  label: string;
  /** Value reported in `selectedValues`/`onChange` for this switch. */
  value: string;
}

/** @deprecated Use <Checkbox appearance="switch"> instead. Kept for 1.x, removed in 2.0. */
export interface SwitchGroupProps {
  /** `"single"` renders one on/off switch; `"group"` renders an independently-toggleable list of switches from `options` (not mutually exclusive, unlike RadioGroup). */
  mode?: "single" | "group";
  /** `name` attribute shared by the underlying checkbox input(s). */
  name?: string;
  // For group mode
  /** Switches to render in `"group"` mode. */
  options?: Option[];
  /** Values of the currently-checked switches in `"group"` mode. */
  selectedValues?: string[];
  /** Values that start checked in `"group"` mode when `selectedValues` is not passed. */
  defaultValue?: string[];
  /** Called with the full updated array of checked values in `"group"` mode. */
  onChange?: (values: string[]) => void;
  // For single mode
  /** Text shown next to the switch in `"single"` mode. */
  label?: string;
  /** Accessible name. In `"single"` mode it names the switch when there is no visible `label`; in `"group"` mode it names the group. */
  "aria-label"?: string;
  /** Id of the element that names the switch in `"single"` mode, when that is not its own `label`. */
  "aria-labelledby"?: string;
  /** Id applied to the input in `"single"` mode. */
  id?: string;
  /** Checked state of the switch in `"single"` mode. */
  checked?: boolean;
  /** Initial state in `"single"` mode when `checked` is not passed. */
  defaultChecked?: boolean;
  /** Called with the new checked state in `"single"` mode. */
  onCheckedChange?: (checked: boolean) => void;

  /** Disables all switches and dims them. */
  disabled?: boolean;
  /** Prevents toggling while still allowing focus (no visual dimming). */
  readOnly?: boolean;
  /** Marks the (single-mode) input as required for form submission. */
  required?: boolean;
  /** Error message shown below the switch(es); also sets `aria-invalid` on the input(s). */
  error?: string;

  // 🎨 Customization
  /** Additional classes for the root wrapper. */
  className?: string;
  /** Additional classes for each switch's row (label + control). */
  itemClassName?: string;
  /** Additional classes for each switch's `<label>` element. */
  labelClassName?: string;
  /** Additional classes for the label text. */
  textClassName?: string;
  /** Additional classes for the track (the pill-shaped switch body). */
  switchClassName?: string;
  /** Additional classes for the sliding thumb/knob. */
  thumbClassName?: string;
  /** Additional classes for the error message. */
  errorClassName?: string;

  /** Inline styles for the root wrapper. */
  style?: React.CSSProperties;
  /** Inline styles for each switch's row. */
  itemStyle?: React.CSSProperties;
  /** Inline styles for each switch's `<label>` element. */
  labelStyle?: React.CSSProperties;
  /** Inline styles for the label text. */
  textStyle?: React.CSSProperties;
  /** Inline styles for the track. */
  switchStyle?: React.CSSProperties;
  /** Inline styles for the sliding thumb/knob. */
  thumbStyle?: React.CSSProperties;
  /** Inline styles for the error message. */
  errorStyle?: React.CSSProperties;

  // ⚙️ Config
  /** Icon-scale size in px; track/thumb dimensions are derived from it (default 20). */
  iconSize?: number;
}

/** @deprecated Use <Checkbox appearance="switch"> instead. Kept for 1.x, removed in 2.0. */
export const Switch: React.FC<SwitchGroupProps> = ({
  mode = "single",
  name,
  options,
  selectedValues,
  defaultValue = [],
  onChange,
  label,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  id,
  checked,
  defaultChecked = false,
  onCheckedChange,

  disabled = false,
  readOnly = false,
  required = false,
  error,

  className,
  itemClassName,
  labelClassName,
  textClassName,
  switchClassName,
  thumbClassName,
  errorClassName,

  style,
  itemStyle,
  labelStyle,
  textStyle,
  switchStyle,
  thumbStyle,
  errorStyle,

  iconSize = 20,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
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

  const generatedId = useId();
  const errorId = error ? `${generatedId}-error` : undefined;

  // Track/thumb geometry, derived once so the thumb stays centered and its
  // travel always matches the track width.
  const trackWidth = iconSize * 2;
  const trackHeight = Math.round(iconSize * 1.1);
  const thumbInset = 2;
  const thumbSize = trackHeight - thumbInset * 2;

  const handleGroupChange = (value: string) => {
    if (disabled || readOnly) return;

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

  /*
   * The group keyboard handler that lived here was unreachable — it bailed on
   * `focusedIndex === null`, and focusedIndex was only ever set by onFocus on a
   * <label> whose input was display:none, so nothing could focus. With the
   * inputs now `sr-only`, Tab + Space work natively, which is the correct
   * interaction model for a list of switches.
   */

  const renderSwitch = (
    isChecked: boolean,
    onToggle: () => void,
    inputValue?: string,
    isRequired = false,
  ) => (
    <>
      <input
        id={mode === "single" ? id : undefined}
        type="checkbox"
        // `hidden` removed this from the tab order and the a11y tree, so the
        // switch was unreachable by keyboard and `required` blocked submits.
        className="sr-only peer"
        role="switch"
        aria-checked={isChecked}
        name={name}
        value={inputValue}
        checked={isChecked}
        disabled={disabled}
        // `disabled` would take a read-only switch out of the form and the tab order.
        aria-readonly={readOnly || undefined}
        onClick={readOnly ? (event) => event.preventDefault() : undefined}
        required={isRequired && !readOnly}
        aria-label={mode === "single" && !label ? ariaLabel : undefined}
        aria-labelledby={mode === "single" ? ariaLabelledBy : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        onChange={onToggle}
      />

      {/* SWITCH */}
      <span
        className={cn(
          "relative inline-flex shrink-0 rounded-full transition-colors",
          // The off track is 3:1 against the page, like `controlBorder`.
          isChecked
            ? "bg-primary"
            : "bg-[color:color-mix(in_oklab,var(--foreground)_45%,var(--background))]",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
          switchClassName,
        )}
        style={{
          width: trackWidth,
          height: trackHeight,
          ...switchStyle,
        }}
      >
        {/* THUMB */}
        <span
          className={cn(
            "absolute top-1/2 rounded-full shadow bg-background",
            thumbClassName,
          )}
          style={{
            // Animate transform, not `left`, and keep the offsets symmetric so
            // the thumb is actually centered in the track.
            left: 0,
            width: thumbSize,
            height: thumbSize,
            transform: `translate(${
              isChecked ? trackWidth - thumbSize - thumbInset : thumbInset
            }px, -50%)`,
            transition: "transform 0.25s ease",
            ...thumbStyle,
          }}
        />
      </span>
    </>
  );

  return (
    <div
      ref={containerRef}
      // role="switch" used to sit here, on a <div> wrapping the label, the
      // control and the error text — and without aria-checked. The role now
      // lives on the real input, where it belongs.
      role={mode === "group" ? "group" : undefined}
      aria-label={mode === "group" ? ariaLabel : undefined}
      aria-describedby={mode === "group" ? errorId : undefined}
      className={cn("flex flex-col gap-2 text-foreground", className)}
      style={style}
    >
      {mode === "single" ? (
        <label
          className={cn(
            "relative flex items-center justify-between cursor-pointer transition-colors",
            "text-foreground",
            disabled && "opacity-50 cursor-not-allowed",
            itemClassName,
            labelClassName,
          )}
          style={{ ...itemStyle, ...labelStyle }}
        >
          {/* TEXT */}
          <span
            className={cn("text-sm text-foreground", textClassName)}
            style={textStyle}
          >
            {label}
          </span>

          {renderSwitch(isOn, handleSingleChange, undefined, required)}
        </label>
      ) : (
        options?.map((option) => {
          const isChecked = selected.includes(option.value);

          return (
            <label
              key={option.value}
              className={cn(
                "relative flex items-center justify-between cursor-pointer transition-colors",
                "text-foreground",
                disabled && "opacity-50 cursor-not-allowed",
                itemClassName,
                labelClassName,
              )}
              style={{ ...itemStyle, ...labelStyle }}
            >
              {/* TEXT */}
              <span
                className={cn("text-sm text-foreground", textClassName)}
                style={textStyle}
              >
                {option.label}
              </span>

              {renderSwitch(
                isChecked,
                () => handleGroupChange(option.value),
                option.value,
              )}
            </label>
          );
        })
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className={cn("text-sm text-destructive", errorClassName)}
          style={errorStyle}
        >
          {error}
        </p>
      )}
    </div>
  );
};
