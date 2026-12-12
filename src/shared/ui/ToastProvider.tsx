"use client";

import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { CircleCheck, CircleX, Info, LoaderCircle, TriangleAlert, X } from "lucide-react";

/* ----------------------------- types ----------------------------- */

export type ToastType = "success" | "error" | "warning" | "info" | "loading";

export type ToastPosition =
  | "top-right"
  | "top-center"
  | "top-left"
  | "bottom-right"
  | "bottom-center"
  | "bottom-left";

export type ToastAction = { label: string; onClick: () => void };

export type ToastOptions = {
  /** ใส่ id เองเพื่อกัน toast ซ้ำ (id เดิมจะถูกแทนที่) */
  id?: string;
  description?: ReactNode;
  /** มิลลิวินาที, Infinity = ไม่ปิดเอง */
  duration?: number;
  action?: ToastAction;
};

type ToastPatch = {
  type?: ToastType;
  title?: ReactNode;
  description?: ReactNode;
  duration?: number;
  action?: ToastAction;
};

type PromiseMessages<T> = {
  loading: ReactNode;
  success: ReactNode | ((data: T) => ReactNode);
  error: ReactNode | ((error: unknown) => ReactNode);
};

type Show = (title: ReactNode, options?: ToastOptions) => string;

export type ToastApi = Show & {
  success: Show;
  error: Show;
  warning: Show;
  info: Show;
  loading: Show;
  promise: <T>(promise: Promise<T>, messages: PromiseMessages<T>, options?: ToastOptions) => Promise<T>;
  update: (id: string, patch: ToastPatch) => void;
  /** ไม่ใส่ id = ปิดทั้งหมด */
  dismiss: (id?: string) => void;
};

type ToastItem = {
  id: string;
  type: ToastType;
  title: ReactNode;
  description?: ReactNode;
  duration: number;
  action?: ToastAction;
  leaving: boolean;
  version: number;
};

/* ----------------------------- config ----------------------------- */

const EXIT_MS = 220;

const DEFAULT_DURATION: Record<ToastType, number> = {
  success: 3500,
  info: 4000,
  warning: 4500,
  error: 5500,
  loading: Infinity,
};

const POSITIONS: Record<ToastPosition, { cls: string; x: string; y: string; top: boolean }> = {
  "top-right":     { cls: "top-4 right-4",                         x: "20px",  y: "0px",   top: true },
  "top-left":      { cls: "top-4 left-4",                          x: "-20px", y: "0px",   top: true },
  "top-center":    { cls: "top-4 left-1/2 -translate-x-1/2",       x: "0px",   y: "-12px", top: true },
  "bottom-right":  { cls: "bottom-4 right-4",                      x: "20px",  y: "0px",   top: false },
  "bottom-left":   { cls: "bottom-4 left-4",                       x: "-20px", y: "0px",   top: false },
  "bottom-center": { cls: "bottom-4 left-1/2 -translate-x-1/2",    x: "0px",   y: "12px",  top: false },
};

const VARIANTS: Record<
  ToastType,
  {
    icon: typeof Info;
    card: string;
    iconWrap: string;
    action: string;
  }
> = {
  success: {
    icon: CircleCheck,
    card: "border-slate-200 border-l-4 border-l-emerald-600 bg-white shadow-sm",
    iconWrap: "bg-emerald-50 text-emerald-600",
    action: "text-blue-600 hover:text-blue-700 focus-visible:ring-blue-500",
  },
  error: {
    icon: CircleX,
    card: "border-slate-200 border-l-4 border-l-rose-600 bg-white shadow-sm",
    iconWrap: "bg-rose-50 text-rose-600",
    action: "text-rose-600 hover:text-rose-700 focus-visible:ring-rose-500",
  },
  warning: {
    icon: TriangleAlert,
    card: "border-slate-200 border-l-4 border-l-amber-500 bg-white shadow-sm",
    iconWrap: "bg-amber-50 text-amber-600",
    action: "text-amber-700 hover:text-amber-800 focus-visible:ring-amber-500",
  },
  info: {
    icon: Info,
    card: "border-slate-200 border-l-4 border-l-blue-600 bg-white shadow-sm",
    iconWrap: "bg-blue-50 text-blue-600",
    action: "text-blue-600 hover:text-blue-700 focus-visible:ring-blue-500",
  },
  loading: {
    icon: LoaderCircle,
    card: "border-slate-200 border-l-4 border-l-slate-400 bg-white shadow-sm",
    iconWrap: "bg-slate-100 text-slate-600",
    action: "text-blue-600 hover:text-blue-700 focus-visible:ring-blue-500",
  },
};

/* ----------------------------- context ----------------------------- */

const ToastContext = createContext<ToastApi | null>(null);

const subscribeNoop = () => () => {};

function resolveMsg<A>(value: ReactNode | ((arg: A) => ReactNode), arg: A): ReactNode {
  return typeof value === "function" ? value(arg) : value;
}

