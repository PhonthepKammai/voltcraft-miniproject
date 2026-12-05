import { CheckCircle2, Info, X, AlertCircle } from "lucide-react";
import type { ToastData } from "../../types";

interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

export default function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;
  const Icon = toast.type === "success" ? CheckCircle2 : toast.type === "error" ? AlertCircle : Info;

  return (
    <div className="fixed left-1/2 top-6 z-50 w-[calc(100%-24px)] max-w-sm -translate-x-1/2">
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-3 rounded-md bg-slate-900/90 p-4 text-white shadow-xl"
      >
        <Icon
          size={22}
          className={`shrink-0 ${
            toast.type === "success" ? "text-emerald-400" : toast.type === "error" ? "text-red-400" : "text-sky-300"
          }`}
        />
        <p className="min-w-0 flex-1 text-sm">{toast.message}</p>
        <button
          type="button"
          onClick={() => onDismiss()}
          aria-label="ปิดการแจ้งเตือน"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-white/70 hover:text-white"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
