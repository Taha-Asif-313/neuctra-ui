"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarClock, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { useEscapeLayer } from "../../lib/useEscapeLayer";
import { useAnchoredPanel } from "../../lib/useAnchoredPanel";
import { useControllableState } from "../../lib/useControllableState";
import { useFormReset } from "../../lib/useFormReset";
import { useOutsidePress } from "../../lib/useOutsidePress";
import { usePanelTab } from "../../lib/usePanelTab";
import { isoDate, isoTime, validDate } from "../../lib/dates";
import { FormValue } from "../../lib/FormValue";
import { Portal, useIsClient } from "../../lib/Portal";
import { controlBorder, toneText } from "../../lib/tone";
import { Calendar } from "./Calendar";
import { Button } from "./Button";
import { TimePicker } from "./TimePicker";

/** @deprecated Use <DatePicker mode="datetime"> instead. Kept for 1.x, removed in 2.0. */
export interface DateTimePickerProps {
  /** Controlled date and time; null means no selection. */
  value?: Date | null;
  /** Initial date and time when uncontrolled. */
  defaultValue?: Date | null;
  /** Called with the next date/time or null. */
  onChange?: (value: Date | null) => void;
  /** Minutes between each option in the time list. */
  minuteStep?: number;
  /** Earliest selectable moment: earlier days, and earlier times on that day, are disabled. */
  minDate?: Date;
  /** Latest selectable moment. With a time of 00:00 the whole day counts. */
  maxDate?: Date;
  /** Return true to disable a specific day. */
  isDateDisabled?: (date: Date) => boolean;
  /** Trigger text shown when no value is selected. */
  placeholder?: string;
  /** Disables the trigger. */
  disabled?: boolean;
  /** Formats the value shown in the trigger. Defaults to the locale date plus HH:mm. */
  formatValue?: (date: Date) => string;
  /** Shows a 12-hour clock (e.g. "9:30 AM") instead of 24-hour, in the time list and the default trigger format. */
  hour12?: boolean;
  /** Locale used for the calendar and the default trigger format. */
  locale?: string;
  /** Which day starts the week: 0 for Sunday, 1 for Monday. */
  weekStartsOn?: 0 | 1;
  /** Label rendered above the trigger. */
  label?: string;
  /** Accessible name for the trigger when there is no visible `label`; the shown date is read after it. */
  "aria-label"?: string;
  /** Helper text rendered below the trigger. */
  helperText?: string;
  /** Error state. A string is rendered as the message; `true` only toggles error styling. */
  error?: string | boolean;
  /** Applies success styling to the trigger. */
  success?: boolean;
  /** Form field name. When set, the value is submitted as "YYYY-MM-DDTHH:mm". */
  name?: string;
  /** Marks the field as required: shows a `*` next to the label and blocks submitting the form while empty. */
  required?: boolean;
  /** Trigger size. Matches Select and Input heights. */
  size?: "xs" | "sm" | "md" | "lg";
  /** Shows a clear button while a value is selected. */
  clearable?: boolean;
  /** Text of the button that closes the panel. */
  doneLabel?: string;
  /** Additional classes for the root element. */
  className?: string;
  /** Inline styles for the root element. */
  style?: React.CSSProperties;
  /** Additional classes for the label. */
  labelClassName?: string;
  /** Additional classes for the trigger button. */
  triggerClassName?: string;
  /** Additional classes for the icon in the trigger. */
  iconClassName?: string;
  /** Additional classes for the floating panel. */
  panelClassName?: string;
  /** Additional classes for the time field (the inner TimePicker trigger). */
  timeSelectClassName?: string;
  /** Additional classes for the helper/error text. */
  helperClassName?: string;
  /** Inline styles for the trigger button. */
  triggerStyle?: React.CSSProperties;
  /** Inline styles for the floating panel. */
  panelStyle?: React.CSSProperties;
}

const sizeConfig = {
  xs: {
    trigger: "pl-6 pr-2 py-1 text-[11px]",
    withClear: "pr-7",
    inset: "left-2",
    clearInset: "right-1.5",
    icon: "h-3 w-3",
    labelText: "text-[10px]",
  },
  sm: {
    trigger: "pl-7 pr-2.5 py-1.5 text-xs",
    withClear: "pr-8",
    inset: "left-2",
    clearInset: "right-1.5",
    icon: "h-3 w-3",
    labelText: "text-[13px]",
  },
  md: {
    trigger: "pl-9 pr-3 py-2 text-sm",
    withClear: "pr-9",
    inset: "left-3",
    clearInset: "right-2",
    icon: "h-4 w-4",
    labelText: "text-[13px]",
  },
  lg: {
    trigger: "pl-11 pr-4 py-3 text-base",
    withClear: "pr-11",
    inset: "left-3.5",
    clearInset: "right-2.5",
    icon: "h-5 w-5",
    labelText: "text-[13px]",
  },
} as const;


