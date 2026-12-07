"use client";

import React from "react";
import { FlashSale } from "@/features/flash-sale/types";

export function FlashSaleStatusBadge({ sale }: { sale: FlashSale }) {
  if (sale.status === "cancelled") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
        ยกเลิกแล้ว (Cancelled)
      </span>
    );
  }

  if (sale.status === "draft") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
        แบบร่าง (Draft)
      </span>
    );
  }

  const now = Date.now();
  const start = new Date(sale.startsAt).getTime();
  const end = new Date(sale.endsAt).getTime();

  if (now < start) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        เผยแพร่ • รอเริ่ม
      </span>
    );
  }

  if (now > end) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
        จบช่วงเวลาแล้ว
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
      กำลังจัด Flash Sale
    </span>
  );
}