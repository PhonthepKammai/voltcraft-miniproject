import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "neutral" | "dark";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60";

const VARIANTS: Record<Variant, string> = {
  primary: "btn-primary",
  outline: "btn-outline",
  neutral: cn(base, "border border-line bg-surface text-ink hover:bg-canvas"),
  // ธีมหลักเป็นสีแดง จึงใช้ปุ่มสีเข้มสำหรับ action ที่ทำลายข้อมูล/ระงับ จะได้แยกจากปุ่มปกติ
  dark: cn(base, "bg-slate-900 text-white hover:bg-black"),
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
}

export function Button({
  variant = "primary",
  loading,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(VARIANTS[variant], className)}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