const pad = (value: number) => String(value).padStart(2, "0");

/** @deprecated Use <DatePicker mode="datetime"> instead. Kept for 1.x, removed in 2.0. */
export const DateTimePicker = forwardRef<HTMLDivElement, DateTimePickerProps>(
  function DateTimePicker(
    {
      value,
      defaultValue = null,
      onChange,
      minuteStep = 15,
      minDate,
      maxDate,
      isDateDisabled,
      placeholder = "Pick date and time",
      disabled = false,
      formatValue,
      hour12 = false,
      locale,
      weekStartsOn = 1,
      label,
      "aria-label": ariaLabel,
      helperText,
      error,
      success = false,
      name,
      required = false,
      size = "md",
      clearable = false,
      doneLabel = "Done",
      className,
      style,
      labelClassName,
      triggerClassName,
      iconClassName,
      panelClassName,
      timeSelectClassName,
      helperClassName,
      triggerStyle,
      panelStyle,
    },
    ref,
  ) {
    const id = useId();
    const triggerId = `${id}-trigger`;
    const labelId = `${id}-label`;
    const panelId = `${id}-panel`;
    const helperId = `${id}-helper`;
    const reduceMotion = useReducedMotion();
    const config = sizeConfig[size] ?? sizeConfig.md;

    const [current, setSelected] = useControllableState<Date | null>({
      value,
      defaultValue,
      onChange,
    });
    const selected = validDate(current);
    const isClient = useIsClient();
    const [open, setOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    useFormReset(triggerRef, () => {
      if (value === undefined) setSelected(defaultValue);
    });
    const panelRef = useRef<HTMLDivElement | null>(null);
    const coords = useAnchoredPanel(open, triggerRef, panelRef);

    const step = Math.max(1, Math.round(minuteStep));
    const closePanel = useCallback((restoreFocus: boolean) => {
      setOpen(false);
      if (restoreFocus) triggerRef.current?.focus();
    }, []);

    useEscapeLayer(open, () => closePanel(true));
    usePanelTab(open, triggerRef, panelRef);
    const onMouseDownCapture = useOutsidePress(open, () => closePanel(false));

    // Move focus into the panel (the selected or first focusable day) on open.
    useEffect(() => {
      if (!open) return;
      const frame = requestAnimationFrame(() => {
        const panel = panelRef.current;
        const target =
          panel?.querySelector<HTMLButtonElement>('[aria-pressed="true"]') ??
          panel?.querySelector<HTMLButtonElement>('[aria-current="date"]:not(:disabled)') ??
          panel?.querySelector<HTMLButtonElement>("button:not(:disabled)");
        target?.focus();
      });
      return () => cancelAnimationFrame(frame);
    }, [open]);

    // `maxDate={new Date(2026, 5, 30)}` means that whole day.
    const latest =
      maxDate && isoTime(maxDate) === "00:00"
        ? new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate(), 23, 59, 59)
        : maxDate;
    const inLimits = (date: Date) =>
      !(minDate && date < minDate) && !(latest && date > latest);
    const clamped = (date: Date) =>
      minDate && date < minDate
        ? new Date(minDate)
        : latest && date > latest
          ? new Date(latest)
          : date;

    // Picking a day keeps the current time (or 09:00 for a fresh value).
    const selectDay = (day: Date) => {
      const hours = selected ? selected.getHours() : 9;
      const mins = selected ? selected.getMinutes() : 0;
      setSelected(
        clamped(new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, mins)),
      );
    };

    const atTime = (time: Date) => {
      const next = selected ? new Date(selected) : new Date();
      next.setHours(time.getHours(), time.getMinutes(), 0, 0);
      return next;
    };

    // A time picked first applies to today, so today must be allowed.
    const today = new Date();
    const needsDay =
      !selected &&
      (Boolean(isDateDisabled?.(new Date(today.getFullYear(), today.getMonth(), today.getDate()))) ||
        Boolean(minDate && isoDate(today) < isoDate(minDate)) ||
        Boolean(maxDate && isoDate(today) > isoDate(maxDate)));

    const display = selected
      ? !isClient
        ? // The server may have another locale and time zone.
          "\u00a0"
        : formatValue
          ? formatValue(selected)
          : `${selected.toLocaleDateString(locale)}, ${
              hour12
                ? `${selected.getHours() % 12 || 12}:${pad(selected.getMinutes())} ${
                    selected.getHours() >= 12 ? "PM" : "AM"
                  }`
                : `${pad(selected.getHours())}:${pad(selected.getMinutes())}`
            }`
      : placeholder;

    const hasError = Boolean(error);
    const errorMessage = typeof error === "string" ? error : undefined;
    const bottomText = errorMessage ?? helperText;

    return (
      <div
        ref={ref}
        onMouseDownCapture={onMouseDownCapture}
        style={style}
        className={cn("w-full space-y-1.5", className)}
      >
        {label && (
          <label
            id={labelId}
            htmlFor={triggerId}
            className={cn(
              "flex items-center gap-1.5 font-medium text-foreground",
              config.labelText,
              // After the text size: tailwind-merge drops a leading-* that precedes text-*.
              "leading-none",
              labelClassName,
            )}
          >
            {label}
            {required && <span className={toneText.destructive}>*</span>}
          </label>
        )}

        <div className="relative">
          <CalendarClock
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
              config.inset,
              config.icon,
              iconClassName,
            )}
          />
          <button
            ref={triggerRef}
            id={triggerId}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            aria-labelledby={label ? `${labelId} ${triggerId}` : undefined}
            aria-label={!label && ariaLabel ? `${ariaLabel}: ${display}` : undefined}
            aria-describedby={bottomText ? helperId : undefined}
            aria-invalid={hasError || undefined}
            aria-required={required || undefined}
            onClick={(event) => {
              // Safari does not focus a clicked button; Tab continues from here.
              event.currentTarget.focus();
              setOpen(!open);
            }}
            className={cn(
              "flex w-full items-center rounded-lg text-left outline-none transition-all",
              `border ${controlBorder} bg-input/30 text-foreground hover:bg-accent/10`,
              "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring",
              hasError && "border-destructive focus-visible:ring-destructive/50",
              success && !hasError && "border-success focus-visible:ring-success/50",
              disabled && "cursor-not-allowed opacity-50",
              config.trigger,
              clearable && selected && !disabled && config.withClear,
              triggerClassName,
            )}
            style={triggerStyle}
          >
            <span
              className={cn(
                "flex-1 truncate tabular-nums",
                selected ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {display}
            </span>
          </button>

          {clearable && selected && !disabled && (
            <button
              type="button"
              aria-label="Clear date and time"
              onClick={() => {
                setSelected(null);
                triggerRef.current?.focus();
              }}
              className={cn(
                "absolute top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors",
                "hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                config.clearInset,
              )}
            >
              <X aria-hidden="true" className={config.icon} />
            </button>
          )}
          <FormValue
            name={name}
            value={isClient && selected ? `${isoDate(selected)}T${isoTime(selected)}` : ""}
            required={required}
            disabled={disabled}
            onFocus={() => triggerRef.current?.focus()}
          />
        </div>

        <Portal>
          <AnimatePresence>
            {open && (
              <motion.div
                ref={panelRef}
                id={panelId}
                role="dialog"
                aria-label={label ? `${label}: choose date and time` : "Choose date and time"}
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: coords?.side === "top" ? 4 : -4, scale: 0.98 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: coords?.side === "top" ? 4 : -4, scale: 0.98 }
                }
                transition={{ duration: 0.12 }}
                className={cn(
                  "fixed z-50 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl",
                  !coords && "invisible",
                  panelClassName,
                )}
                style={{
                  top: coords?.top ?? 0,
                  left: coords?.left ?? 0,
                  maxHeight: coords?.maxHeight,
                  ...panelStyle,
                }}
              >
                <Calendar
                  value={selected}
                  onChange={selectDay}
                  minDate={minDate}
                  maxDate={maxDate}
                  isDateDisabled={isDateDisabled}
                  locale={locale}
                  weekStartsOn={weekStartsOn}
                  className="max-w-full"
                />

                <div className="mt-3 flex items-center gap-3 border-t border-border pt-3">
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-xs font-medium text-muted-foreground"
                  >
                    Time
                  </span>
                  <TimePicker
                    ariaLabel="Time"
                    value={selected}
                    onChange={(next) => {
                      if (next) setSelected(clamped(atTime(next)));
                    }}
                    isTimeDisabled={(time) => !inLimits(atTime(time))}
                    disabled={needsDay}
                    step={step}
                    hour12={hour12}
                    size="sm"
                    wrapperClassName="min-w-0 flex-1"
                    className={timeSelectClassName}
                  />
                </div>

                <Button
                  type="button"
                  size="sm"
                  fullWidth
                  className="mt-3"
                  onClick={() => closePanel(true)}
                >
                  {doneLabel}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Portal>

        {bottomText && (
          <p
            id={helperId}
            className={cn(
              "text-xs",
              hasError
                ? toneText.destructive
                : success
                  ? toneText.success
                  : "text-muted-foreground",
              helperClassName,
            )}
          >
            {bottomText}
          </p>
        )}
      </div>
    );
  },
);

DateTimePicker.displayName = "DateTimePicker";
