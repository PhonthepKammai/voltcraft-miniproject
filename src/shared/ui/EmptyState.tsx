import type { LucideIcon } from "lucide-react";
import { FileSearch, Inbox, SearchX, ServerCrash, ShieldX, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

export type EmptyPreset = "empty" | "no-results" | "error" | "forbidden" | "offline" | "not-found";

const PRESETS: Record<EmptyPreset, { icon: LucideIcon; title: string; description: string }> = {
  empty: {
    icon: Inbox,
    title: "ยังไม่มีข้อมูล",
    description: "เมื่อมีรายการเพิ่มเข้ามา จะแสดงที่นี่",
  },
  "no-results": {
    icon: SearchX,
    title: "ไม่พบผลลัพธ์",
    description: "ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองแล้วค้นหาใหม่",
  },
  error: {
    icon: ServerCrash,
    title: "เกิดข้อผิดพลาด",
    description: "ไม่สามารถโหลดข้อมูลได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
  },
  forbidden: {
    icon: ShieldX,
    title: "ไม่มีสิทธิ์เข้าถึง",
    description: "บัญชีของคุณไม่มีสิทธิ์ใช้งานส่วนนี้",
  },
  offline: {
    icon: WifiOff,
    title: "ไม่มีการเชื่อมต่ออินเทอร์เน็ต",
    description: "ตรวจสอบการเชื่อมต่อ แล้วลองใหม่อีกครั้ง",
  },
  "not-found": {
    icon: FileSearch,
    title: "ไม่พบหน้าที่ต้องการ",
    description: "ลิงก์อาจไม่ถูกต้อง หรือหน้านี้ถูกย้ายหรือลบไปแล้ว",
  },
};

export type EmptySize = "page" | "card" | "inline";

const SIZES: Record<EmptySize, { wrap: string; box: string; icon: string; title: string; desc: string }> = {
  page:   { wrap: "min-h-[60dvh] px-6 py-16", box: "size-16", icon: "size-8", title: "text-lg", desc: "text-sm" },
  card:   { wrap: "px-6 py-12",               box: "size-12", icon: "size-6", title: "text-base", desc: "text-sm" },
  inline: { wrap: "px-4 py-6",                box: "size-10", icon: "size-5", title: "text-sm", desc: "text-xs" },
};

export type EmptyStateProps = {
  preset?: EmptyPreset;
  icon?: LucideIcon;
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  size?: EmptySize;
  bordered?: boolean;
  className?: string;
};

export function EmptyState({
  preset = "empty",
  icon,
  title,
  description,
  action,
  secondaryAction,
  size = "card",
  bordered = false,
  className = "",
}: EmptyStateProps) {
  const p = PRESETS[preset];
  const s = SIZES[size];
  const Icon = icon ?? p.icon;

  return (
    <div
      role={preset === "error" ? "alert" : "status"}
      className={`animate-empty-in flex flex-col items-center justify-center text-center ${s.wrap} ${
        bordered ? "rounded-2xl border border-dashed border-line" : ""
      } ${className}`}
    >
      <div aria-hidden className={`flex items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ${s.box}`}>
        <Icon className={s.icon} strokeWidth={1.75} />
      </div>

      <h3 className={`mt-4 font-semibold text-ink ${s.title}`}>{title ?? p.title}</h3>
      <p className={`mt-1 max-w-sm text-ink-muted ${s.desc}`}>{description ?? p.description}</p>

      {(action || secondaryAction) && (
        <div className="mt-5 flex flex-col items-center gap-2 sm:flex-row">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}