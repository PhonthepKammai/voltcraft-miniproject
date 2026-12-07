"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, Clock } from "lucide-react";
import { LowStockProductItem, RecentOrderItem } from "@/features/dashboard/types";

const ORDER_STATUS_BADGE: Record<
  RecentOrderItem["status"],
  { label: string; className: string }
> = {
  pending: {
    label: "รอจัดเตรียม",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  shipping: {
    label: "กำลังจัดส่ง",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  delivered: {
    label: "ส่งสำเร็จ",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  cancelled: {
    label: "ยกเลิก",
    className: "bg-brand-50 text-brand-700 border-brand-200",
  },
};

interface Props {
  orders: RecentOrderItem[];
  lowStockProducts: LowStockProductItem[];
}

export function RecentOrdersAndAlerts({ orders, lowStockProducts }: Props) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* คำสั่งซื้อล่าสุด */}
      <div className="card overflow-hidden lg:col-span-8">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-brand-600" />
            <h2 className="text-base font-bold text-ink">คำสั่งซื้อล่าสุด</h2>
          </div>
          <Link
            href="/dashboard/orders"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            ดูทั้งหมด →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-canvas text-xs font-semibold uppercase text-ink-muted">
              <tr>
                <th className="px-5 py-3">เลขออเดอร์</th>
                <th className="px-5 py-3">ลูกค้า</th>
                <th className="px-5 py-3">ยอดรวม</th>
                <th className="px-5 py-3">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((order) => {
                const badge = ORDER_STATUS_BADGE[order.status];
                return (
                  <tr key={order._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-ink">
                      {order.orderNo}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-ink">
                      {order.customerName}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-brand-700">
                      ฿{order.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* แจ้งเตือนสต็อกใกล้หมด */}
      <div className="card p-5 lg:col-span-4 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-brand-600" />
              <h2 className="text-base font-bold text-ink">สินค้าใกล้หมดสต็อก</h2>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
              {lowStockProducts.length} รายการ
            </span>
          </div>

          <div className="space-y-2.5">
            {lowStockProducts.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-ink">
                    {item.name}
                  </div>
                  <div className="font-mono text-[11px] text-ink-muted">{item.sku}</div>
                </div>
                <span className="shrink-0 rounded-lg bg-brand-50 border border-brand-200 px-2.5 py-1 text-xs font-bold text-brand-700">
                  เหลือ {item.stock}
                </span>
              </div>
            ))}
          </div>
        </div>

        <Link href="/dashboard/products" className="btn-outline w-full text-xs py-2">
          ไปหน้าจัดการสต็อกสินค้า
        </Link>
      </div>
    </section>
  );
}