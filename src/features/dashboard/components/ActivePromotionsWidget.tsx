"use client";

import React from "react";
import Link from "next/link";
import { Flame, Ticket } from "lucide-react";
import {
  ActiveCouponSummary,
  ActiveFlashSaleSummary,
} from "@/features/dashboard/types";

interface Props {
  flashSales: ActiveFlashSaleSummary[];
  coupons: ActiveCouponSummary[];
}

export function ActivePromotionsWidget({ flashSales, coupons }: Props) {
  return (
    <section className="card p-5 space-y-5">
      {/* Flash Sale */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="size-4 text-brand-600" />
            <h2 className="text-sm font-bold text-ink">Flash Sale ที่เปิดอยู่</h2>
          </div>
          <Link
            href="/promotion/flash-sale"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            จัดการทั้งหมด →
          </Link>
        </div>

        <div className="space-y-2.5">
          {flashSales.map((sale) => {
            const pctLeft =
              sale.quota > 0 ? Math.round((sale.remaining / sale.quota) * 100) : 0;

            return (
              <div
                key={sale._id}
                className="rounded-xl border border-line bg-canvas p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink truncate">{sale.name}</span>
                  <span className="text-[11px] font-semibold text-brand-700 shrink-0">
                    เหลือ {sale.remaining}/{sale.quota}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-brand-600"
                    style={{ width: `${pctLeft}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <hr className="border-line" />

      {/* คูปองส่วนลด */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ticket className="size-4 text-brand-600" />
            <h2 className="text-sm font-bold text-ink">คูปองยอดนิยม</h2>
          </div>
          <Link
            href="/promotion/coupons"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            ดูคูปอง →
          </Link>
        </div>

        <div className="space-y-2">
          {coupons.map((cp) => (
            <Link
              key={cp._id}
              href={`/promotion/coupon/${encodeURIComponent(cp.code)}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 hover:border-brand-300 transition-colors"
            >
              <div className="min-w-0">
                <span className="inline-block rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 font-mono text-[11px] font-bold text-brand-700">
                  {cp.code}
                </span>
                <p className="mt-1 truncate text-xs font-medium text-ink">{cp.title}</p>
              </div>
              <div className="text-right shrink-0 text-xs">
                <div className="font-bold text-ink">{cp.usedCount}</div>
                <div className="text-[11px] text-ink-muted">
                  {cp.usageLimit !== null ? `/ ${cp.usageLimit}` : "ครั้ง"}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}