"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

/* ----------------------------- types ----------------------------- */

export type ModalSize = "sm" | "md" | "lg" | "xl";

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  /** ไอคอนในวงกลมข้างหัวข้อ เช่น <Package className="size-5" /> */
  icon?: ReactNode;
  /** แถบปุ่มด้านล่าง (ติดขอบล่างเสมอ ไม่เลื่อนไปกับเนื้อหา) */
  footer?: ReactNode;
  size?: ModalSize;
  /** false = ปิดด้วย overlay / Esc / ปุ่ม X ไม่ได้ (ใช้ตอนกำลังบันทึก) */
  dismissible?: boolean;
  closeOnOverlay?: boolean;
  showClose?: boolean;
  "aria-label"?: string;
  /** class เพิ่มให้ส่วนเนื้อหา */
  className?: string;
  children?: ReactNode;
};

/* ----------------------------- config ----------------------------- */

const SIZE: Record<ModalSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
};

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/* ------------------- shared state (หลาย modal ซ้อนกันได้) ------------------- */

const stack: string[] = []; // modal บนสุดเท่านั้นที่รับ Esc / Tab
let lockCount = 0;
let originalOverflow = "";

function lockScroll() {
  if (lockCount++ === 0) {
    originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
}
function unlockScroll() {
  if (--lockCount === 0) document.body.style.overflow = originalOverflow;
}

/* ----------------------------- context ----------------------------- */

const ModalContext = createContext<{ close: () => void } | null>(null);

/** เรียก close() ได้จากปุ่มข้างใน modal เช่น ปุ่ม "ยกเลิก" */
export function useModal() {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error("useModal ต้องใช้ภายใน <Modal>");
  return ctx;
}

const subscribeNoop = () => () => {};

/* ----------------------------- Modal ----------------------------- */

export function Modal(props: ModalProps) {
  // mounted ค้างไว้จนกว่า exit animation จะจบ (ปรับ state ตอน render ได้ ไม่ต้องใช้ effect)
  const [mounted, setMounted] = useState(props.open);
  if (props.open && !mounted) setMounted(true);

  const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!isClient || !mounted) return null;

  return createPortal(<ModalPanel {...props} onExited={() => setMounted(false)} />, document.body);
}

function ModalPanel({
  open,
  onClose,
  onExited,
  title,
  description,
  icon,
  footer,
  size = "md",
  dismissible = true,
  closeOnOverlay = true,
  showClose = true,
  "aria-label": ariaLabel,
  className = "",
  children,
}: ModalProps & { onExited: () => void }) {
  const id = useId();
  const titleId = `${id}-title`;
  const descId = `${id}-desc`;
  const panelRef = useRef<HTMLDivElement>(null);

  // mount: ล็อก scroll, จำ focus เดิม, โฟกัสเข้า modal / unmount: คืนทุกอย่าง
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    lockScroll();
    stack.push(id);

    const panel = panelRef.current;
    const target = panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel;
    target?.focus({ preventScroll: true });

    return () => {
      stack.splice(stack.indexOf(id), 1);
      unlockScroll();
      prev?.focus?.({ preventScroll: true });
    };
  }, [id]);

  // Esc + focus trap
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      // ถ้ามี Confirm Dialog เปิดทับอยู่ ให้มันจัดการเอง
      if (document.querySelector('[role="alertdialog"]')) return;
      if (stack[stack.length - 1] !== id) return;

      if (e.key === "Escape") {
        if (dismissible) {
          e.preventDefault();
          onClose();
        }
        return;
      }
      if (e.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (!panel.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && (active === first || active === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, dismissible, onClose, id]);

  const hasHeader = !!(title || description || icon);

  return (
    <ModalContext.Provider value={{ close: onClose }}>
      <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4">
        {/* overlay: ใช้ mousedown กันเผลอปิดตอนลากเลือกข้อความแล้วปล่อยนอกกรอบ */}
        <div
          aria-hidden
          onMouseDown={() => dismissible && closeOnOverlay && onClose()}
          className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm ${
            open ? "animate-overlay-in" : "animate-overlay-out"
          }`}
        />

        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={description ? descId : undefined}
          aria-label={title ? undefined : ariaLabel}
          tabIndex={-1}
          onAnimationEnd={(e) => {
            // animation ของลูก (icon-pop) bubble ขึ้นมาด้วย จึงเช็กว่าเป็นของ panel เอง
            if (!open && e.target === e.currentTarget) onExited();
          }}
          className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-surface shadow-2xl shadow-slate-900/20 outline-none sm:max-h-[85dvh] sm:rounded-2xl ${SIZE[size]} ${
            open
              ? "animate-modal-sheet-in sm:animate-modal-pop-in"
              : "animate-modal-sheet-out sm:animate-modal-pop-out"
          }`}
        >
          {/* แถบสีแบรนด์ด้านบน */}
          <div className="h-1 shrink-0 bg-linear-to-r from-brand-400 via-brand-600 to-brand-500" />
          {/* grab handle (mobile) */}
          <div aria-hidden className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-slate-200 sm:hidden" />

          {dismissible && showClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิด"
              className="absolute right-3 top-4 z-10 inline-flex size-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-brand-50 hover:text-brand-600 active:scale-90 sm:top-3"
            >
              <X className="size-5" />
            </button>
          )}

          {hasHeader && (
            <div className="flex shrink-0 items-start gap-3 px-5 pb-2 pr-14 pt-4">
              {icon && (
                <div className="flex size-11 shrink-0 animate-icon-pop items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
                  {icon}
                </div>
              )}
              <div className="min-w-0 flex-1">
                {title && (
                  <h2 id={titleId} className="text-lg font-bold leading-snug text-ink">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descId} className="mt-0.5 text-sm leading-relaxed text-ink-muted">
                    {description}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* เนื้อหา: เลื่อนได้เมื่อยาวเกิน โดย header/footer อยู่กับที่ */}
          <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 text-sm ${className}`}>
            {children}
          </div>

          {footer && (
            <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-line bg-canvas/70 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end">
              {footer}
            </div>
          )}
        </div>
      </div>
    </ModalContext.Provider>
  );
}