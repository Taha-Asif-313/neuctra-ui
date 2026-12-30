"use client";

import React, {
  forwardRef,
  useEffect,
  useState,
  useId,
  useImperativeHandle,
  useRef,
  CSSProperties,
} from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../../lib/cn";
import { controlBorder, toneText } from "../../lib/tone";

/**
 * Per-size layout values. The prefix/suffix slots are absolutely positioned, so
 * the input's horizontal padding has to reserve exactly the space the icon
 * occupies at that size — inset + icon width + gap. Keeping all of it in one
 * table is what stops padding and icon size from drifting apart. Text prefixes
 * have any length, so --prefix-space carries their measured width.
 *
 * Every class here is a complete literal so Tailwind's scanner still sees it.
 */
const SIZE_CONFIG = {
  xs: {
    base: "py-1 text-[11px]",
    padLeft: { none: "pl-2.5", icon: "pl-7", text: "pl-[max(1.75rem,var(--prefix-space,0px))]", both: "pl-[max(2.5rem,var(--prefix-space,0px))]" },
    padRight: { none: "pr-2.5", suffix: "pr-7" },
    iconSize: 12,
    prefixInset: "left-2",
    suffixInset: "right-2",
    gap: "gap-1",
    labelIconSize: 12,
    textSize: "text-[10px]",
    labelText: "text-[10px]",
  },
  sm: {
    base: "py-1.5 text-xs",
    padLeft: { none: "pl-3", icon: "pl-8", text: "pl-[max(2rem,var(--prefix-space,0px))]", both: "pl-[max(3rem,var(--prefix-space,0px))]" },
    padRight: { none: "pr-3", suffix: "pr-8" },
    iconSize: 14,
    prefixInset: "left-2.5",
    suffixInset: "right-2.5",
    gap: "gap-1",
    labelIconSize: 14,
    textSize: "text-[11px]",
    labelText: "text-[13px]",
  },
  md: {
    base: "py-2 text-sm",
    padLeft: { none: "pl-4", icon: "pl-10", text: "pl-[max(2.25rem,var(--prefix-space,0px))]", both: "pl-[max(3.5rem,var(--prefix-space,0px))]" },
    padRight: { none: "pr-4", suffix: "pr-10" },
    iconSize: 16,
    prefixInset: "left-3",
    suffixInset: "right-3",
    gap: "gap-1.5",
    labelIconSize: 16,
    textSize: "text-xs",
    labelText: "text-[13px]",
  },
  lg: {
    base: "py-2.5 text-base",
    padLeft: { none: "pl-4", icon: "pl-11", text: "pl-[max(2.5rem,var(--prefix-space,0px))]", both: "pl-[max(4rem,var(--prefix-space,0px))]" },
    padRight: { none: "pr-4", suffix: "pr-11" },
    iconSize: 20,
    prefixInset: "left-3.5",
    suffixInset: "right-3.5",
    gap: "gap-2",
    labelIconSize: 18,
    textSize: "text-sm",
    labelText: "text-[13px]",
  },
} as const;

export interface InputFieldProps {
  /** Label text rendered above the field. */
  label?: string;
  /** Accessible name for the field when there is no visible `label`; ignored when `label` is set. */
  "aria-label"?: string;
  /** Name attribute for the underlying input/textarea element. */
  name?: string;
  /** HTML id for the field; falls back to a generated id when omitted. */
  id?: string;
  /** Field type. `"textarea"` renders a `<textarea>` instead of an `<input>`. */
  type?:
    | "text"
    | "password"
    | "email"
    | "number"
    | "url"
    | "tel"
    | "search"
    | "textarea";
  /** Placeholder text shown inside the field. */
  placeholder?: string;
  /** Short descriptive text shown next to the label, and read out with the field. */
  description?: string;

