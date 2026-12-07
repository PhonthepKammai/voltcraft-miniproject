import React from "react";
import { Coupon } from "@/features/coupon/types";

export function CouponStatusBadge({ coupon }: { coupon: Coupon }) {
  const now = Date.now();
  const start = new Date(coupon.startsAt).getTime();
  const end = new Date(coupon.expiresAt).getTime();
  const isQuotaFull = coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit;

  if (!coupon.isActive) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
        ปิดใช้งาน
      </span>
    );
  }

  if (now > end) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
        หมดอายุแล้ว
      </span>
    );
  }

  if (isQuotaFull) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        โควต้าเต็ม
      </span>
    );
  }

  if (now < start) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
        <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
        รอเริ่มแคมเปญ
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      กำลังใช้งาน
    </span>
  );
}