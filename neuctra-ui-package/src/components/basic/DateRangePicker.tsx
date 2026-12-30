"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { useEscapeLayer } from "../../lib/useEscapeLayer";
import { useAnchoredPanel } from "../../lib/useAnchoredPanel";
import { useControllableState } from "../../lib/useControllableState";
import { useFormReset } from "../../lib/useFormReset";
import { useOutsidePress } from "../../lib/useOutsidePress";
import { usePanelTab } from "../../lib/usePanelTab";
import { isoDate } from "../../lib/dates";
import { FormValue } from "../../lib/FormValue";
import { Portal, useIsClient } from "../../lib/Portal";
import { IconButton } from "./IconButton";
import { controlBorder, toneText } from "../../lib/tone";

/** A selectable date range with an optional start and end date. */
export interface DateRange {
  /** Start of the range. */
  from?: Date;
  /** End of the range. */
  to?: Date;
}

/** A shortcut shown in the picker panel. */
export interface DateRangePreset {
  /** Text shown on the preset button. */
  label: string;
  /** Range applied when the preset is chosen. */
  value: DateRange;
}

/** @deprecated Use <DatePicker mode="range"> instead. Kept for 1.x, removed in 2.0. */
export interface DateRangePickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Controlled range. Omit to let the picker own its value. */
  value?: DateRange;
  /** Initial range in uncontrolled mode. */
  defaultValue?: DateRange;
  /** Fired with the next range whenever a day or preset is chosen. */
  onChange?: (range: DateRange) => void;
  /** Number of month grids shown side by side. */
  months?: number;
  /** Shortcuts rendered next to the month grids. One that starts or ends on a disabled day is disabled. */
  presets?: DateRangePreset[];
  /** Earliest selectable date. */
  minDate?: Date;
  /** Latest selectable date. */
  maxDate?: Date;
  /** Return true to disable a specific day. */
  isDateDisabled?: (date: Date) => boolean;
  /** Never selects a range with a disabled day in it, e.g. for bookings: the click starts a new range instead. */
  excludeDisabled?: boolean;
  /** Trigger text while no dates are selected. */
  placeholder?: string;
  /** Formats a date in the trigger. */
  formatDate?: (date: Date) => string;
  /** Locale used for weekday, month and accessible day labels. */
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
  /** Form field name for the start date (submitted as "YYYY-MM-DD"). */
  startName?: string;
  /** Form field name for the end date (submitted as "YYYY-MM-DD"). */
  endName?: string;
  /** Marks the field as required: shows a `*` next to the label and blocks submitting the form until both dates are picked. */
  required?: boolean;
  /** Disables the trigger and prevents opening the panel. */
  disabled?: boolean;
  /** Trigger size. Matches Select and Input heights. */
  size?: "xs" | "sm" | "md" | "lg";
  /** Shows a clear button while a range is selected. */
  clearable?: boolean;
  /** Closes the panel once both ends of the range are picked. */
  closeOnSelect?: boolean;

  /** Additional classes for the label. */
  labelClassName?: string;
  /** Additional classes for the trigger button. */
  triggerClassName?: string;
  /** Additional classes for the calendar icon in the trigger. */
  iconClassName?: string;
  /** Additional classes for the floating panel. */
  panelClassName?: string;
  /** Additional classes for each preset button. */
  presetClassName?: string;
  /** Additional classes for each day button. */
  dayClassName?: string;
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


const stripTime = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const dayKey = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

const sameDay = (a: Date | undefined, b: Date | undefined) =>
  Boolean(a && b && stripTime(a).getTime() === stripTime(b).getTime());

const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

function buildMonth(view: Date, weekStartsOn: 0 | 1) {
  const offset = (view.getDay() - weekStartsOn + 7) % 7;
  return Array.from({ length: 42 }, (_, index) =>
    stripTime(new Date(view.getFullYear(), view.getMonth(), 1 - offset + index)),
  );
}

