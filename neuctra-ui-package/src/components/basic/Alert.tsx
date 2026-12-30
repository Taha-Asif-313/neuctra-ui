"use client";

import React, {
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  X,
  Info,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { cn } from "../../lib/cn";
import { toneText } from "../../lib/tone";

export type AlertType = "success" | "error" | "warning" | "info" | "loading";
export type ToastVariant = "soft" | "light" | "dark";
export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface Toast {
  /** Unique id for this toast; pass the same id back into `toast()` to update it in place. */
  id: string;
  /** Bold headline shown above the description. */
  title?: string;
  /** Body text; also what a plain string passed to `toast()` becomes. */
  description?: string;
  /** Status that drives the default icon and color. */
  type?: AlertType;
  /** Surface emphasis: neutral card, tinted, or solid status background. */
  variant?: ToastVariant;
  /** Auto-dismiss delay in ms, 4000 by default, paused while hovered or focused; `0` (or omitted for `loading`) persists until dismissed. */
  duration?: number;
  /** Overrides the default type icon (success/error/etc). Pass any node, or `null` to render no icon at all. */
  icon?: ReactNode;

  /** Additional classes for the toast's root card. */
  className?: string;
  /** Inline styles for the toast's root card. */
  style?: React.CSSProperties;

  /** Styles the title text. */
  titleClassName?: string;
  /** Styles the description text. */
  descriptionClassName?: string;
  /** Styles the leading status icon. */
  iconClassName?: string;
  /** Styles the wrapper around title + description. */
  contentClassName?: string;
  /** Styles the dismiss (close) button. */
  closeButtonClassName?: string;
}

export interface ToastContextProps {
  /** The same global `toast` function returned by the standalone `toast` import. */
  toast: ToastFunction;
  /** Dismisses one toast by id, or every toast when called with no id. */
  dismiss: (id?: string) => void;
}

type ToastInput = Omit<Toast, "id"> & Partial<Pick<Toast, "id">>;

export type ToastFunction = {
  /** Returns the toast's id, so it can be updated (pass the same `id` back in) or dismissed later. */
  (input: ToastInput | string): string;
  /** Shows a success-styled toast with `message` as the title. */
  success: (message: string, options?: Partial<Toast>) => string;
  /** Shows an error-styled toast with `message` as the title. */
  error: (message: string, options?: Partial<Toast>) => string;
  /** Shows a warning-styled toast with `message` as the title. */
  warning: (message: string, options?: Partial<Toast>) => string;
  /** Shows an info-styled toast with `message` as the title. */
  info: (message: string, options?: Partial<Toast>) => string;
  /** Persists until dismissed or replaced — pair with `.promise()` or dismiss it manually once the async work finishes. */
  loading: (message: string, options?: Partial<Toast>) => string;
  /**
   * Shows a loading toast, then morphs it in place into a success or error
   * toast once `promise` settles — the react-hot-toast async pattern.
   * `options.duration` counts from then on.
   */
  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: unknown) => string);
    },
    options?: Partial<Toast>,
  ) => Promise<T>;
  /** Dismisses one toast by id, or every toast when called with no id. */
  dismiss: (id?: string) => void;
};

/* -------------------------------------------------------------------------- */
/* 🌍 Global toast store                                                     */
/*                                                                            */
/* Toasts are NOT React context state — they live in a module-level store,   */
/* the same architecture react-hot-toast uses. That's what makes `toast()`   */
/* callable from anywhere (event handlers, API clients, utils outside any    */
/* component) instead of only from inside a component that called a hook.   */
/* `<ToastProvider>` just subscribes to this store and renders what's in it. */
/* -------------------------------------------------------------------------- */

type Listener = (toasts: Toast[]) => void;

