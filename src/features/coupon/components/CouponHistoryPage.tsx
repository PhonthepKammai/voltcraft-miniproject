"use client";

import React from "react";
import Link from "next/link";
import { useCouponHistory } from "@/features/coupon/hooks/useCouponHistory";

interface Props {
  code: string;
}

export function CouponHistoryPage({ code }: Props) {
  const {
    couponCode,
    redemptions,
    totalRedemptionsCount,
    totalDiscount,
    channels,
    searchQuery,
    setSearchQuery,
    channelFilter,
    setChannelFilter,
  } = useCouponHistory(code);

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <Link href="/promotion/coupons" className="hover:text-brand-600 font-medium">
                ← กลับไปหน้ารายการคูปอง
              </Link>
              <span>/</span>
              <span className="font-mono">{couponCode}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-ink">ประวัติการใช้งานคูปอง</h1>
              <span className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-1 font-mono text-sm font-bold text-brand-700">
                {couponCode}
              </span>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="card p-5">
            <p className="text-xs font-semibold uppercase text-ink-muted">
              จำนวนครั้งที่ใช้คูปอง
            </p>
            <p className="mt-1 text-2xl font-bold text-ink">
              {totalRedemptionsCount.toLocaleString()} <span className="text-sm font-normal text-ink-muted">ครั้ง</span>
            </p>
          </div>

          <div className="card p-5">
            <p className="text-xs font-semibold uppercase text-ink-muted">
              ยอดส่วนลดรวมทั้งหมด (ตามตัวกรอง)
            </p>
            <p className="mt-1 text-2xl font-bold text-brand-600">
              ฿{totalDiscount.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="card p-4 flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              type="search"
              className="field"
              placeholder="ค้นหาเลขที่คำสั่งซื้อ (Order ID), ชื่อผู้ใช้ หรืออีเมล..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="field sm:w-52"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
          >
            <option value="all">ทุกช่องทาง (orderOn)</option>
            {channels.map((ch) => (
              <option key={ch} value={ch}>
                ช่องทาง: {ch}
              </option>
            ))}
          </select>
        </div>

        {/* ตารางประวัติการใช้ (CouponRedemption) */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-xs font-semibold uppercase text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">วัน-เวลาที่ใช้</th>
                  <th className="px-5 py-3.5">ผู้ใช้งาน</th>
                  <th className="px-5 py-3.5">เลขที่คำสั่งซื้อ</th>
                  <th className="px-5 py-3.5">ช่องทาง (orderOn)</th>
                  <th className="px-5 py-3.5 text-right">ส่วนลดที่ได้รับ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {redemptions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-ink-muted">
                      ยังไม่มีประวัติการใช้คูปองรหัส <span className="font-mono font-semibold">{couponCode}</span>
                    </td>
                  </tr>
                ) : (
                  redemptions.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4 text-xs text-ink-muted whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleString("th-TH", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>

                      <td className="px-5 py-4">
                        <div className="font-semibold text-ink">
                          {item.userName || item.userId}
                        </div>
                        {item.userEmail && (
                          <div className="text-xs text-ink-muted">{item.userEmail}</div>
                        )}
                      </td>

                      <td className="px-5 py-4 font-mono text-xs font-semibold text-ink">
                        {item.orderId}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink">
                          {item.orderOn}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right font-semibold text-brand-700 whitespace-nowrap">
                        -฿{item.discountAmount.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}