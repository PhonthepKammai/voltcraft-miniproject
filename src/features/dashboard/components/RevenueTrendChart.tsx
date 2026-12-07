"use client";

import React from "react";
import { BarChart3 } from "lucide-react";
import { DailyRevenuePoint } from "@/features/dashboard/types";

export function RevenueTrendChart({ data }: { data: DailyRevenuePoint[] }) {
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  const totalRevenue = data.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = data.reduce((sum, d) => sum + d.orders, 0);

  return (
    <section className="card p-5 flex flex-col justify-between gap-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="size-4 text-brand-600" />
            <h2 className="text-base font-bold text-ink">ภาพรวมยอดขายและคำสั่งซื้อ</h2>
          </div>
          <p className="text-xs text-ink-muted mt-0.5">
            เปรียบเทียบรายได้ตามช่วงเวลาที่เลือก
          </p>
        </div>

        <div className="text-right">
          <div className="text-lg font-extrabold text-brand-700">
            ฿{totalRevenue.toLocaleString()}
          </div>
          <div className="text-xs text-ink-muted">
            รวม {totalOrders.toLocaleString()} คำสั่งซื้อ
          </div>
        </div>
      </div>

      {/* กราฟแท่ง */}
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-3 items-end h-52 pt-4 px-1">
        {data.map((point) => {
          const heightPercent = Math.max(12, Math.round((point.revenue / maxRevenue) * 100));

          return (
            <div
              key={point.dateLabel}
              className="group flex flex-col items-center justify-end h-full gap-2"
            >
              <div className="text-[11px] font-semibold text-ink-muted opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                ฿{(point.revenue / 1000).toFixed(1)}k
              </div>

              <div className="w-full max-w-11 flex-1 flex items-end rounded-xl bg-canvas p-1">
                <div
                  style={{ height: `${heightPercent}%` }}
                  title={`${point.dateLabel}: ฿${point.revenue.toLocaleString()} (${point.orders} ออเดอร์)`}
                  className="w-full rounded-lg bg-gradient-to-t from-brand-600 to-brand-500 group-hover:from-brand-700 group-hover:to-brand-600 transition-all duration-300"
                />
              </div>

              <div className="text-center">
                <div className="text-xs font-semibold text-ink">{point.dateLabel}</div>
                <div className="text-[10px] text-ink-muted">{point.orders} รายการ</div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}