class ToastStore {
  private toasts: Toast[] = [];
  private listeners = new Set<Listener>();
  // `handle` is unset while the pointer or focus is on the toast.
  private timers = new Map<
    string,
    { handle?: ReturnType<typeof setTimeout>; left: number; startedAt: number }
  >();
  private held = new Set<string>();
  private counter = 0;
  private maxToasts = 5;

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    listener(this.toasts);
    return () => {
      this.listeners.delete(listener);
    };
  };

  setMaxToasts(max: number) {
    this.maxToasts = max;
  }

  private emit() {
    this.listeners.forEach((listener) => listener(this.toasts));
  }

  private clearTimer(id: string) {
    clearTimeout(this.timers.get(id)?.handle);
    this.timers.delete(id);
  }

  private startTimer(id: string, left: number) {
    this.timers.set(id, {
      left,
      startedAt: Date.now(),
      handle: this.held.has(id) ? undefined : setTimeout(() => this.dismiss(id), left),
    });
  }

  /** Stops the countdown of a toast while somebody is reading or using it. */
  hold = (id: string, held: boolean) => {
    if (held === this.held.has(id)) return;
    const timer = this.timers.get(id);
    if (held) this.held.add(id);
    else this.held.delete(id);
    if (!timer) return;
    clearTimeout(timer.handle);
    this.startTimer(id, held ? timer.left - (Date.now() - timer.startedAt) : timer.left);
  };

  dismiss = (id?: string) => {
    if (id) {
      this.clearTimer(id);
      this.held.delete(id);
      this.toasts = this.toasts.filter((t) => t.id !== id);
    } else {
      this.timers.forEach(({ handle }) => clearTimeout(handle));
      this.timers.clear();
      this.held.clear();
      this.toasts = [];
    }
    this.emit();
  };

  create(options: ToastInput) {
    // A supplied id lets a caller update a toast in place (e.g. loading -> success),
    // matching the same toast's position in the stack instead of appending a new one.
    const id = options.id ?? `toast-${++this.counter}`;
    this.clearTimer(id);

    const toastData: Toast = {
      ...options,
      id,
      type: options.type ?? "info",
      variant: options.variant ?? "light",
      duration: options.duration ?? (options.type === "loading" ? 0 : 4000),
    };

    const existingIndex = this.toasts.findIndex((t) => t.id === id);
    if (existingIndex >= 0) {
      const next = [...this.toasts];
      next[existingIndex] = toastData;
      this.toasts = next;
    } else {
      const next = [...this.toasts, toastData];
      // Cap the stack so a loop or a repeated click can't push toasts off-screen indefinitely.
      this.toasts =
        next.length > this.maxToasts ? next.slice(next.length - this.maxToasts) : next;
    }

    if (toastData.duration && toastData.duration > 0) {
      this.startTimer(id, toastData.duration);
    }

    this.emit();
    return id;
  }
}

const store = new ToastStore();

const base = ((input: ToastInput | string) => {
  if (typeof input === "string") {
    return store.create({ description: input });
  }
  return store.create(input);
}) as ToastFunction;

base.success = (message, options) =>
  store.create({ title: message, type: "success", ...options });

base.error = (message, options) =>
  store.create({ title: message, type: "error", ...options });

base.warning = (message, options) =>
  store.create({ title: message, type: "warning", ...options });

base.info = (message, options) =>
  store.create({ title: message, type: "info", ...options });

base.loading = (message, options) =>
  store.create({ title: message, type: "loading", ...options });

base.dismiss = (id) => store.dismiss(id);

base.promise = (promise, messages, options) => {
  const id = store.create({
    title: messages.loading,
    type: "loading",
    ...options,
    duration: 0,
  });

  const result = promise.then(
    (data) => {
      const resolved =
        typeof messages.success === "function" ? messages.success(data) : messages.success;
      store.create({ id, title: resolved, type: "success", ...options });
      return data;
    },
    (error) => {
      const resolved =
        typeof messages.error === "function" ? messages.error(error) : messages.error;
      store.create({ id, title: resolved, type: "error", ...options });
      throw error;
    },
  );
  // The toast reports the failure, so callers don't have to catch it as well.
  result.catch(() => {});
  return result;
};

/** Standalone toast trigger — import and call from anywhere, no hook or provider lookup required. */
export const toast: ToastFunction = base;

/**
 * Kept for consumers who prefer a hook — returns the exact same global
 * `toast`/`dismiss`, so mixing `useToast()` and the standalone `toast` import
 * in the same app is always in sync. No longer throws if called without a
 * mounted `<ToastProvider>` (matches react-hot-toast: toasts just won't be
 * visible until a provider is rendered somewhere in the tree).
 */
