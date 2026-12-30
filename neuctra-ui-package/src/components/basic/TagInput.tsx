"use client";

import React, { forwardRef, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import { FormValue } from "../../lib/FormValue";
import { controlBorder, toneText } from "../../lib/tone";
import { useFormReset } from "../../lib/useFormReset";

export interface TagInputProps {
  /** Controlled tag list. */
  value?: string[];
  /** Initial tag list when uncontrolled. */
  defaultValue?: string[];
  /** Fired with the full next tag list. */
  onChange?: (tags: string[]) => void;
  /** Label rendered above the field. */
  label?: string;
  /** Accessible name for the field when there is no visible `label`; ignored when `label` is set. */
  "aria-label"?: string;
  /** Placeholder for the inline text input. */
  placeholder?: string;
  /** Maximum number of tags; further entries are ignored. */
  maxTags?: number;
  /** Return false to reject a tag before it is added; its text stays in the input. */
  validate?: (tag: string) => boolean;
  /** Also commit the pending text when the field loses focus. */
  addOnBlur?: boolean;
  /** Error message; paints the border and replaces helperText below the field. */
  error?: string;
  /** Helper text shown below the field when there is no error. */
  helperText?: string;
  /** Field and chip scale. */
  size?: "sm" | "md" | "lg";
  /** Disables the field and prevents adding or removing tags. */
  disabled?: boolean;
  /** Submits the tags with the surrounding form, one entry per tag under this name. */
  name?: string;
  /** Id applied to the inline text input. */
  id?: string;
  /** Additional classes for the field's bordered container. */
  className?: string;
  /** Additional classes for the outermost wrapper. */
  wrapperClassName?: string;
  /** Field label. */
  labelClassName?: string;
  /** Tag chip wrapper. */
  chipClassName?: string;
  /** Remove ("x") button inside a chip. */
  chipRemoveClassName?: string;
  /** The text input itself. */
  inputClassName?: string;
  /** Helper text / error message. */
  helperClassName?: string;
  /** Tag count indicator (e.g. "2/5"). */
  countClassName?: string;
}

const SIZES = {
  sm: { root: "min-h-8 px-2 py-1 gap-1", chip: "h-5 px-1.5 text-[11px]", input: "text-xs h-5" },
  md: { root: "min-h-10 px-2.5 py-1.5 gap-1.5", chip: "h-6 px-2 text-xs", input: "text-sm h-6" },
  lg: { root: "min-h-12 px-3 py-2 gap-2", chip: "h-7 px-2.5 text-sm", input: "text-base h-7" },
} as const;

export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(
  function TagInput(
    {
      value,
      defaultValue = [],
      onChange,
      label,
      "aria-label": ariaLabel,
      placeholder = "Add a tag…",
      maxTags,
      validate,
      addOnBlur = true,
      error,
      helperText,
      size = "md",
      disabled = false,
      name,
      id,
      className,
      wrapperClassName,
      labelClassName,
      chipClassName,
      chipRemoveClassName,
      inputClassName,
      helperClassName,
      countClassName,
    },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const describedBy = helperText || error ? `${fieldId}-description` : undefined;
    const sizes = SIZES[size] ?? SIZES.md;

    const inputRef = useRef<HTMLInputElement | null>(null);
    const [internal, setInternal] = useState<string[]>(defaultValue);
    const [draft, setDraft] = useState("");

    const tags = value !== undefined ? value : internal;
    const atLimit = maxTags !== undefined && tags.length >= maxTags;

    const commit = (next: string[]) => {
      if (value === undefined) setInternal(next);
      onChange?.(next);
    };

    const addTag = (text: string) => {
      if (disabled) return;
      const next = [...tags];
      // Pasted text can hold several. What can't be added stays in the input.
      const left: string[] = [];
      for (const tag of text.split(",").map((part) => part.trim())) {
        if (!tag || next.includes(tag)) continue;
        const fits = maxTags === undefined || next.length < maxTags;
        if (fits && (!validate || validate(tag))) next.push(tag);
        else left.push(tag);
      }
      if (next.length > tags.length) commit(next);
      setDraft(left.join(", "));
    };

    const rootRef = useRef<HTMLDivElement>(null);
    useFormReset(rootRef, () => {
      setDraft("");
      if (value === undefined) commit(defaultValue);
    });

    const removeTag = (index: number) => {
      if (disabled) return;
      commit(tags.filter((_, i) => i !== index));
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      // The Enter that confirms Japanese, Chinese or Korean text adds no tag
      // (Safari reports it after composing, with key code 229).
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        addTag(draft);
      } else if (e.key === "Backspace" && draft === "" && tags.length > 0) {
        removeTag(tags.length - 1);
      }
    };

    return (
      <div ref={rootRef} className={cn("w-full", wrapperClassName)}>
        <FormValue name={name} value={tags} disabled={disabled} />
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
          onClick={() => inputRef.current?.focus()}
          className={cn(
            "flex w-full cursor-text flex-wrap items-center rounded-lg border bg-transparent transition-colors",
            "dark:bg-input/30",
            error ? "border-destructive" : controlBorder,
            "focus-within:ring-2 focus-within:ring-ring/40 focus-within:border-ring",
            disabled && "cursor-not-allowed opacity-50",
            sizes.root,
            className,
          )}
        >
          {tags.map((tag, i) => (
            <span
              // By position: the focused remove button then becomes the next tag's.
              key={i}
              className={cn(
                `inline-flex items-center gap-1 rounded-full bg-primary/10 font-medium ${toneText.primary}`,
                sizes.chip,
                chipClassName,
              )}
            >
              <span className="max-w-40 truncate">{tag}</span>
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                disabled={disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  // Removing the last one with the keyboard would drop focus to <body>.
                  if (e.detail === 0 && i === tags.length - 1) {
                    const previous = e.currentTarget.parentElement?.previousElementSibling;
                    (previous?.querySelector("button") ?? inputRef.current)?.focus();
                  }
                  removeTag(i);
                }}
                className={cn(
                  "rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  chipRemoveClassName,
                )}
              >
                <X aria-hidden="true" className="h-3 w-3" />
              </button>
            </span>
          ))}

          <input
            ref={(el) => {
              inputRef.current = el;
              if (typeof ref === "function") ref(el);
              else if (ref) ref.current = el;
            }}
            id={fieldId}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => addOnBlur && addTag(draft)}
            placeholder={atLimit ? "" : placeholder}
            disabled={disabled}
            // Not `disabled` at the limit: that would drop focus, and Backspace.
            readOnly={atLimit && draft === ""}
            aria-label={label ? undefined : ariaLabel}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              "min-w-20 flex-1 bg-transparent text-foreground outline-none",
              "placeholder:text-muted-foreground disabled:cursor-not-allowed",
              sizes.input,
              inputClassName,
            )}
          />
        </div>

        {(helperText || error || maxTags !== undefined) && (
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <p
              id={describedBy}
              role={error ? "alert" : undefined}
              className={cn(
                "text-xs font-medium",
                error ? "text-destructive" : "text-muted-foreground",
                helperClassName,
              )}
            >
              {error || helperText}
            </p>
            {maxTags !== undefined && (
              <span
                className={cn(
                  "shrink-0 text-[11px] tabular-nums text-muted-foreground",
                  countClassName,
                )}
              >
                {tags.length}/{maxTags}
              </span>
            )}
          </div>
        )}
      </div>
    );
  },
);

TagInput.displayName = "TagInput";