export function ToastProvider({
  children,
  position = "top-right",
  limit = 4,
}: {
  children: ReactNode;
  position?: ToastPosition;
  /** จำนวน toast สูงสุดที่แสดงพร้อมกัน */
  limit?: number;
}) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);

  const api = useMemo<ToastApi>(() => {
    function dismiss(id?: string) {
      const match = (t: ToastItem) => id === undefined || t.id === id;
      setToasts((prev) => prev.map((t) => (match(t) && !t.leaving ? { ...t, leaving: true } : t)));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => !(t.leaving && match(t))));
      }, EXIT_MS);
    }

    function show(type: ToastType, title: ReactNode, options: ToastOptions = {}) {
      const id = options.id ?? `toast-${++counter.current}`;
      const item: ToastItem = {
        id,
        type,
        title,
        description: options.description,
        duration: options.duration ?? DEFAULT_DURATION[type],
        action: options.action,
        leaving: false,
        version: 0,
      };
      setToasts((prev) => {
        const next = prev.some((t) => t.id === id)
          ? prev.map((t) => (t.id === id ? { ...item, version: t.version + 1 } : t))
          : [...prev, item];
        return next.slice(-limit);
      });
      return id;
    }

    function update(id: string, patch: ToastPatch) {
      setToasts((prev) =>
        prev.map((t) =>
          t.id !== id
            ? t
            : {
                ...t,
                ...patch,
                duration: patch.duration ?? (patch.type ? DEFAULT_DURATION[patch.type] : t.duration),
                version: t.version + 1,
              },
        ),
      );
    }

    function promise<T>(p: Promise<T>, messages: PromiseMessages<T>, options?: ToastOptions) {
      const id = show("loading", messages.loading, options);
      p.then(
        (data) =>
          update(id, { type: "success", title: resolveMsg(messages.success, data), description: undefined }),
        (err) =>
          update(id, { type: "error", title: resolveMsg(messages.error, err), description: undefined }),
      );
      return p;
    }

    const base: Show = (title, options) => show("info", title, options);

    return Object.assign(base, {
      success: ((t, o) => show("success", t, o)) as Show,
      error: ((t, o) => show("error", t, o)) as Show,
      warning: ((t, o) => show("warning", t, o)) as Show,
      info: ((t, o) => show("info", t, o)) as Show,
      loading: ((t, o) => show("loading", t, o)) as Show,
      promise,
      update,
      dismiss,
    });
  }, [limit]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {mounted &&
        createPortal(
          <ToastViewport toasts={toasts} position={position} onDismiss={api.dismiss} />,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast ต้องใช้ภายใน <ToastProvider>");
  return ctx;
}

/* ----------------------------- UI ----------------------------- */

function ToastViewport({
  toasts,
  position,
  onDismiss,
}: {
  toasts: ToastItem[];
  position: ToastPosition;
  onDismiss: (id?: string) => void;
}) {
  const pos = POSITIONS[position];

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className={`pointer-events-none fixed z-[110] flex w-[calc(100vw-1.5rem)] max-w-sm ${pos.cls} ${
        pos.top ? "flex-col-reverse" : "flex-col"
      }`}
      style={{ "--toast-x": pos.x, "--toast-y": pos.y } as CSSProperties}
    >
      {toasts.map((t) => (
        <ToastCard key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id?: string) => void }) {
  const { id, type, title, description, duration, action, leaving, version } = toast;
  const v = VARIANTS[type];
  const Icon = v.icon;

  return (
    <div
      className="grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none"
      style={{ gridTemplateRows: leaving ? "0fr" : "1fr" }}
    >
      <div className="min-h-0 overflow-hidden px-1.5 py-1">
        <div
          role={type === "error" ? "alert" : "status"}
          className={`group/toast pointer-events-auto relative rounded-lg border ${v.card} ${
            leaving ? "animate-toast-out" : "animate-toast-in"
          }`}
        >
          <div className="flex items-start gap-2.5 px-3.5 py-3">
            <div className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md ${v.iconWrap}`}>
              <Icon
                key={type}
                className={`size-4 ${type === "loading" ? "animate-spin" : "animate-toast-icon"}`}
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-900">{title}</p>
              {description && (
                <div className="mt-0.5 text-xs leading-relaxed text-slate-500">{description}</div>
              )}
              {action && (
                <button
                  type="button"
                  onClick={() => {
                    action.onClick();
                    onDismiss(id);
                  }}
                  className={`mt-1.5 rounded text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 ${v.action}`}
                >
                  {action.label}
                </button>
              )}
            </div>

            <button
              type="button"
              aria-label="ปิดการแจ้งเตือน"
              onClick={() => onDismiss(id)}
              className="-mr-1 -mt-0.5 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
            >
              <X className="size-3.5" />
            </button>
          </div>

          {Number.isFinite(duration) && (
            <span
              key={version}
              onAnimationEnd={() => onDismiss(id)}
              className="sr-only animate-toast-progress"
              style={{ animationDuration: `${duration}ms` }}
            />
          )}
        </div>
      </div>
    </div>
  );
}