export const useToast = (): ToastContextProps =>
  useMemo(() => ({ toast, dismiss: store.dismiss }), []);

export interface ToastProviderProps {
  /** The app tree to render; the toast viewport is mounted alongside it. */
  children: ReactNode;
  /** Maximum toasts kept on screen at once. Oldest are dropped first. */
  maxToasts?: number;
  /** Customize the fixed toast viewport that hosts all toasts. */
  containerClassName?: string;
  /** Corner (or edge-center) the toast stack anchors to. */
  position?: ToastPosition;
}

// w-max: `left-1/2` leaves only half of the screen to size itself in.
const CENTER = "sm:right-auto sm:left-1/2 sm:w-max sm:-translate-x-1/2 items-center";

// Phones: the full width (`inset-x-4` below).
const POSITION_CLASSES: Record<ToastPosition, string> = {
  "top-left": "top-4 sm:top-6 sm:right-auto sm:left-6 items-start",
  "top-center": `top-4 sm:top-6 ${CENTER}`,
  "top-right": "top-4 sm:top-6 sm:left-auto sm:right-6 items-end",
  "bottom-left": "bottom-4 sm:bottom-6 sm:right-auto sm:left-6 items-start",
  "bottom-center": `bottom-4 sm:bottom-6 ${CENTER}`,
  "bottom-right": "bottom-4 sm:bottom-6 sm:left-auto sm:right-6 items-end",
};

/**
 * Renders the toast viewport for the whole app. Mount this ONCE near your
 * root — every `toast()` call (standalone import or `useToast()`) renders
 * into whichever `<ToastProvider>` is mounted, the same way there should
 * only be one `<Toaster />` in a react-hot-toast app.
 */
export const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  maxToasts = 5,
  containerClassName,
  position = "bottom-right",
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    store.setMaxToasts(maxToasts);
  }, [maxToasts]);

  useEffect(() => store.subscribe(setToasts), []);

  return (
    <>
      {children}
      <div
        // The container is the live region, established up-front — role="alert"
        // on a node inserted at the same moment is frequently missed by
        // screen readers. The toasts themselves have no live role, as nested live
        // regions are read twice. Errors interrupt; everything else waits for a pause.
        role="region"
        aria-label="Notifications"
        aria-live={toasts.some((t) => t.type === "error") ? "assertive" : "polite"}
        className={cn(
          "pointer-events-none fixed inset-x-4 z-60 flex max-w-[calc(100vw-2rem)] flex-col gap-2",
          POSITION_CLASSES[position],
          containerClassName,
        )}
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onClose={() => store.dismiss(t.id)} />
        ))}
      </div>
    </>
  );
};

/*
 * All colors come from the theme's status tokens (--success / --destructive /
 * --warning / --info + their foregrounds), so toasts follow whatever palette
 * the consumer defines — in BOTH modes, with no dark: overrides needed: the
 * token values themselves change when .dark is active.
 *
 *   light → the default: a clean neutral card (like react-hot-toast) — only
 *           the icon carries the status color, title/description stay neutral
 *   soft  → tinted translucent surface, for when the whole toast should read
 *           as "this status" at a glance
 *   dark  → solid status surface, for high-emphasis alerts
 */
const variantStyles = {
  light: {
    success: { bg: "bg-popover", border: "border-border", text: "text-popover-foreground", icon: "text-success" },
    error: { bg: "bg-popover", border: "border-border", text: "text-popover-foreground", icon: "text-destructive" },
    warning: { bg: "bg-popover", border: "border-border", text: "text-popover-foreground", icon: "text-warning" },
    info: { bg: "bg-popover", border: "border-border", text: "text-popover-foreground", icon: "text-info" },
    loading: { bg: "bg-popover", border: "border-border", text: "text-popover-foreground", icon: "text-muted-foreground" },
  },

  soft: {
    success: { bg: "bg-success/10", border: "border-success/30", text: toneText.success, icon: "text-success" },
    error: { bg: "bg-destructive/10", border: "border-destructive/30", text: toneText.destructive, icon: "text-destructive" },
    warning: { bg: "bg-warning/10", border: "border-warning/30", text: toneText.warning, icon: "text-warning" },
    info: { bg: "bg-info/10", border: "border-info/30", text: toneText.info, icon: "text-info" },
    loading: { bg: "bg-muted", border: "border-border", text: "text-foreground", icon: "text-muted-foreground" },
  },

  dark: {
    success: { bg: "bg-success text-success-foreground", border: "border-success", text: "text-success-foreground", icon: "text-success-foreground" },
    error: { bg: "bg-destructive text-destructive-foreground", border: "border-destructive", text: "text-destructive-foreground", icon: "text-destructive-foreground" },
    warning: { bg: "bg-warning text-warning-foreground", border: "border-warning", text: "text-warning-foreground", icon: "text-warning-foreground" },
    info: { bg: "bg-info text-info-foreground", border: "border-info", text: "text-info-foreground", icon: "text-info-foreground" },
    loading: { bg: "bg-muted text-foreground", border: "border-border", text: "text-foreground", icon: "text-muted-foreground" },
  },
};

