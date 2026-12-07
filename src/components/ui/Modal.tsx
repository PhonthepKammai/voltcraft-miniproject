"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const SIZES = { sm: "max-w-md", md: "max-w-lg" } as const;

interface ModalProps {
  title: string;
  description?: string;
  onClose: () => void;
  size?: keyof typeof SIZES;
  children: ReactNode;
}

/**
 * ใช้ <dialog> ของเบราว์เซอร์ → ได้ focus trap, ปุ่ม Esc และ backdrop ฟรี
 * วิธีใช้: render เมื่ออยากให้เปิด และถอดออกจาก tree เมื่อปิด
 * (state ในฟอร์มจะถูกรีเซ็ตทุกครั้งที่เปิดใหม่โดยไม่ต้องเขียน reset เอง)
 */
export function Modal({ title, description, onClose, size = "md", children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    // ใส่ data-autofocus ที่ element ที่อยากให้โฟกัสตอนเปิด
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose(); // คลิกที่ backdrop
      }}
      className={cn(
        "m-auto w-[calc(100%-2rem)] rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-[2px]",
        SIZES[size],
      )}
    >
      <div className="p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-lg font-bold">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="-mr-2 -mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-ink-muted transition hover:bg-canvas hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
