import type { ReactNode } from "react";

/** กล่องแจ้ง error ในฟอร์ม — ไม่มี children = ไม่แสดงอะไร */
export function Alert({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-sm text-brand-700"
    >
      {children}
    </p>
  );
}
