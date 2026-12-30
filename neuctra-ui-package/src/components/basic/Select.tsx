"use client";

import React, {
  useEffect,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
  useCallback,
  useMemo,
  useId,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "../../lib/cn";
import { FormValue } from "../../lib/FormValue";
import { isComposing } from "../../lib/isComposing";
import { Portal } from "../../lib/Portal";
import { controlBorder, toneText } from "../../lib/tone";
import { useAnchoredPanel } from "../../lib/useAnchoredPanel";
import { useControllableState } from "../../lib/useControllableState";
import { useFormReset } from "../../lib/useFormReset";
import { useEscapeLayer } from "../../lib/useEscapeLayer";
import { useOutsidePress } from "../../lib/useOutsidePress";
import { Combobox, type ComboboxProps } from "./Combobox";

export interface SelectOption {
  label: string;
  value: string;
  icon?: React.ReactNode;
  description?: string;
  onClick?: (option: SelectOption, event: React.MouseEvent) => void;
}

export interface SelectProps {
  /** Label text rendered above the select. */
  label?: string;
  /** Accessible name for the field when there is no visible `label`; ignored when `label` is set. */
  "aria-label"?: string;
  /** Form field name: the value is submitted under it (one entry per value with `multiple`), and it is passed to `onValueChange`. */
  name?: string;
  /** Controlled value: a string in single-select mode, a string array when `multiple` is set. */
  value?: string | string[];
  /** Shows each option's `description` under its label in the dropdown. */
  showDescription?: boolean;
  /** Shows a check icon next to selected option(s) in the dropdown. */
  showCheckIcon?: boolean;
  /** Initial value for uncontrolled usage. */
  defaultValue?: string | string[];
  /** Called with the new value (and `name`) whenever the selection changes. */
  onValueChange?: (value: string | string[], name?: string) => void;
  /** List of selectable options. */
  options?: SelectOption[];
  /** Text shown in the trigger when nothing is selected. */
  placeholder?: string;
  /** Marks the field as required: shows a `*` next to the label and blocks submitting the form while empty. */
  required?: boolean;
  /** Disables the trigger and prevents opening the dropdown. */
  disabled?: boolean;
  /** Error state. A string is rendered as the error message; a boolean only toggles error styling. */
  error?: string | boolean;
  /** Applies success styling to the trigger. */
  success?: boolean;
  /** Helper or error text rendered below the select. */
  helperText?: string;
  /** Enables multi-select mode, where `value`/`defaultValue` are string arrays. */
  multiple?: boolean;

  // Icons
  /** Icon rendered before the label text. */
  labelIcon?: React.ElementType;
  /** Icon rendered inside the trigger, before the selected value. */
  prefixIcon?: React.ElementType;
  /** Icon rendered on the right of the trigger; defaults to a chevron that flips when open. */
  dropdownIcon?: React.ElementType;

  // Configuration
  /** Size variant controlling trigger/item padding and icon sizing. */
  size?: "xs" | "sm" | "md" | "lg";
  /** Maximum height of the dropdown list before it scrolls. Numbers are treated as pixels. */
  maxDropdownHeight?: string | number;

  /** Shows a search input at the top of the dropdown for filtering options. */
  searchable?: boolean;
  /** Placeholder for the search input, when `searchable` is set. */
  searchPlaceholder?: string;
  /** Additional classes for the search input, when `searchable` is set. */
  searchClassName?: string;
  /** Inline styles for the search input, when `searchable` is set. */
  searchStyle?: React.CSSProperties;

  // Customization
  /** Additional classes for the root container. */
  className?: string;
  /** Additional classes for the root container. */
  containerClassName?: string;
  /** Additional classes for the label. */
  labelClassName?: string;
  /** Additional classes for the trigger button. */
  triggerClassName?: string;
  /** Additional classes for the selected value text inside the trigger. */
  valueClassName?: string;
  /** Additional classes for the dropdown panel. */
  dropdownClassName?: string;
  /** Additional classes for each option item. */
  itemClassName?: string;
  /** Additional classes for the prefix and dropdown icons. */
  iconClassName?: string;
  /** Additional classes for the helper/error text. */
  helperClassName?: string;
  /** The label icon rendered before `label`. */
  labelIconClassName?: string;
  /** The wrapper around the search input, when `searchable` is set. */
  searchWrapperClassName?: string;
  /** The "No options available" empty state. */
  emptyClassName?: string;
  /** An option's label text. */
  itemLabelClassName?: string;
  /** An option's description text, when `showDescription` is set. */
  itemDescriptionClassName?: string;

  // Item Icon Styling
  /** Additional classes for an option's icon. */
  itemIconClassName?: string;
  /** Inline styles for an option's icon. */
  itemIconStyle?: React.CSSProperties;

  // Check Icon Styling
  /** Additional classes for the selected-option check icon. */
  checkIconClassName?: string;
  /** Inline styles for the selected-option check icon. */
  checkIconStyle?: React.CSSProperties;

  /** Inline styles for the root container. */
  style?: React.CSSProperties;
  /** Inline styles for the trigger button. */
  triggerStyle?: React.CSSProperties;
  /** Inline styles for the dropdown panel. */
  dropdownStyle?: React.CSSProperties;
  /** Inline styles for each option item. */
  itemStyle?: React.CSSProperties;
}

const SelectBase = forwardRef<HTMLDivElement, SelectProps>((props, ref) => {
  const {
    label,
    "aria-label": ariaLabel,
    name,
    value,
    defaultValue,
    onValueChange,
    options = [],
    placeholder = "Select...",
    required,
    disabled,
    error,
    success,
    helperText,
    multiple = false,
    showDescription = false,
    showCheckIcon = false,

    labelIcon: LabelIcon,
    prefixIcon: PrefixIcon,
    dropdownIcon: DropdownIcon = ChevronDown,

    searchClassName,
    searchStyle,
    searchPlaceholder,
    searchable = false,

    size = "md",
    maxDropdownHeight = "240px",

    className,
    containerClassName,
    labelClassName,
    triggerClassName,
    valueClassName,
    dropdownClassName,
    itemClassName,
    iconClassName,
    helperClassName,
    labelIconClassName,
    searchWrapperClassName,
    emptyClassName,
    itemLabelClassName,
    itemDescriptionClassName,

    itemIconClassName,
    itemIconStyle,

    checkIconClassName,
    checkIconStyle,

    style,
    triggerStyle,
    dropdownStyle,
    itemStyle,
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => containerRef.current!);
  const generatedHelperTextId = useId();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [currentValue, setCurrentValue] = useControllableState<
    string | string[] | undefined
  >({
    value,
    defaultValue,
    onChange: (next) => onValueChange?.(next!, name),
  });
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const triggerRef = useRef<HTMLButtonElement>(null);
  useFormReset(triggerRef, () => {
    if (value === undefined) setCurrentValue(defaultValue);
  });
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Size configuration. `triggerWithPrefix` has to reserve exactly
  // inset + icon width + gap, so it is defined per size alongside the icon it
  // makes room for rather than as one fixed `pl-9` for every size.
  const sizeConfig = {
    xs: {
      trigger: "px-2 py-1 text-[11px]",
      triggerWithPrefix: "pl-6 pr-2 py-1 text-[11px]",
      prefixInset: "left-2",
      item: "px-2 py-1 text-[11px]",
      icon: "w-3 h-3",
      checkIcon: "w-3 h-3",
      search: "px-2 py-1 text-[11px]",
      empty: "px-2 py-1 text-[11px]",
      labelText: "text-[10px]",
    },
    sm: {
      trigger: "px-2.5 py-1.5 text-xs",
      triggerWithPrefix: "pl-7 pr-2.5 py-1.5 text-xs",
      prefixInset: "left-2",
      item: "px-2.5 py-1.5 text-xs",
      icon: "w-3 h-3",
      checkIcon: "w-3 h-3",
      search: "px-2 py-1 text-xs",
      empty: "px-2.5 py-1.5 text-xs",
      labelText: "text-[13px]",
    },
    md: {
      trigger: "px-3 py-2 text-sm",
      triggerWithPrefix: "pl-9 pr-3 py-2 text-sm",
      prefixInset: "left-3",
      item: "px-3 py-2 text-sm",
      icon: "w-4 h-4",
      checkIcon: "w-4 h-4",
      search: "px-2 py-1.5 text-sm",
      empty: "px-3 py-2 text-sm",
      labelText: "text-[13px]",
    },
    lg: {
      trigger: "px-4 py-3 text-base",
      triggerWithPrefix: "pl-11 pr-4 py-3 text-base",
      prefixInset: "left-3.5",
      item: "px-4 py-3 text-base",
      icon: "w-5 h-5",
      checkIcon: "w-5 h-5",
      search: "px-2.5 py-2 text-base",
      empty: "px-4 py-3 text-base",
      labelText: "text-[13px]",
    },
  } as const;

  // Rebuilt every render if left inline, which re-fires the effects below that
  // depend on it — including the one that calls trigger.focus().
  const selectedValues: string[] = useMemo(
    () =>
      Array.isArray(currentValue)
        ? currentValue
        : currentValue == null || (multiple && currentValue === "")
          ? []
          : [currentValue],
    [multiple, currentValue],
  );

  const filteredOptions = useMemo(
    () =>
      options.filter((opt) =>
        opt.label.toLowerCase().includes(search.toLowerCase()),
      ),
    [options, search],
  );

  const coords = useAnchoredPanel(open, triggerRef, panelRef);

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    setSearch("");
    setFocusedIndex(-1);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  useEscapeLayer(open, () => close(true));
  const onMouseDownCapture = useOutsidePress(open, () => close(false));

  useEffect(() => {
    if (!open) return;

    const selectedIndex = filteredOptions.findIndex((opt) =>
      selectedValues.includes(opt.value),
    );

    setFocusedIndex(selectedIndex >= 0 ? selectedIndex : 0);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    if (filteredOptions.length === 0) {
      setFocusedIndex(-1);
      return;
    }

    setFocusedIndex((prev) => {
      if (prev < 0) return 0;
      return prev >= filteredOptions.length ? filteredOptions.length - 1 : prev;
    });
  }, [filteredOptions, open]);

  // Keep the highlighted option in view while moving with the keyboard.
  useEffect(() => {
    if (!open || focusedIndex < 0) return;
    listRef.current?.children[focusedIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, focusedIndex]);

  // NOTE: a third effect used to live here that called triggerRef.focus() with
  // `selectedValues` in its deps. Because that array was rebuilt every render,
  // the effect re-ran on every render while open and continuously yanked focus
  // out of the search box, making `searchable` impossible to type in. The two
  // effects above already cover setting and clamping focusedIndex.

  // Move real focus into the search box when the menu opens, so typing works.
  useEffect(() => {
    if (!open || !searchable) return;
    const id = requestAnimationFrame(() => searchRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open, searchable]);

  const handleSelect = useCallback(
    (opt: SelectOption, e: React.MouseEvent) => {
      if (disabled) return;

      opt.onClick?.(opt, e);

      let newValue: string | string[];

      if (multiple) {
        const exists = selectedValues.includes(opt.value);
        newValue = exists
          ? selectedValues.filter((v) => v !== opt.value)
          : [...selectedValues, opt.value];
      } else {
        newValue = opt.value;
        close(true);
      }

      setCurrentValue(newValue);
    },
    [disabled, selectedValues, multiple, setCurrentValue, close],
  );

  const handleKeyDown = useCallback(
    // Shared by the trigger button and the search input.
    (e: React.KeyboardEvent<HTMLButtonElement | HTMLInputElement>) => {
      if (isComposing(e)) return;
      if (!open) {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
          e.preventDefault();
          if (!disabled) {
            setOpen(true);
            setFocusedIndex(0);
          }
        }
        return;
      }

      // The menu is portaled to the end of <body>, so Tab from the search box
      // must continue from the trigger to keep the page's tab order.
      if (e.key === "Tab") {
        close(true);
        return;
      }

      // In the search box Space is a character, not "pick this option".
      if (e.key === " " && e.target !== triggerRef.current) return;

      // Handle navigation when dropdown is open
      if (filteredOptions.length === 0) return;

      switch (e.key) {
        case "Enter":
        case " ":
          e.preventDefault();
          // A real click, so `option.onClick` gets the mouse event it expects.
          (listRef.current?.children[focusedIndex] as HTMLElement | undefined)?.click();
          break;
        case "ArrowDown":
          e.preventDefault();
          setFocusedIndex((prev) =>
            prev < filteredOptions.length - 1 ? prev + 1 : prev,
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setFocusedIndex((prev) => (prev > 0 ? prev - 1 : prev));
          break;
        case "Home":
          e.preventDefault();
          setFocusedIndex(0);
          break;
        case "End":
          e.preventDefault();
          setFocusedIndex(filteredOptions.length - 1);
          break;
        case "PageUp":
          e.preventDefault();
          setFocusedIndex((prev) => Math.max(0, prev - 5));
          break;
        case "PageDown":
          e.preventDefault();
          setFocusedIndex((prev) =>
            Math.min(filteredOptions.length - 1, prev + 5),
          );
          break;
      }
    },
    [open, disabled, focusedIndex, filteredOptions, close],
  );

  const selectedLabels = useMemo(
    () =>
      options
        .filter((o) => selectedValues.includes(o.value))
        .map((o) => o.label),
    [options, selectedValues],
  );

  const hasError = Boolean(error);
  const hasValue = selectedLabels.length > 0;
  // Derived from useId, never from `name` — two <Select name="country" /> on one
  // page would otherwise emit duplicate DOM ids.
  const helperTextId =
    helperText || error ? `${generatedHelperTextId}-description` : undefined;
  const triggerId = `${generatedHelperTextId}-trigger`;
  const labelId = `${generatedHelperTextId}-label`;
  const menuId = `${generatedHelperTextId}-menu`;
  const optionId = (index: number) => `${menuId}-option-${index}`;
  const activeOptionId =
    open && focusedIndex >= 0 ? optionId(focusedIndex) : undefined;

  const dropdownListStyle = useMemo(() => {
    if (typeof maxDropdownHeight === "number") {
      return { maxHeight: `${maxDropdownHeight}px` };
    }
    return { maxHeight: maxDropdownHeight };
  }, [maxDropdownHeight]);

  const menu = (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          initial={{
            opacity: 0,
            y: coords?.side === "top" ? 6 : -6,
            scale: 0.98,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: coords?.side === "top" ? 6 : -6,
            scale: 0.98,
          }}
          transition={{ duration: 0.12 }}
          className={cn(
            "fixed z-[9999] flex flex-col rounded-lg p-[5px] overflow-hidden",
            "bg-background border border-border",
            !coords && "invisible",
            dropdownClassName,
          )}
          style={{
            top: coords?.top ?? 0,
            left: coords?.left ?? 0,
            width: coords?.anchorWidth,
            maxHeight: coords?.maxHeight,
            ...dropdownStyle,
          }}
        >
          {searchable && (
            <div className={cn("p-2 border-b border-border", searchWrapperClassName)}>
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setFocusedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder || "Search..."}
                aria-label={searchPlaceholder || "Search options"}
                aria-controls={menuId}
                aria-activedescendant={activeOptionId}
                className={cn(
                  "w-full rounded-md outline-none",
                  `bg-background border ${controlBorder} text-foreground`,
                  "focus-visible:ring-2 focus-visible:ring-ring",
                  sizeConfig[size].search,
                  searchClassName,
                )}
                style={searchStyle}
              />
            </div>
          )}

          <ul
            ref={listRef}
            id={menuId}
            role="listbox"
            aria-multiselectable={multiple || undefined}
            aria-labelledby={label ? labelId : undefined}
            aria-label={label ? undefined : (ariaLabel ?? "Options")}
            className="min-h-0 overflow-y-auto"
            style={dropdownListStyle}
          >
            {filteredOptions.length === 0 ? (
              <li
                role="option"
                aria-disabled
                aria-selected={false}
                className={cn(
                  "text-muted-foreground text-center",
                  sizeConfig[size].empty,
                  emptyClassName,
                )}
              >
                No options available
              </li>
            ) : (
              filteredOptions.map((opt, index) => {
                const active = selectedValues.includes(opt.value);

                return (
                  <li
                    key={opt.value}
                    id={optionId(index)}
                    onClick={(e) => handleSelect(opt, e)}
                    onMouseMove={() => setFocusedIndex(index)}
                    role="option"
                    aria-selected={active}
                    className={cn(
                      "flex items-center justify-between rounded-md cursor-pointer transition-all relative",
                      sizeConfig[size].item,
                      itemClassName,
                      index === focusedIndex
                        ? "bg-accent text-accent-foreground"
                        : active && "bg-accent/50",
                    )}
                    style={{
                      ...itemStyle,
                    }}
                  >
                    <div className="flex flex-col truncate">
                      <div className="flex items-center gap-2">
                        {opt.icon && (
                          <span
                            className={cn(
                              sizeConfig[size].icon,
                              itemIconClassName,
                            )}
                            style={itemIconStyle}
                          >
                            {opt.icon}
                          </span>
                        )}

                        <span className={cn("font-medium", itemLabelClassName)}>
                          {opt.label}
                        </span>
                      </div>

                      {showDescription && opt.description && (
                        <span
                          className={cn(
                            "text-xs mt-0.5",
                            index === focusedIndex
                              ? "text-accent-foreground/80"
                              : "text-muted-foreground",
                            itemDescriptionClassName,
                          )}
                        >
                          {opt.description}
                        </span>
                      )}
                    </div>

                    {showCheckIcon && active && (
                      <div>
                        <Check
                          className={cn(
                            sizeConfig[size].checkIcon,
                            toneText.primary,
                            checkIconClassName,
                          )}
                          style={{
                            ...checkIconStyle,
                          }}
                        />
                      </div>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div
      ref={containerRef}
      onMouseDownCapture={onMouseDownCapture}
      className={cn("relative w-full space-y-1.5", className, containerClassName)}
      style={style}
    >
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label
            id={labelId}
            htmlFor={triggerId}
            className={cn(
              "flex items-center gap-1.5 font-medium leading-none text-foreground",
              sizeConfig[size].labelText,
              labelClassName,
            )}
          >
            {LabelIcon && (
              <LabelIcon
                className={cn(sizeConfig[size].icon, "shrink-0", labelIconClassName)}
              />
            )}
            {label}
            {required && <span className={toneText.destructive}>*</span>}
          </label>
        </div>
      )}

      <div className="relative">
        {PrefixIcon && (
          <div
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
              sizeConfig[size].prefixInset,
              iconClassName,
            )}
          >
            <PrefixIcon className={sizeConfig[size].icon} />
          </div>
        )}

        <button
          type="button"
          ref={triggerRef}
          id={triggerId}
          disabled={disabled}
          onClick={(e) => {
            // Safari does not focus a clicked button; the arrow keys need it.
            e.currentTarget.focus();
            if (open) close(false);
            else setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open ? menuId : undefined}
          aria-activedescendant={activeOptionId}
          aria-required={required}
          aria-invalid={hasError}
          aria-describedby={helperTextId}
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : ariaLabel}
          className={cn(
            "w-full flex items-center justify-between gap-1.5",
            "rounded-lg transition-all outline-none",
            `border ${controlBorder} bg-input/30 text-foreground`,
            "hover:bg-accent/10",
            // A ring color with no ring width renders nothing — set both.
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-ring",
            disabled && "opacity-50 cursor-not-allowed",
            hasError &&
              "border-destructive focus-visible:ring-destructive/50",
            success && "border-success focus-visible:ring-success/50",
            PrefixIcon
              ? sizeConfig[size].triggerWithPrefix
              : sizeConfig[size].trigger,
            triggerClassName,
          )}
          style={{
            ...triggerStyle,
          }}
        >
          <span
            className={cn(
              "truncate flex-1 text-left",
              hasValue ? "text-foreground" : "text-muted-foreground",
              valueClassName,
            )}
          >
            {hasValue
              ? multiple
                ? selectedLabels.join(", ")
                : selectedLabels[0]
              : placeholder}
          </span>

          <DropdownIcon
            className={cn(
              "transition-transform text-muted-foreground",
              open && "rotate-180",
              sizeConfig[size].icon,
              iconClassName,
            )}
          />
        </button>

        <FormValue
          name={name}
          value={currentValue ?? (multiple ? [] : "")}
          required={required}
          disabled={disabled}
          onFocus={() => triggerRef.current?.focus()}
        />
        <Portal>{menu}</Portal>
      </div>

      {(helperText || error) && (
        <p
          id={helperTextId}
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
          {typeof error === "string" ? error : helperText}
        </p>
      )}
    </div>
  );
});

/** Props for `<Select>`: `SelectProps`, or `ComboboxProps` with `combobox`. */
export type SelectAllProps =
  | (SelectProps & {
      /** Set to render a Combobox: free-text input with async `loadOptions`, `creatable` and `groupBy` (takes `ComboboxProps`). */
      combobox?: false;
    })
  | (ComboboxProps & { combobox: true });

export const Select = forwardRef<HTMLDivElement, SelectAllProps>((props, ref) => {
  if (props.combobox) {
    const { combobox: _combobox, ...comboboxProps } = props;
    return <Combobox {...comboboxProps} ref={ref} />;
  }
  const { combobox: _combobox, ...selectProps } = props;
  return <SelectBase {...selectProps} ref={ref} />;
});

Select.displayName = "Select";
