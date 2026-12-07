"use client";

import { Check, CircleAlert, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ToastState } from "@/hooks/useToast";

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;
  const ok = toast.tone === "success";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:bottom-6 sm:right-6"
    >
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg",
          ok ? "bg-slate-900" : "bg-brand-700",
        )}
      >
        {ok ? (
          <Check className="size-4 text-emerald-400" aria-hidden />
        ) : (
          <CircleAlert className="size-4" aria-hidden />
        )}
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="ปิดการแจ้งเตือน"
          className="text-white/70 transition hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
