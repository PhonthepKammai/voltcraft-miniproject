"use client";

import React from "react";
import Link from "next/link";
import { Flame, Plus } from "lucide-react";
import { useDashboardOverview } from "@/features/dashboard/hooks/useDashboardOverview";
import { DateRangePreset } from "@/features/dashboard/types";
import { KpiStatCards } from "./KpiStatCards";
import { RevenueTrendChart } from "./RevenueTrendChart";
import { ActivePromotionsWidget } from "./ActivePromotionsWidget";
import { RecentOrdersAndAlerts } from "./RecentOrdersAndAlerts";

const DATE_RANGE_OPTIONS: { value: DateRangePreset; label: string }[] = [
  { value: "7d", label: "7 วันล่าสุด" },
  { value: "30d", label: "30 วันล่าสุด" },
  { value: "month", label: "เดือนนี้" },
];

export function DashboardOverviewPage() {
  const {
    dateRange,
    setDateRange,
    kpis,
    revenueSeries,
    activeFlashSales,
    activeCoupons,
    recentOrders,
    lowStockProducts,
  } = useDashboardOverview();

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header & Quick Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">ภาพรวมระบบ (Dashboard)</h1>
            <p className="text-sm text-ink-muted">
              สรุปยอดขาย คำสั่งซื้อ สต็อกสินค้า และโปรโมชันที่กำลังทำงานอยู่
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* ตัวเลือกช่วงเวลา */}
            <div className="inline-flex rounded-xl border border-line bg-surface p-1">
              {DATE_RANGE_OPTIONS.map((opt) => {
                const active = dateRange === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDateRange(opt.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-brand-600 text-white shadow-xs"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* แถวที่ 1: KPI Cards 4 ช่อง */}
        <KpiStatCards items={kpis} />

        {/* แถวที่ 2: กราฟยอดขาย + โปรโมชันที่เปิดอยู่ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8">
            <RevenueTrendChart data={revenueSeries} />
          </div>
          <div className="lg:col-span-4">
            <ActivePromotionsWidget
              flashSales={activeFlashSales}
              coupons={activeCoupons}
            />
          </div>
        </div>

        {/* แถวที่ 3: คำสั่งซื้อล่าสุด + สินค้าใกล้หมดสต็อก */}
        <RecentOrdersAndAlerts
          orders={recentOrders}
          lowStockProducts={lowStockProducts}
        />
      </div>
    </div>
  );
}