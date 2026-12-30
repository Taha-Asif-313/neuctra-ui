"use client";

import React, {
  forwardRef,
  useId,
  useRef,
  useState,
} from "react";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { useEscapeLayer } from "../../lib/useEscapeLayer";
import { useAnchoredPanel } from "../../lib/useAnchoredPanel";
import { useControllableState } from "../../lib/useControllableState";
import { useFormReset } from "../../lib/useFormReset";
import { useOutsidePress } from "../../lib/useOutsidePress";
import { usePanelTab } from "../../lib/usePanelTab";
import { isoDate, validDate } from "../../lib/dates";
import { FormValue } from "../../lib/FormValue";
import { Portal, useIsClient } from "../../lib/Portal";
import { controlBorder, toneText } from "../../lib/tone";
import { Calendar, type CalendarProps } from "./Calendar";
import { DateRangePicker, type DateRangePickerProps } from "./DateRangePicker";
import { DateTimePicker, type DateTimePickerProps } from "./DateTimePicker";

export interface DatePickerProps {
  /** Controlled selected date; pass null to represent no selection. */
  value?: Date | null;
  /** Initial selected date when uncontrolled. */
  defaultValue?: Date | null;
  /** Fired with the newly selected date, or null when cleared. A new day keeps the time of the current value. */
  onChange?: (date: Date | null) => void;
  /** Trigger text shown while no date is selected. */
  placeholder?: string;
  /** Format the displayed date; defaults to the locale date string. */
  formatDate?: (date: Date) => string;
  /** Label rendered above the trigger. */
  label?: string;
  /** Accessible name for the trigger when there is no visible `label`; the shown date is read after it. */
  "aria-label"?: string;
  /** Error message; paints the border and replaces helperText below the trigger. */
  error?: string;
  /** Helper text shown below the trigger when there is no error. */
  helperText?: string;
  /** Form field name. When set, the date is submitted as "YYYY-MM-DD". */
  name?: string;
  /** Marks the field as required: shows a `*` next to the label and blocks submitting the form while empty. */
  required?: boolean;
  /** Trigger height. */
  size?: "sm" | "md" | "lg";
  /** Disables the trigger and prevents opening the calendar. */
  disabled?: boolean;
  /** Show an inline clear button while a date is selected. */
  clearable?: boolean;
  /** Forwarded to the inner <Calendar />. */
  calendarProps?: Omit<
    CalendarProps,
    "value" | "defaultValue" | "onChange" | "className"
  >;
  /** Id applied to the trigger button. */
  id?: string;
  /** Additional classes for the trigger button. */
  className?: string;
  /** Additional classes for the outermost wrapper. */
  wrapperClassName?: string;

  // 🔥 Full Customization
  /** Additional classes for the label. */
  labelClassName?: string;
  /** Additional classes for the calendar icon in the trigger. */
  iconClassName?: string;
  /** Additional classes for the displayed date text. */
  textClassName?: string;
  /** Additional classes for the clear button. */
  clearButtonClassName?: string;
  /** Additional classes for the icon inside the clear button. */
  clearIconClassName?: string;
  /** Additional classes for the popover panel containing the calendar. */
  panelClassName?: string;
  /** Additional classes for the helper/error text below the trigger. */
  helperClassName?: string;
}

const SIZES = {
  sm: "h-8 px-2.5 text-xs [&_svg]:h-3.5 [&_svg]:w-3.5",
  md: "h-10 px-3 text-sm [&_svg]:h-4 [&_svg]:w-4",
  lg: "h-12 px-4 text-base [&_svg]:h-5 [&_svg]:w-5",
} as const;