  /** Controlled value. Leave it out and the field keeps its own, like a native input. */
  value?: string;
  /** Initial value for uncontrolled usage. */
  defaultValue?: string;
  /** Fires on every change to the input/textarea value. */
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  /** Fires when the field gains focus. */
  onFocus?: (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  /** Fires when the field loses focus. */
  onBlur?: (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;

  /** Marks the field as required and shows a `*` next to the label. */
  required?: boolean;
  /** Disables the field. */
  disabled?: boolean;
  /** Makes the field read-only. */
  readOnly?: boolean;

  /** Error state. A string is rendered as the error message; a boolean only toggles error styling. */
  error?: string | boolean;
  /** Applies success styling (border/ring). */
  success?: boolean;
  /** Helper text shown below the field when there is no error. */
  helperText?: string;

  /** Icon rendered inside the label, before the label text. */
  icon?: React.ElementType;
  /** Static text prefix rendered before the field value. */
  prefix?: string;
  /** Icon rendered before the field value, alongside `prefix`. */
  prefixIcon?: React.ElementType;
  /** Content rendered after the field value; ignored when `type="password"` (the visibility toggle takes that slot). */
  suffixIcon?: React.ReactNode;

  /** Minimum value, applied only when `type="number"`. */
  min?: number;
  /** Maximum value, applied only when `type="number"`. */
  max?: number;
  /** Step increment, applied only when `type="number"`. */
  step?: number;
  /** Maximum character length. */
  maxLength?: number;

  /** Number of rows when `type="textarea"`. */
  rows?: number;
  /** Size variant controlling padding, font size and icon sizing. */
  size?: "xs" | "sm" | "md" | "lg";

  /** Additional classes for the outer wrapper. */
  wrapperClassName?: string;
  /** Additional classes for the label. */
  labelClassName?: string;
  /** Additional classes for the `<input>` element. */
  inputClassName?: string;
  /** Additional classes for the `<textarea>` element when `type="textarea"`. */
  textareaClassName?: string;
  /** Additional classes for the prefix icon/text wrapper. */
  prefixClassName?: string;
  /** Additional classes for the suffix icon/password-toggle wrapper. */
  suffixClassName?: string;
  /** Additional classes for the helper/error text. */
  helperTextClassName?: string;
  /** Additional classes for the description text next to the label. */
  descriptionClassName?: string;

  /** Inline styles for the outer wrapper. */
  wrapperStyle?: CSSProperties;
  /** Inline styles for the `<input>`/`<textarea>` element. */
  inputStyle?: CSSProperties;
  /** Inline styles for the label. */
  labelStyle?: CSSProperties;
}

export const Input = forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  InputFieldProps
>(function InputField(props, ref) {
  const {
    label,
    "aria-label": ariaLabel,
    name = "",
    id,
    type = "text",
    placeholder = "",
    description,
    value,
    defaultValue,
    onChange,
    onFocus,
    onBlur,
    required,
    disabled,
    readOnly,

    error,
    success,
    helperText,

    icon: LabelIcon,
    prefix,
    prefixIcon: PrefixIcon,
    suffixIcon,

    min,
    max,
    step,
    maxLength,

    rows = 4,
    size = "md",

    wrapperClassName = "",
    labelClassName = "",
    inputClassName = "",
    textareaClassName = "",
    prefixClassName = "",
    suffixClassName = "",
    helperTextClassName = "",
    descriptionClassName = "",

    wrapperStyle,
    inputStyle,
    labelStyle,
  } = props;

  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => inputRef.current as any);

  // `id` is optional, but without one `htmlFor` points at nothing and clicking
  // the label does nothing. Fall back to a generated id.
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const message = typeof error === "string" && error ? error : helperText;
  const messageId = `${fieldId}-description`;
  const hintId = `${fieldId}-hint`;
  const describedBy =
    [description && hintId, message && messageId].filter(Boolean).join(" ") || undefined;

  const [visible, setVisible] = useState(false);

  const hasPrefixIcon = Boolean(PrefixIcon);
  const hasPrefixText = Boolean(prefix);
  const hasPrefix = hasPrefixIcon || hasPrefixText;

  const prefixRef = useRef<HTMLDivElement>(null);
  const [prefixSpace, setPrefixSpace] = useState(0);
  useEffect(() => {
    const el = prefixRef.current;
    if (!el || !hasPrefixText || typeof ResizeObserver === "undefined") return;
    // Also fires when a hidden tab with this field is shown, or a font loads.
    const observer = new ResizeObserver(() => {
      if (el.offsetWidth) setPrefixSpace(el.offsetLeft + el.offsetWidth + 8);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasPrefixText]);
  const fieldStyle = (
    prefixSpace ? { "--prefix-space": `${prefixSpace}px`, ...inputStyle } : inputStyle
  ) as CSSProperties | undefined;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (type === "number" && Number(min) >= 0 && e.key === "-" && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
    }
  };

  const sizes = SIZE_CONFIG[size];

  const hasSuffix = Boolean(suffixIcon) || type === "password";

  // Every value that has to scale together lives in SIZE_CONFIG, so a size can
  // never scale its padding without also scaling the icon it makes room for.
  const getPadding = () => {
    const left = !hasPrefix
      ? sizes.padLeft.none
      : hasPrefixIcon && hasPrefixText
        ? sizes.padLeft.both
        : hasPrefixText
          ? sizes.padLeft.text
          : sizes.padLeft.icon;
    const right = hasSuffix ? sizes.padRight.suffix : sizes.padRight.none;
    return `${sizes.base} ${left} ${right}`;
  };

  const baseInputStyles =
    `w-full min-w-0 rounded-lg border ${controlBorder} bg-input/30 ` +
    "text-foreground outline-none transition-colors " +
    "placeholder:text-muted-foreground " +
    "disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 " +
    "dark:bg-input/30 dark:disabled:bg-input/80 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-ring";

  return (
    <div
      className={cn("w-full space-y-1.5", wrapperClassName)}
      style={wrapperStyle}
    >
      {(label || description) && (
        <div className="flex items-center justify-between leading-none gap-2">
          {label && <label
            htmlFor={fieldId}
            className={cn(
              "flex items-center gap-1.5 font-medium leading-none",
              sizes.labelText,
              labelClassName,
            )}
            style={labelStyle}
          >
            {LabelIcon && (
              <LabelIcon size={sizes.labelIconSize} strokeWidth={1.5} />
            )}
            {label}
            {required && <span className="ml-1 text-destructive">*</span>}
          </label>}

          {description && (
            <span id={hintId} className={cn("text-xs leading-none text-muted-foreground", descriptionClassName)}>
              {description}
            </span>
          )}
        </div>
      )}

      <div className="relative">
        {hasPrefix && (
          <div
            ref={prefixRef}
            className={cn(
              "absolute inset-y-0 flex items-center text-muted-foreground pointer-events-none",
              sizes.prefixInset,
              sizes.gap,
              prefixClassName,
            )}
          >
            {PrefixIcon && (
              <PrefixIcon size={sizes.iconSize} strokeWidth={1.5} />
            )}
            {hasPrefixText && (
              <span className={cn("whitespace-nowrap font-medium", sizes.textSize)}>{prefix}</span>
            )}
          </div>
        )}

        {type === "textarea" ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            id={fieldId}
            name={name}
            value={value}
            defaultValue={value === undefined ? defaultValue : undefined}
            onChange={onChange}
            onFocus={onFocus}
            onBlur={onBlur}
            placeholder={placeholder}
            rows={rows}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            maxLength={maxLength}
            aria-label={label ? undefined : ariaLabel}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            style={fieldStyle}
            className={cn(
              baseInputStyles,
              getPadding(),
              "resize-none",
              error && "border-destructive focus-visible:ring-destructive/50",
              success && "border-success focus-visible:ring-success/50",
              textareaClassName,
            )}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            id={fieldId}
            type={type === "password" ? (visible ? "text" : "password") : type}
            name={name}
            value={value}
            defaultValue={value === undefined ? defaultValue : undefined}
            onChange={onChange}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            min={type === "number" ? min : undefined}
            max={type === "number" ? max : undefined}
            step={type === "number" ? step : undefined}
            maxLength={maxLength}
            aria-label={label ? undefined : ariaLabel}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            style={fieldStyle}
            className={cn(
              baseInputStyles,
              getPadding(),
              error && "border-destructive focus-visible:ring-destructive/50",
              success && "border-success focus-visible:ring-success/50",
              inputClassName,
            )}
          />
        )}

        {type === "password" && (
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
            disabled={disabled}
            className={cn(
              "absolute top-1/2 -translate-y-1/2 rounded text-muted-foreground transition-colors",
              "hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              sizes.suffixInset,
              suffixClassName,
            )}
          >
            {visible ? (
              <EyeOff size={sizes.iconSize} />
            ) : (
              <Eye size={sizes.iconSize} />
            )}
          </button>
        )}

        {suffixIcon && type !== "password" && (
          <span
            className={cn(
              "absolute top-1/2 -translate-y-1/2 flex items-center text-muted-foreground pointer-events-none",
              sizes.suffixInset,
              suffixClassName,
            )}
          >
            {suffixIcon}
          </span>
        )}
      </div>

      {message && (
        <p
          id={messageId}
          role={error ? "alert" : undefined}
          className={cn(
            "text-xs font-medium",
            error
              ? "text-destructive"
              : success
                ? toneText.success
                : "text-muted-foreground",
            helperTextClassName,
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
});
