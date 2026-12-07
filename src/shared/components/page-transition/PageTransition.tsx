"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * ผูก key กับ pathname → เปลี่ยนหน้าแล้ว remount และเล่น animation เข้า
 * ใช้ fill-mode `backwards` (ไม่ใช่ forwards) ทำให้จบ animation แล้ว transform หายไป
 * element แบบ sticky/fixed ในหน้าจึงไม่เพี้ยน
 */
export function PageTransition({ children, className = "" }: { children: ReactNode; className?: string }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className={`animate-page-in ${className}`}>
      {children}
    </div>
  );
}