const IconMap = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  loading: Loader2,
};

const ToastItem: React.FC<{ toast: Toast; onClose: () => void }> = ({
  toast: t,
  onClose,
}) => {
  const {
    title,
    description,
    type = "info",
    variant = "light",
    icon,
    className,
    style,
    titleClassName,
    descriptionClassName,
    iconClassName,
    contentClassName,
    closeButtonClassName,
  } = t;

  // Guard the double lookup — an unexpected variant/type used to throw
  // "Cannot read properties of undefined" and take down the provider subtree.
  const config = variantStyles[variant]?.[type] ?? variantStyles.light.info;

  const DefaultIcon = IconMap[type] ?? Info;

  const using = useRef({ pointer: false, focus: false });
  const hold = (change: Partial<typeof using.current>) => {
    const { pointer, focus } = Object.assign(using.current, change);
    store.hold(t.id, pointer || focus);
  };

  return (
    <div
      className={cn(
        "group pointer-events-auto relative flex w-full sm:min-w-[200px] sm:max-w-sm md:max-w-md lg:max-w-lg items-start gap-2 rounded-xl",
        "border p-4 pr-10",
        config.border,
        config.bg,
        "shadow-md dark:shadow-black/40",
        "transition-shadow duration-300 ease-out",
        // Only one animation-name class — `fade-in` and
        // `slide-in-from-right-full` have the same specificity, so the later
        // one in the stylesheet won and the slide never played.
        "animate-in slide-in-from-right-full",
        // hover:scale on a stacked flex column made toasts overlap their
        // neighbours; a shadow change reads as interactive without reflowing.
        "hover:shadow-lg",
        className,
      )}
      style={style}
      onMouseEnter={() => hold({ pointer: true })}
      onMouseLeave={() => hold({ pointer: false })}
      onFocus={() => hold({ focus: true })}
      onBlur={() => hold({ focus: false })}
    >
      {icon !== undefined ? (
        icon !== null && (
          <span
            aria-hidden="true"
            className={cn("inline-flex h-5 w-5 shrink-0 items-center justify-center", config.icon, iconClassName)}
          >
            {icon}
          </span>
        )
      ) : (
        <DefaultIcon
          aria-hidden="true"
          className={cn("h-5 w-5 shrink-0", config.icon, type === "loading" && "animate-spin", iconClassName)}
        />
      )}

      <div className={cn("min-w-0 flex-1 break-words", contentClassName)}>
        {title && (
          <div className={cn("text-sm font-medium", config.text, titleClassName)}>
            {title}
          </div>
        )}

        {description && (
          <div
            className={cn(
              "text-sm",
              // Muted grey is unreadable on a solid status colour, and too light on a tint.
              variant === "dark" ? config.text : variant === "soft" ? "text-secondary" : "text-muted-foreground",
              descriptionClassName,
            )}
          >
            {description}
          </div>
        )}
      </div>

      {/* The container already reserved pr-10 for this button, but it was
          never rendered — leaving a dead gutter and no way to dismiss by
          pointer. */}
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onClose}
        className={cn(
          // text-current: inherits the toast's own text color, so the button
          // stays readable on soft, card and solid status surfaces alike.
          "absolute right-2 top-2 rounded-md p-1.5 transition-opacity",
          "text-current opacity-60 hover:opacity-100",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          closeButtonClassName,
        )}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
};

export default ToastItem;