const DatePickerBase = forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(
    {
      value,
      defaultValue = null,
      onChange,
      placeholder = "Pick a date",
      formatDate,
      label,
      "aria-label": ariaLabel,
      error,
      helperText,
      name,
      required = false,
      size = "md",
      disabled = false,
      clearable = false,
      calendarProps,
      id,
      className,
      wrapperClassName,
      labelClassName,
      iconClassName,
      textClassName,
      clearButtonClassName,
      clearIconClassName,
      panelClassName,
      helperClassName,
    },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const panelId = `${generatedId}-panel`;
    const labelId = `${generatedId}-label`;
    const describedBy = helperText || error ? `${fieldId}-description` : undefined;

    const fieldRef = useRef<HTMLButtonElement | null>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const [open, setOpen] = useState(false);
    const coords = useAnchoredPanel(open, fieldRef, panelRef);
    const [current, commit] = useControllableState<Date | null>({
      value,
      defaultValue,
      onChange,
    });
    const selected = validDate(current);
    useFormReset(fieldRef, () => {
      if (value === undefined) commit(defaultValue);
    });
    const isClient = useIsClient();

    const closeAndFocus = () => {
      setOpen(false);
      fieldRef.current?.focus();
    };

    useEscapeLayer(open, closeAndFocus);
    usePanelTab(open, fieldRef, panelRef);
    const onMouseDownCapture = useOutsidePress(open, () => setOpen(false));

    const display = !selected
      ? null
      : !isClient
        ? // The server may have another locale and time zone.
          "\u00a0"
        : formatDate
          ? formatDate(selected)
          : selected.toLocaleDateString(calendarProps?.locale);

    return (
      <div
        onMouseDownCapture={onMouseDownCapture}
        className={cn("relative w-full", wrapperClassName)}
      >
        {label && (
          <label
            id={labelId}
            htmlFor={fieldId}
            className={cn(
              "mb-1.5 block text-[13px] font-medium leading-none text-foreground",
              labelClassName,
            )}
          >
            {label}
            {required && <span className={`ml-1.5 ${toneText.destructive}`}>*</span>}
          </label>
        )}

        <div className="relative">
          <button
            ref={(el) => {
              fieldRef.current = el;
              if (typeof ref === "function") ref(el);
              else if (ref) ref.current = el;
            }}
            id={fieldId}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            aria-invalid={error ? true : undefined}
            aria-labelledby={label ? `${labelId} ${fieldId}` : undefined}
            aria-label={!label && ariaLabel ? `${ariaLabel}: ${display ?? placeholder}` : undefined}
            aria-describedby={describedBy}
            onClick={(e) => {
              // Safari does not focus a clicked button; Tab continues from here.
              e.currentTarget.focus();
              setOpen((p) => !p);
            }}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg border bg-transparent text-left transition-colors",
              "dark:bg-input/30",
              error ? "border-destructive" : controlBorder,
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-ring",
              disabled && "cursor-not-allowed opacity-50",
              SIZES[size] ?? SIZES.md,
              // Reserve room for the clear button.
              clearable && selected && "pr-9",
              className,
            )}
          >
            <CalendarIcon
              aria-hidden="true"
              className={cn("shrink-0 text-muted-foreground", iconClassName)}
            />
            <span
              className={cn(
                "truncate",
                display ? "text-foreground" : "text-muted-foreground",
                textClassName,
              )}
            >
              {display ?? placeholder}
            </span>
          </button>

          {clearable && selected && !disabled && (
            <button
              type="button"
              aria-label="Clear date"
              onClick={() => {
                commit(null);
                fieldRef.current?.focus();
              }}
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                clearButtonClassName,
              )}
            >
              <X aria-hidden="true" className={cn("h-3.5 w-3.5", clearIconClassName)} />
            </button>
          )}
          <FormValue
            name={name}
            value={isClient ? isoDate(selected) : ""}
            required={required}
            disabled={disabled}
            onFocus={() => fieldRef.current?.focus()}
          />
        </div>

        <Portal>
          {open && (
            <div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-label="Choose date"
              className={cn(
                "fixed z-50 overflow-y-auto rounded-xl border border-border bg-popover p-3 shadow-xl",
                "animate-in fade-in",
                !coords && "invisible",
                panelClassName,
              )}
              style={
                coords
                  ? { top: coords.top, left: coords.left, maxHeight: coords.maxHeight }
                  : { top: 0, left: 0 }
              }
            >
              <Calendar
                {...calendarProps}
                // Reopening shows the chosen date again.
                defaultMonth={selected ? undefined : calendarProps?.defaultMonth}
                value={selected}
                onChange={(date) => {
                  commit(date);
                  closeAndFocus();
                }}
              />
            </div>
          )}
        </Portal>

        {(helperText || error) && (
          <p
            id={describedBy}
            role={error ? "alert" : undefined}
            className={cn(
              "mt-1.5 text-xs font-medium",
              error ? toneText.destructive : "text-muted-foreground",
              helperClassName,
            )}
          >
            {error || helperText}
          </p>
        )}
      </div>
    );
  },
);

/** Props for `<DatePicker>`: `DatePickerProps`, or `DateRangePickerProps` / `DateTimePickerProps` per `mode`. */
export type DatePickerAllProps =
  | (DatePickerProps & {
      /** `"single"` (default) picks one date; `"range"` a start/end range (`DateRangePickerProps`); `"datetime"` a date plus time (`DateTimePickerProps`). */
      mode?: "single";
    })
  | (DateRangePickerProps & { mode: "range" })
  | (DateTimePickerProps & { mode: "datetime" });

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerAllProps>(
  function DatePicker(props, ref) {
    if (props.mode === "range") {
      const { mode: _mode, ...rangeProps } = props;
      // In range mode the ref points at DateRangePicker's root <div>.
      return <DateRangePicker {...rangeProps} ref={ref as unknown as React.Ref<HTMLDivElement>} />;
    }
    if (props.mode === "datetime") {
      const { mode: _mode, ...dateTimeProps } = props;
      // In datetime mode the ref points at DateTimePicker's root <div>.
      return <DateTimePicker {...dateTimeProps} ref={ref as unknown as React.Ref<HTMLDivElement>} />;
    }
    const { mode: _mode, ...singleProps } = props;
    return <DatePickerBase {...singleProps} ref={ref} />;
  },
);

DatePicker.displayName = "DatePicker";
