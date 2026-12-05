"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Info, Trash2 } from "lucide-react";

type Variant = "danger" | "warning" | "info" | "success";

export type ConfirmOptions = {
  title: string;
  description?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: Variant;
  /** ซ่อนปุ่มยกเลิก (ใช้เป็น alert) */
  hideCancel?: boolean;
};

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

const EXIT_MS = 250;

const VARIANTS: Record<
  Variant,
  {
    icon: typeof Info;
    card: string;
    iconWrap: string;
    button: string;
    outerRing: string;
  }
> = {
  danger: {
    icon: Trash2,
    card: "border-rose-300/90 bg-gradient-to-br from-white via-white to-rose-50/60 shadow-xl shadow-rose-950/10",
    iconWrap: "bg-rose-100 text-rose-700 ring-1 ring-rose-500/20",
    button: "bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500 text-white",
    outerRing: "ring-rose-500/15",
  },
  warning: {
    icon: AlertTriangle,
    card: "border-amber-300/90 bg-gradient-to-br from-white via-white to-amber-50/70 shadow-xl shadow-amber-950/10",
    iconWrap: "bg-amber-100 text-amber-700 ring-1 ring-amber-500/20",
    button: "bg-amber-500 hover:bg-amber-600 focus-visible:ring-amber-500 text-slate-950 font-semibold",
    outerRing: "ring-amber-500/20",
  },
  info: {
    icon: Info,
    card: "border-sky-300/90 bg-gradient-to-br from-white via-white to-sky-50/60 shadow-xl shadow-sky-950/10",
    iconWrap: "bg-sky-100 text-sky-700 ring-1 ring-sky-500/20",
    button: "bg-sky-600 hover:bg-sky-700 focus-visible:ring-sky-500 text-white",
    outerRing: "ring-sky-500/15",
  },
  success: {
    icon: CheckCircle2,
    card: "border-emerald-300/90 bg-gradient-to-br from-white via-white to-emerald-50/60 shadow-xl shadow-emerald-950/10",
    iconWrap: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-500/20",
    button: "bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500 text-white",
    outerRing: "ring-emerald-500/15",
  },
};

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [open, setOpen] = useState(false);

  const resolverRef = useRef<((v: boolean) => void) | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const confirm = useCallback<ConfirmFn>((opts) => {
    resolverRef.current?.(false);
    if (timerRef.current) clearTimeout(timerRef.current);

    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setOptions(opts);
      setOpen(true);
    });
  }, []);

  const close = useCallback((result: boolean) => {
    resolverRef.current?.(result);
    resolverRef.current = null;
    setOpen(false);
    timerRef.current = setTimeout(() => setOptions(null), EXIT_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options &&
        createPortal(
          <ConfirmDialog options={options} open={open} onClose={close} />,
          document.body,
        )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm ต้องใช้ภายใน <ConfirmProvider>");
  return ctx;
}

/* ------------------------------------------------------------------ */

function ConfirmDialog({
  options,
  open,
  onClose,
}: {
  options: ConfirmOptions;
  open: boolean;
  onClose: (result: boolean) => void;
}) {
  const {
    title,
    description,
    confirmText = "ยืนยัน",
    cancelText = "ยกเลิก",
    variant = "info",
    hideCancel = false,
  } = options;

  const v = VARIANTS[variant];
  const Icon = v.icon;

  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    (variant === "danger" && !hideCancel ? cancelRef : confirmRef).current?.focus();

    return () => {
      document.body.style.overflow = original;
      prevFocusRef.current?.focus?.();
    };
  }, [variant, hideCancel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(false);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled])");
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        aria-hidden
        onClick={() => onClose(false)}
        className={`absolute inset-0 bg-slate-900/45 backdrop-blur-sm ${
          open ? "animate-overlay-in" : "animate-overlay-out"
        }`}
      />

      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby={description ? "confirm-desc" : undefined}
        className={`relative w-full max-w-md rounded-2xl border p-6 ring-8 ${v.card} ${v.outerRing} ${
          open ? "animate-dialog-in" : "animate-dialog-out"
        }`}
      >
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full animate-icon-pop ${v.iconWrap}`}
          >
            <Icon className="h-7 w-7" />
          </div>

          <h2 id="confirm-title" className="mt-4 text-lg font-semibold text-slate-900">
            {title}
          </h2>

          {description && (
            <div id="confirm-desc" className="mt-2 text-sm leading-relaxed text-slate-600">
              {description}
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
          {!hideCancel && (
            <button
              ref={cancelRef}
              type="button"
              onClick={() => onClose(false)}
              className="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-300/90 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 active:scale-[0.97]"
            >
              {cancelText}
            </button>
          )}
          <button
            ref={confirmRef}
            type="button"
            onClick={() => onClose(true)}
            className={`inline-flex flex-1 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.97] ${v.button}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}