/** @deprecated Use <DatePicker mode="range"> instead. Kept for 1.x, removed in 2.0. */
export const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(
  function DateRangePicker(
    {
      value,
      defaultValue,
      onChange,
      months = 1,
      presets,
      minDate,
      maxDate,
      isDateDisabled,
      excludeDisabled = false,
      placeholder = "Select date range",
      formatDate,
      locale,
      weekStartsOn = 1,
      label,
      "aria-label": ariaLabel,
      helperText,
      error,
      success = false,
      startName,
      endName,
      required = false,
      disabled = false,
      size = "md",
      clearable = true,
      closeOnSelect = true,
      className,
      style,
      labelClassName,
      triggerClassName,
      iconClassName,
      panelClassName,
      presetClassName,
      dayClassName,
      helperClassName,
      triggerStyle,
      panelStyle,
      ...rest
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

    const [range, setRange] = useControllableState<DateRange>({
      value,
      defaultValue: defaultValue ?? {},
      onChange,
    });
    // Whole days, for comparing: the value itself may carry a time.
    const from = range.from && stripTime(range.from);
    const to = range.to && stripTime(range.to);
    const isClient = useIsClient();
    const [open, setOpen] = useState(false);
    const [hovered, setHovered] = useState<Date | null>(null);
    // The day the keyboard is on. Also what Tab comes back to.
    const [focusedDay, setFocusedDay] = useState<Date | null>(null);
    const [view, setView] = useState<Date>(() => {
      const base = range.from ?? new Date();
      return new Date(base.getFullYear(), base.getMonth(), 1);
    });

    const triggerRef = useRef<HTMLButtonElement | null>(null);
    useFormReset(triggerRef, () => {
      if (value === undefined) setRange(defaultValue ?? {});
    });
    const panelRef = useRef<HTMLDivElement | null>(null);
    const coords = useAnchoredPanel(open, triggerRef, panelRef);

    const format = useCallback(
      (date: Date) =>
        formatDate ? formatDate(date) : date.toLocaleDateString(locale),
      [formatDate, locale],
    );

    const monthCount = Math.max(1, Math.round(months));
    const visibleMonths = useMemo(
      () =>
        Array.from({ length: monthCount }, (_, index) =>
          new Date(view.getFullYear(), view.getMonth() + index, 1),
        ),
      [view, monthCount],
    );

    const weekdays = useMemo(
      () =>
        Array.from({ length: 7 }, (_, index) => {
          const date = new Date(2023, 0, 1 + ((index + weekStartsOn) % 7));
          return {
            short: date.toLocaleDateString(locale, { weekday: "narrow" }),
            long: date.toLocaleDateString(locale, { weekday: "long" }),
          };
        }),
      [locale, weekStartsOn],
    );

    const min = minDate ? stripTime(minDate) : null;
    const max = maxDate ? stripTime(maxDate) : null;
    const isDisabled = (date: Date) =>
      Boolean(
        (min && date < min) || (max && date > max) || isDateDisabled?.(date),
      );
    const spansDisabled = (start: Date, end: Date) => {
      if (!excludeDisabled) return false;
      for (let day = start; day <= end; day = addDays(day, 1)) {
        if (isDisabled(day)) return true;
      }
      return false;
    };
    const today = stripTime(new Date());

    const closePanel = useCallback((restoreFocus: boolean) => {
      setOpen(false);
      setHovered(null);
      setFocusedDay(null);
      if (restoreFocus) triggerRef.current?.focus();
    }, []);

    // Re-center the view on the current start date every time the panel opens.
    useEffect(() => {
      if (!open) return;
      const base = range.from ?? new Date();
      setView(new Date(base.getFullYear(), base.getMonth(), 1));
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    useEscapeLayer(open, () => closePanel(true));
    usePanelTab(open, triggerRef, panelRef);
    const onOutsidePress = useOutsidePress(open, () => closePanel(false));

    const selectDay = (date: Date) => {
      if (isDisabled(date)) return;
      if (!from || to || date < from || spansDisabled(from, date)) {
        setRange({ from: date, to: undefined });
        return;
      }
      setRange({ from: range.from, to: date });
      setHovered(null);
      if (closeOnSelect) closePanel(true);
    };

    const pendingFocus = useRef<Date | null>(null);
    const focusDay = (date: Date) => {
      setFocusedDay(date);
      const first = visibleMonths[0];
      const last = visibleMonths[visibleMonths.length - 1];
      const lastDay = new Date(last.getFullYear(), last.getMonth() + 1, 0);
      if (date < first) {
        setView(new Date(date.getFullYear(), date.getMonth(), 1));
      } else if (date > lastDay) {
        setView(
          new Date(date.getFullYear(), date.getMonth() - (monthCount - 1), 1),
        );
      }
      pendingFocus.current = date;
    };
    // Right after rendering, not a frame later: a held arrow key would get lost.
    useEffect(() => {
      if (!pendingFocus.current) return;
      panelRef.current
        ?.querySelector<HTMLButtonElement>(`[data-day="${dayKey(pendingFocus.current)}"]`)
        ?.focus();
      pendingFocus.current = null;
    });

    const onDayKeyDown = (event: React.KeyboardEvent, date: Date) => {
      const offsets: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -7,
        ArrowDown: 7,
      };
      const weekday = (date.getDay() - weekStartsOn + 7) % 7;
      let target: Date;
      // Days to move on by while the target is disabled: arrows jump over it,
      // the other keys come back towards the current day.
      let step: number;
      if (event.key in offsets) {
        step = offsets[event.key];
        target = addDays(date, step);
      } else if (event.key === "PageUp" || event.key === "PageDown") {
        const delta = event.key === "PageUp" ? -1 : 1;
        step = -delta;
        // The last day of the month when it is shorter: 31 March -> 28 February.
        const lastDay = new Date(date.getFullYear(), date.getMonth() + delta + 1, 0).getDate();
        target = new Date(
          date.getFullYear(),
          date.getMonth() + delta,
          Math.min(date.getDate(), lastDay),
        );
      } else if (event.key === "Home" || event.key === "End") {
        step = event.key === "Home" ? 1 : -1;
        target = addDays(date, event.key === "Home" ? -weekday : 6 - weekday);
      } else return;
      event.preventDefault();
      // The day itself is enabled, so only arrows can run on: stop after a year.
      for (let tries = 0; isDisabled(target); tries += 1) {
        if (tries === 366) return;
        target = addDays(target, step);
      }
      if (from && !to) setHovered(target);
      focusDay(target);
    };

    // Preview end while choosing: the hovered/focused day stands in for `to`.
    const previewEnd =
      from && !to && hovered && hovered >= from && !spansDisabled(from, hovered)
        ? hovered
        : to;

    const hasValue = Boolean(range.from || range.to);
    const hasError = Boolean(error);
    const errorMessage = typeof error === "string" ? error : undefined;
    const bottomText = errorMessage ?? helperText;
    const display = range.from
      ? isClient
        ? `${format(range.from)} - ${range.to ? format(range.to) : "..."}`
        : // The server may have another locale and time zone.
          "\u00a0"
      : placeholder;

    const presetActive = (preset: DateRangePreset) =>
      sameDay(preset.value.from, range.from) && sameDay(preset.value.to, range.to);

    const presetDisabled = ({ value: { from: start, to: end } }: DateRangePreset) =>
      Boolean(
        (start && isDisabled(stripTime(start))) ||
          (end && isDisabled(stripTime(end))) ||
          (start && end && spansDisabled(stripTime(start), stripTime(end))),
      );

    // Exactly one day is in the tab order: the focused one, the start date, else today, else
    // the first day of the visible months that can be picked.
    const focusTarget = (() => {
      const first = visibleMonths[0];
      const last = visibleMonths[visibleMonths.length - 1];
      const end = new Date(last.getFullYear(), last.getMonth() + 1, 0);
      const usable = (date?: Date) =>
        Boolean(date && date >= first && date <= end && !isDisabled(date));
      if (focusedDay && usable(focusedDay)) return focusedDay;
      if (from && usable(from)) return from;
      if (usable(today)) return today;
      let day = first;
      while (day < end && isDisabled(day)) day = addDays(day, 1);
      return day;
    })();

    const navButton =
      "text-muted-foreground hover:text-foreground focus-visible:ring-offset-popover disabled:pointer-events-none disabled:opacity-30";

    const canGoBack = !min || new Date(view.getFullYear(), view.getMonth(), 0) >= min;
    const lastVisible = visibleMonths[visibleMonths.length - 1];
    const canGoForward =
      !max ||
      new Date(lastVisible.getFullYear(), lastVisible.getMonth() + 1, 1) <= max;

    return (
      <div
        ref={ref}
        className={cn("w-full space-y-1.5", className)}
        style={style}
        {...rest}
        onMouseDownCapture={(event) => {
          onOutsidePress(event);
          rest.onMouseDownCapture?.(event);
        }}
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
          <CalendarDays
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
              if (open) closePanel(false);
              else setOpen(true);
            }}
            className={cn(
              "flex w-full items-center rounded-lg text-left outline-none transition-all",
              `border ${controlBorder} bg-input/30 text-foreground hover:bg-accent/10`,
              "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring",
              hasError && "border-destructive focus-visible:ring-destructive/50",
              success && !hasError && "border-success focus-visible:ring-success/50",
              disabled && "cursor-not-allowed opacity-50",
              config.trigger,
              clearable && hasValue && !disabled && config.withClear,
              triggerClassName,
            )}
            style={triggerStyle}
          >
            <span
              className={cn(
                "flex-1 truncate tabular-nums",
                range.from ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {display}
            </span>
          </button>

          {clearable && hasValue && !disabled && (
            <button
              type="button"
              aria-label="Clear date range"
              onClick={() => {
                setRange({});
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
          <FormValue name={startName} value={isClient ? isoDate(range.from) : ""} disabled={disabled} />
          <FormValue name={endName} value={isClient ? isoDate(range.to) : ""} disabled={disabled} />
          <FormValue
            value={range.from && range.to ? "both" : ""}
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
                aria-label={label ? `${label}: choose dates` : "Choose date range"}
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
                  "fixed z-50 max-w-[calc(100vw-2rem)] overflow-auto rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl",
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
                <div className="flex flex-col gap-3 sm:flex-row">
                  {presets && presets.length > 0 && (
                    <div
                      role="group"
                      aria-label="Presets"
                      className="flex flex-wrap gap-1 border-b border-border pb-3 sm:w-36 sm:flex-col sm:flex-nowrap sm:border-b-0 sm:border-r sm:pb-0 sm:pr-3"
                    >
                      {presets.map((preset) => {
                        const active = presetActive(preset);
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            aria-pressed={active}
                            disabled={presetDisabled(preset)}
                            onClick={() => {
                              setRange(preset.value);
                              if (preset.value.from) {
                                setView(
                                  new Date(
                                    preset.value.from.getFullYear(),
                                    preset.value.from.getMonth(),
                                    1,
                                  ),
                                );
                              }
                              if (closeOnSelect) closePanel(true);
                            }}
                            className={cn(
                              "rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              "disabled:pointer-events-none disabled:opacity-50",
                              active
                                ? `bg-primary/10 ${toneText.primary}`
                                : "text-foreground hover:bg-accent",
                              presetClassName,
                            )}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <IconButton
                        variant="ghost"
                        size="xs"
                        aria-label="Previous month"
                        disabled={!canGoBack}
                        icon={<ChevronLeft />}
                        onClick={() =>
                          setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))
                        }
                        className={navButton}
                      />
                      <div
                        aria-live="polite"
                        className="flex flex-1 justify-around gap-4 text-sm font-semibold text-foreground"
                      >
                        {visibleMonths.map((month) => (
                          <span key={month.getTime()}>
                            {month.toLocaleDateString(locale, {
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        ))}
                      </div>
                      <IconButton
                        variant="ghost"
                        size="xs"
                        aria-label="Next month"
                        disabled={!canGoForward}
                        icon={<ChevronRight />}
                        onClick={() =>
                          setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))
                        }
                        className={navButton}
                      />
                    </div>

                    <div className="flex flex-wrap gap-4 sm:flex-nowrap">
                      {visibleMonths.map((month) => (
                        <div
                          key={month.getTime()}
                          role="group"
                          aria-label={month.toLocaleDateString(locale, {
                            month: "long",
                            year: "numeric",
                          })}
                          className="w-64 max-w-full select-none"
                          onMouseLeave={() => setHovered(null)}
                        >
                          <div aria-hidden="true" className="grid grid-cols-7 text-center">
                            {weekdays.map((weekday, index) => (
                              <span
                                key={index}
                                title={weekday.long}
                                className="py-1 text-[11px] font-medium text-muted-foreground"
                              >
                                {weekday.short}
                              </span>
                            ))}
                          </div>
                          <div className="grid grid-cols-7 gap-y-0.5">
                            {buildMonth(month, weekStartsOn).map((day) => {
                              if (day.getMonth() !== month.getMonth()) {
                                return <span key={day.getTime()} aria-hidden="true" className="h-8" />;
                              }
                              const isStart = sameDay(day, from);
                              const isEnd = sameDay(day, previewEnd);
                              const inRange = Boolean(
                                from && previewEnd && day > from && day < previewEnd,
                              );
                              const isPreview = !to && Boolean(hovered);
                              const unavailable = isDisabled(day);
                              const isToday = day.getTime() === today.getTime();
                              const isFocusTarget = day.getTime() === focusTarget.getTime();
                              return (
                                <button
                                  key={day.getTime()}
                                  type="button"
                                  data-day={dayKey(day)}
                                  tabIndex={isFocusTarget ? 0 : -1}
                                  disabled={unavailable}
                                  aria-pressed={isStart || isEnd}
                                  aria-current={isToday ? "date" : undefined}
                                  aria-label={`${day.toLocaleDateString(locale, {
                                    weekday: "long",
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })}${isStart ? ", range start" : ""}${isEnd && to ? ", range end" : ""}`}
                                  onClick={() => selectDay(day)}
                                  onMouseEnter={() => from && !to && setHovered(day)}
                                  onKeyDown={(event) => onDayKeyDown(event, day)}
                                  className={cn(
                                    "flex h-8 w-full items-center justify-center text-xs tabular-nums transition-colors",
                                    "focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    "disabled:pointer-events-none disabled:opacity-30",
                                    isStart || isEnd
                                      ? "rounded-lg bg-primary font-semibold text-primary-foreground"
                                      : inRange
                                        ? cn(
                                            "rounded-none text-accent-foreground",
                                            isPreview ? "bg-accent/60" : "bg-accent",
                                          )
                                        : cn(
                                            "rounded-lg text-foreground hover:bg-accent",
                                            isToday && `border border-primary/50 font-semibold ${toneText.primary}`,
                                          ),
                                    dayClassName,
                                  )}
                                >
                                  {day.getDate()}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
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

DateRangePicker.displayName = "DateRangePicker";
