"use client";

import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { FormValue } from "../../lib/FormValue";
import { controlBorder } from "../../lib/tone";
import { useFormReset } from "../../lib/useFormReset";

export interface PinInputProps {
  /** Number of character boxes. */
  length?: number;
  /** Controlled code string. */
  value?: string;
  /** Initial code when uncontrolled. */
  defaultValue?: string;
  /** Fired with the current code on every keystroke, paste, or clear. */
  onChange?: (value: string) => void;
  /** Fired once every box is filled. */
  onComplete?: (value: string) => void;
  /** Restrict accepted characters. */
  type?: "numeric" | "alphanumeric";
  /** Render dots instead of the typed characters. */
  mask?: boolean;
  /** Box size. */
  size?: "sm" | "md" | "lg";
  /** Disables all boxes. */
  disabled?: boolean;
  /** Shows the destructive border state. */
  error?: boolean;
  /** Focuses the first box on mount. */
  autoFocus?: boolean;
  /** Accessible label for the group (aria-label); not rendered visibly. */
  label?: string;
  /** Submits the code under this name with the surrounding form. */
  name?: string;
  /** Id applied to the first box; also used to derive the group's DOM id. */
  id?: string;
  /** Additional classes for the group wrapper. */
  className?: string;
  /** Applied to each individual character box, in addition to the size/state styling. */
  boxClassName?: string;
}

const SIZES = {
  sm: "h-9 w-9 text-sm rounded-md",
  md: "h-11 w-11 text-base rounded-lg",
  // h-12 keeps lg on the same height scale as the other form controls
  // (and six lg boxes still fit a 360px viewport).
  lg: "h-12 w-12 text-lg rounded-lg",
} as const;

export const PinInput = forwardRef<HTMLDivElement, PinInputProps>(
  function PinInput(
    {
      length = 4,
      value,
      defaultValue = "",
      onChange,
      onComplete,
      type = "numeric",
      mask = false,
      size = "md",
      disabled = false,
      error = false,
      autoFocus = false,
      label = "PIN input",
      name,
      id,
      className,
      boxClassName,
    },
    ref,
  ) {
    const generatedId = useId();
    const groupId = id ?? generatedId;
    const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
    // One entry per box, so an emptied box stays empty in its own place. The
    // string consumers get has no gaps.
    const [cells, setCells] = useState(() => defaultValue.split(""));
    const source =
      value !== undefined && value !== cells.join("") ? value.split("") : cells;
    const chars = Array.from({ length }, (_, i) => source[i] ?? "");

    const rootRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => rootRef.current!);
    useFormReset(rootRef, () => {
      if (value !== undefined) return;
      setCells(defaultValue.split(""));
      onChange?.(defaultValue);
    });

    const allowed = type === "numeric" ? /^[0-9]$/ : /^[a-zA-Z0-9]$/;

    const commit = (next: string[]) => {
      setCells(next);
      const text = next.join("");
      onChange?.(text);
      if (text.length === length) onComplete?.(text);
    };

    const setChar = (index: number, char: string) =>
      commit(chars.map((c, i) => (i === index ? char : c)));

    const focusBox = (index: number) => {
      inputsRef.current[Math.min(Math.max(index, 0), length - 1)]?.focus();
    };

    const handleChange = (
      index: number,
      e: React.ChangeEvent<HTMLInputElement>,
    ) => {
      const text = e.target.value;
      if (text === "") {
        setChar(index, "");
        return;
      }
      // Two characters in a filled box is one key typed next to the old one;
      // anything longer is autofill, a password manager or a keyboard clipboard.
      const typed = (text.length === 2 ? text.replace(chars[index], "") : text)
        .split("")
        .filter((c) => allowed.test(c));
      if (!typed.length) return;
      const start = typed.length >= length ? 0 : index;
      commit(chars.map((c, i) => typed[i - start] ?? c));
      focusBox(start + typed.length);
    };

    const handleKeyDown = (
      index: number,
      e: React.KeyboardEvent<HTMLInputElement>,
    ) => {
      if (e.key === "Backspace") {
        if (chars[index]) {
          setChar(index, "");
        } else if (index > 0) {
          focusBox(index - 1);
          setChar(index - 1, "");
        }
        e.preventDefault();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        focusBox(index - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        focusBox(index + 1);
      }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const text = e.clipboardData
        .getData("text")
        .split("")
        .filter((c) => allowed.test(c))
        .slice(0, length);
      if (!text.length) return;
      commit(text);
      focusBox(text.length - 1);
    };

    return (
      <div
        ref={rootRef}
        role="group"
        aria-label={label}
        className={cn("inline-flex items-center gap-2", className)}
      >
        {chars.map((char, i) => (
          <input
            key={i}
            ref={(el) => {
              inputsRef.current[i] = el;
            }}
            id={i === 0 ? groupId : undefined}
            type={mask ? "password" : "text"}
            inputMode={type === "numeric" ? "numeric" : "text"}
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Character ${i + 1} of ${length}`}
            aria-invalid={error || undefined}
            value={char}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
            disabled={disabled}
            autoFocus={autoFocus && i === 0}
            className={cn(
              "border bg-transparent text-center font-semibold text-foreground outline-none transition-colors",
              "dark:bg-input/30 caret-primary",
              SIZES[size] ?? SIZES.md,
              error ? "border-destructive" : controlBorder,
              "focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-ring",
              disabled && "cursor-not-allowed opacity-50",
              boxClassName,
            )}
          />
        ))}
        <FormValue name={name} value={chars.join("")} disabled={disabled} />
      </div>
    );
  },
);

PinInput.displayName = "PinInput";
