"use client";

import React, { useState } from "react";
import { useCoupons } from "@/features/coupon/hooks/useCoupons";
import { Coupon, CouponFormPayload, CouponType } from "@/features/coupon/types";
import { CouponFormModal } from "./CouponFormModal";
import { CouponStatusBadge } from "./CouponStatusBadge";
import Link from "next/link";

function formatDiscountSummary(coupon: Coupon): string {
  if (coupon.type === "fixed") {
    return `ลด ฿${coupon.value.toLocaleString()}`;
  }
  const cap =
    coupon.maxDiscount !== null
      ? ` (สูงสุด ฿${coupon.maxDiscount.toLocaleString()})`
      : "";
  return `ลด ${coupon.value}%${cap}`;
}

export function CouponManagementPage() {
  const {
    coupons,
    totalCount,
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    activeFilter,
    setActiveFilter,
    isSubmitting,
    createCoupon,
    updateCoupon,
    toggleCouponActive,
  } = useCoupons();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const openCreate = () => {
    setEditingCoupon(null);
    setIsModalOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (payload: CouponFormPayload) => {
    if (editingCoupon) {
      await updateCoupon(editingCoupon._id, payload);
    } else {
      await createCoupon(payload);
    }
  };

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">จัดการคูปองส่วนลด (Coupons)</h1>
            <p className="text-sm text-ink-muted">
              ทั้งหมด {totalCount} คูปอง • แสดง {coupons.length} รายการ
            </p>
          </div>
          <button onClick={openCreate} className="btn-primary self-start sm:self-auto">
            <span>+ สร้างคูปองใหม่</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="card p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <input
              type="search"
              className="field"
              placeholder="ค้นหารหัสคูปอง, ชื่อแคมเปญ หรือรายละเอียด..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="sm:col-span-3">
            <select
              className="field"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as CouponType | "all")}
            >
              <option value="all">ทุกประเภทส่วนลด</option>
              <option value="fixed">ลดเป็นเงิน (Fixed)</option>
              <option value="percent">ลดเป็น % (Percent)</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              className="field"
              value={activeFilter}
              onChange={(e) =>
                setActiveFilter(e.target.value as "all" | "active" | "inactive")
              }
            >
              <option value="all">ทุกสถานะสวิตช์</option>
              <option value="active">เปิดใช้งาน (isActive)</option>
              <option value="inactive">ปิดใช้งาน</option>
            </select>
          </div>
        </div>

        {/* ตารางรายการ Coupon */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-xs font-semibold uppercase text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">รหัส & แคมเปญ</th>
                  <th className="px-5 py-3.5">ส่วนลด & เงื่อนไข</th>
                  <th className="px-5 py-3.5">โควต้า</th>
                  <th className="px-5 py-3.5">ช่วงเวลา</th>
                  <th className="px-5 py-3.5">สถานะ</th>
                  <th className="px-5 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {coupons.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-ink-muted">
                      ไม่พบคูปองที่ตรงกับเงื่อนไขการค้นหา
                    </td>
                  </tr>
                ) : (
                  coupons.map((coupon) => (
                    <tr key={coupon._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-0.5 font-mono text-xs font-bold text-brand-700">
                            {coupon.code}
                          </span>
                          {coupon.requiresClaim && (
                            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                              ต้องกดเก็บ
                            </span>
                          )}
                        </div>
                        <div className="mt-1 font-semibold text-ink">{coupon.title}</div>
                        {coupon.description && (
                          <div className="text-xs text-ink-muted line-clamp-1">
                            {coupon.description}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="font-semibold text-brand-700">
                          {formatDiscountSummary(coupon)}
                        </div>
                        <div className="text-xs text-ink-muted">
                          ขั้นต่ำ: ฿{coupon.minSpend.toLocaleString()} • {coupon.perUserLimit} ครั้ง/บัญชี
                        </div>
                        {(coupon.applicableProductIds.length > 0 ||
                          coupon.applicableCategoryIds.length > 0) && (
                          <div className="mt-0.5 text-[11px] text-ink-muted">
                            จำกัดขอบเขต: {coupon.applicableCategoryIds.length} หมวด,{" "}
                            {coupon.applicableProductIds.length} สินค้า
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 text-xs">
                        <div className="font-medium text-ink">
                          ใช้แล้ว: {coupon.usedCount.toLocaleString()}
                          {coupon.usageLimit !== null
                            ? ` / ${coupon.usageLimit.toLocaleString()}`
                            : " (ไม่จำกัด)"}
                        </div>
                        {coupon.requiresClaim && (
                          <div className="text-ink-muted">
                            กดเก็บ: {coupon.claimedCount.toLocaleString()}
                            {coupon.claimLimit !== null
                              ? ` / ${coupon.claimLimit.toLocaleString()}`
                              : ""}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 text-xs text-ink-muted whitespace-nowrap">
                        <div>
                          เริ่ม:{" "}
                          {new Date(coupon.startsAt).toLocaleDateString("th-TH", {
                            dateStyle: "medium",
                          })}
                        </div>
                        <div>
                          หมด:{" "}
                          {new Date(coupon.expiresAt).toLocaleDateString("th-TH", {
                            dateStyle: "medium",
                          })}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <CouponStatusBadge coupon={coupon} />
                      </td>

                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                             <Link href={`/promotion/coupon/${encodeURIComponent(coupon.code)}`}
                          className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-600 hover:text-white transition-colors"
                        >
                          ประวัติการใช้
                        </Link>
                          <button
                            type="button"
                            onClick={() => openEdit(coupon)}
                            className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                          >
                            แก้ไข
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCouponActive(coupon)}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                              coupon.isActive
                                ? "border-brand-200 text-brand-600 hover:bg-brand-50"
                                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            }`}
                          >
                            {coupon.isActive ? "ปิด" : "เปิด"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <CouponFormModal
        isOpen={isModalOpen}
        editingCoupon={editingCoupon}
        isSubmitting={isSubmitting}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
      />
    </div>
  );
}