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
  /** เพิ่มทุกครั้งที่ update เพื่อรีสตาร์ท progress bar */
  version: number;
};

/* ----------------------------- config ----------------------------- */

const EXIT_MS = 250;

const DEFAULT_DURATION: Record<ToastType, number> = {
  success: 4000,
  info: 4000,
  warning: 5000,
  error: 6000,
  loading: Infinity,
};

const POSITIONS: Record<ToastPosition, { cls: string; x: string; y: string; top: boolean }> = {
  "top-right":     { cls: "top-4 right-4",                         x: "24px",  y: "0px",   top: true },
  "top-left":      { cls: "top-4 left-4",                          x: "-24px", y: "0px",   top: true },
  "top-center":    { cls: "top-4 left-1/2 -translate-x-1/2",       x: "0px",   y: "-16px", top: true },
  "bottom-right":  { cls: "bottom-4 right-4",                      x: "24px",  y: "0px",   top: false },
  "bottom-left":   { cls: "bottom-4 left-4",                       x: "-24px", y: "0px",   top: false },
  "bottom-center": { cls: "bottom-4 left-1/2 -translate-x-1/2",    x: "0px",   y: "16px",  top: false },
};

const VARIANTS: Record<
  ToastType,
  {
    icon: typeof Info;
    card: string;
    iconWrap: string;
    barTrack: string;
    bar: string;
    action: string;
  }
> = {
  success: {
    icon: CircleCheck,
    card: "border-emerald-300/90 bg-gradient-to-br from-white via-white to-emerald-50/60 shadow-xl shadow-emerald-950/10 ring-1 ring-emerald-500/15",
    iconWrap: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-500/20",
    barTrack: "bg-emerald-100/80",
    bar: "bg-emerald-600",
    action: "text-emerald-700 hover:text-emerald-800 focus-visible:ring-emerald-500",
  },
  error: {
    icon: CircleX,
    card: "border-rose-300/90 bg-gradient-to-br from-white via-white to-rose-50/60 shadow-xl shadow-rose-950/10 ring-1 ring-rose-500/15",
    iconWrap: "bg-rose-100 text-rose-700 ring-1 ring-rose-500/20",
    barTrack: "bg-rose-100/80",
    bar: "bg-rose-600",
    action: "text-rose-700 hover:text-rose-800 focus-visible:ring-rose-500",
  },
  warning: {
    icon: TriangleAlert,
    card: "border-amber-300/90 bg-gradient-to-br from-white via-white to-amber-50/70 shadow-xl shadow-amber-950/10 ring-1 ring-amber-500/20",
    iconWrap: "bg-amber-100 text-amber-700 ring-1 ring-amber-500/20",
    barTrack: "bg-amber-100/80",
    bar: "bg-amber-500",
    action: "text-amber-700 hover:text-amber-800 focus-visible:ring-amber-500",
  },
  info: {
    icon: Info,
    card: "border-sky-300/90 bg-gradient-to-br from-white via-white to-sky-50/60 shadow-xl shadow-sky-950/10 ring-1 ring-sky-500/15",
    iconWrap: "bg-sky-100 text-sky-700 ring-1 ring-sky-500/20",
    barTrack: "bg-sky-100/80",
    bar: "bg-sky-600",
    action: "text-sky-700 hover:text-sky-800 focus-visible:ring-sky-500",
  },
  loading: {
    icon: LoaderCircle,
    card: "border-slate-300 bg-gradient-to-br from-white via-white to-slate-100/70 shadow-xl shadow-slate-900/12 ring-1 ring-slate-900/10",
    iconWrap: "bg-slate-200/80 text-slate-700 ring-1 ring-slate-900/10",
    barTrack: "bg-slate-200/80",
    bar: "bg-slate-500",
    action: "text-slate-700 hover:text-slate-900 focus-visible:ring-slate-500",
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
  position = "top-center",
  limit = 5,
}: {
  children: ReactNode;
  position?: ToastPosition;
  /** จำนวน toast สูงสุดที่แสดงพร้อมกัน */
  limit?: number;
}) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  // true เฉพาะฝั่ง client (กัน document ไม่มีตอน SSR โดยไม่ต้อง setState ใน effect)
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);

  // api อ้างอิงคงที่ → component ที่เรียก useToast() ไม่ re-render ตอน toast เปลี่ยน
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
      className="grid transition-[grid-template-rows] duration-[250ms] ease-out motion-reduce:transition-none"
      style={{ gridTemplateRows: leaving ? "0fr" : "1fr" }}
    >
      <div className="min-h-0 overflow-hidden px-2 py-1.5">
        <div
          role={type === "error" ? "alert" : "status"}
          className={`group/toast pointer-events-auto relative overflow-hidden rounded-xl border ${v.card} ${
            leaving ? "animate-toast-out" : "animate-toast-in"
          }`}
        >
          <div className="flex items-start gap-3 p-4 pb-5">
            <div className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${v.iconWrap}`}>
              <Icon key={type} className={`size-5 ${type === "loading" ? "animate-spin" : "animate-toast-icon"}`} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">{title}</p>
              {description && <div className="mt-0.5 text-sm leading-relaxed text-slate-600">{description}</div>}
              {action && (
                <button
                  type="button"
                  onClick={() => {
                    action.onClick();
                    onDismiss(id);
                  }}
                  className={`mt-2 rounded-md text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 ${v.action}`}
                >
                  {action.label}
                </button>
              )}
            </div>

            <button
              type="button"
              aria-label="ปิดการแจ้งเตือน"
              onClick={() => onDismiss(id)}
              className="-mr-1 -mt-1 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <X className="size-4" />
            </button>
          </div>

          {Number.isFinite(duration) && (
            <div className={`absolute inset-x-0 bottom-0 h-1 ${v.barTrack}`}>
              <div
                key={version}
                onAnimationEnd={() => onDismiss(id)}
                className={`h-full origin-left animate-toast-progress group-hover/toast:[animation-play-state:paused] group-focus-within/toast:[animation-play-state:paused] ${v.bar}`}
                style={{ animationDuration: `${duration}ms` }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}