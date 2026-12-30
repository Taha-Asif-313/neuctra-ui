"use client";

import React, { forwardRef, useId, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "../../lib/cn";
import { controlBorder } from "../../lib/tone";
import { useFormReset } from "../../lib/useFormReset";

export interface NumberInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "value" | "defaultValue" | "onChange" | "size" | "type"
  > {
  /** Controlled value; pass null to represent an empty field. */
  value?: number | null;
  /** Initial value when uncontrolled. */
  defaultValue?: number;
  /** Fired with the parsed number, or null when the field is empty. */
  onChange?: (value: number | null) => void;
  /** Minimum allowed value; clamped on blur or Enter and disables the decrement button at the limit. */
  min?: number;
  /** Maximum allowed value; clamped on blur or Enter and disables the increment button at the limit. */
  max?: number;
  /** Amount added or subtracted per stepper click or Arrow key press. */
  step?: number;
  /** Label rendered above the field. */
  label?: string;
  /** Error message; paints the border and replaces helperText below the field. */
  error?: string;
  /** Helper text shown below the field when there is no error. */
  helperText?: string;
  /** Field height and stepper button scale. */
  size?: "sm" | "md" | "lg";
  /** Additional classes for the outermost wrapper. */
  wrapperClassName?: string;
  /** Additional classes for the label. */
  labelClassName?: string;
  /** The bordered control wrapping the decrement button, input, and increment button. */
  inputWrapperClassName?: string;
  /** Additional classes for the decrement (minus) button. */
  decrementButtonClassName?: string;
  /** Additional classes for the increment (plus) button. */
  incrementButtonClassName?: string;
  /** Additional classes for the helper/error text. */
  helperTextClassName?: string;
}

const SIZES = {
  sm: { input: "h-8 text-xs", button: "w-8 [&_svg]:h-3 [&_svg]:w-3" },
  md: { input: "h-10 text-sm", button: "w-10 [&_svg]:h-3.5 [&_svg]:w-3.5" },
  lg: { input: "h-12 text-base", button: "w-12 [&_svg]:h-4 [&_svg]:w-4" },
} as const;

const clamp = (n: number, min?: number, max?: number) => {
  if (min !== undefined && n < min) return min;
  if (max !== undefined && n > max) return max;
  return n;
};

/** How many decimals a number is written with: 0.25 -> 2, 1e-7 -> 7. */
const decimals = (n: number) => {
  const [, fraction = "", exponent = "0"] = /(?:\.(\d+))?(?:e(.+))?$/.exec(String(n))!;
  return Math.min(Math.max(fraction.length - Number(exponent), 0), 100);
};

/** The number behind the typed text; unfinished text ("", "-", ".") is null. */
const parse = (text: string) =>
  text === "" || Number.isNaN(Number(text)) ? null : Number(text);

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  function NumberInput(
    {
      value,
      defaultValue,
      onChange,
      min,
      max,
      step = 1,
      label,
      error,
      helperText,
      size = "md",
      disabled,
      readOnly,
      onBlur,
      onKeyDown,
      id,
      className,
      wrapperClassName,
      labelClassName,
      inputWrapperClassName,
      decrementButtonClassName,
      incrementButtonClassName,
      helperTextClassName,
      ...rest
    },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const describedBy = helperText || error ? `${fieldId}-description` : undefined;
    const sizes = SIZES[size] ?? SIZES.md;

    // The raw string is kept so intermediate states ("-", "1.", "") don't get
    // eaten while typing; the parsed number is what consumers receive.
    const [raw, setRaw] = useState(
      defaultValue !== undefined ? String(defaultValue) : "",
    );
    // Controlled: what was typed stays on screen while it means the same number
    // as `value` ("1." while value is 1), otherwise `value` wins.
    const displayed =
      value !== undefined && parse(raw) !== value ? String(value ?? "") : raw;
    const parsed = parse(displayed);

    const commit = (next: number | null) => {
      setRaw(next === null ? "" : String(next));
      onChange?.(next);
    };

    const rootRef = useRef<HTMLDivElement>(null);
    useFormReset(rootRef, () => {
      if (value === undefined) commit(defaultValue ?? null);
    });

    const nudge = (direction: 1 | -1) => {
      if (readOnly) return;
      const base = parsed ?? 0;
      // 0.1 + 0.2 is 0.30000000000000004: keep the decimals the two were written with.
      const next = (base + direction * step).toFixed(Math.max(decimals(base), decimals(step)));
      commit(clamp(Number(next), min, max));
    };

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Many phone keypads have a decimal comma. Written back here, before React
      // looks at the field, because it would move the caret to the end. A pasted
      // "1,000" is left alone, and so refused: it could mean 1 or 1000.
      if (e.target.value.includes(",") && !/,\d{3}$/.test(e.target.value)) {
        const caret = e.target.selectionStart;
        e.target.value = e.target.value.replace(",", ".");
        e.target.setSelectionRange(caret, caret);
      }
      const text = e.target.value;
      if (!/^-?\d*\.?\d*$/.test(text)) return;
      setRaw(text);
      onChange?.(parse(text));
    };

    /** Turns what was typed into a valid value, before it is left or submitted. */
    const settle = () => {
      if (readOnly) return;
      if (parsed === null) {
        setRaw("");
        return;
      }
      const clamped = clamp(parsed, min, max);
      if (clamped !== parsed) commit(clamped);
    };

    const stepperButton =
      "flex shrink-0 items-center justify-center text-muted-foreground transition-colors " +
      "hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 " +
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

    return (
      <div ref={rootRef} className={cn("w-full", wrapperClassName)}>
        {label && (
          <label
            htmlFor={fieldId}
            className={cn(
              "mb-1.5 block text-[13px] font-medium leading-none text-foreground",
              labelClassName,
            )}
          >
            {label}
          </label>
        )}

        <div
          className={cn(
            "flex w-full items-stretch overflow-hidden rounded-lg border bg-transparent transition-colors",
            "dark:bg-input/30",
            error ? "border-destructive" : controlBorder,
            "focus-within:ring-2 focus-within:ring-ring/40 focus-within:border-ring",
            disabled && "opacity-50",
            inputWrapperClassName,
          )}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Decrease value"
            disabled={disabled || readOnly || (parsed !== null && min !== undefined && parsed <= min)}
            onClick={() => nudge(-1)}
            className={cn(stepperButton, sizes.button, "border-r border-input", decrementButtonClassName)}
          >
            <Minus aria-hidden="true" />
          </button>

          <input
            ref={ref}
            id={fieldId}
            type="text"
            inputMode="decimal"
            role="spinbutton"
            aria-valuenow={parsed ?? undefined}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            value={displayed}
            onChange={handleInput}
            onBlur={(e) => {
              settle();
              onBlur?.(e);
            }}
            onKeyDown={(e) => {
              onKeyDown?.(e);
              if (e.defaultPrevented) return;
              if (e.key === "Enter") settle();
              else if (e.key === "ArrowUp") {
                e.preventDefault();
                nudge(1);
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                nudge(-1);
              }
            }}
            disabled={disabled}
            readOnly={readOnly}
            className={cn(
              "w-full min-w-0 flex-1 bg-transparent text-center text-foreground outline-none",
              "placeholder:text-muted-foreground disabled:cursor-not-allowed",
              sizes.input,
              className,
            )}
            {...rest}
          />

          <button
            type="button"
            tabIndex={-1}
            aria-label="Increase value"
            disabled={disabled || readOnly || (parsed !== null && max !== undefined && parsed >= max)}
            onClick={() => nudge(1)}
            className={cn(stepperButton, sizes.button, "border-l border-input", incrementButtonClassName)}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>

        {(helperText || error) && (
          <p
            id={describedBy}
            role={error ? "alert" : undefined}
            className={cn(
              "mt-1.5 text-xs font-medium",
              error ? "text-destructive" : "text-muted-foreground",
              helperTextClassName,
            )}
          >
            {error || helperText}
          </p>
        )}
      </div>
    );
  },
);

NumberInput.displayName = "NumberInput";
