"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, History, Pencil, Power, Ticket } from "lucide-react";
import { useCoupons } from "@/features/coupon/hooks/useCoupons";
import { Coupon, CouponFormPayload, CouponType } from "@/features/coupon/types";
import { CouponFormModal } from "./CouponFormModal";
import { CouponDetailModal } from "./CouponDetailModal";
import { CouponStatusBadge } from "./CouponStatusBadge";

function formatTicketBadge(coupon: Coupon): { main: string; sub: string } {
  if (coupon.type === "fixed") {
    return {
      main: `฿${coupon.value.toLocaleString()}`,
      sub: "ส่วนลดเงินสด",
    };
  }
  return {
    main: `${coupon.value}%`,
    sub:
      coupon.maxDiscount !== null
        ? `สูงสุด ฿${coupon.maxDiscount.toLocaleString()}`
        : "ส่วนลดเปอร์เซ็นต์",
  };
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

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [detailCoupon, setDetailCoupon] = useState<Coupon | null>(null);

  const openCreate = () => {
    setEditingCoupon(null);
    setIsFormOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setIsFormOpen(true);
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

        {/* รายการตั๋วคูปอง */}
        {coupons.length === 0 ? (
          <div className="card p-12 text-center text-sm text-ink-muted">
            ไม่พบคูปองที่ตรงกับเงื่อนไขการค้นหา
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {coupons.map((coupon) => {
              const badge = formatTicketBadge(coupon);

              return (
                <article
                  key={coupon._id}
                  onClick={() => setDetailCoupon(coupon)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setDetailCoupon(coupon);
                    }
                  }}
                  className="group relative flex flex-col sm:flex-row rounded-2xl border border-line bg-surface shadow-sm transition-all hover:border-brand-300 hover:shadow-md cursor-pointer overflow-hidden"
                >
                  {/* โซนซ้าย: มูลค่าส่วนลดแบบตั๋ว */}
                  <div className="relative flex sm:w-36 shrink-0 flex-col items-center justify-center bg-gradient-to-br from-brand-600 to-brand-700 px-4 py-5 text-white text-center">
                    {/* รอยบากกึ่งกลางตั๋ว (Desktop) */}
                    <span
                      aria-hidden="true"
                      className="hidden sm:block absolute -top-2.5 -right-2.5 h-5 w-5 rounded-full bg-canvas border border-line"
                    />
                    <span
                      aria-hidden="true"
                      className="hidden sm:block absolute -bottom-2.5 -right-2.5 h-5 w-5 rounded-full bg-canvas border border-line"
                    />

                    <Ticket className="size-4 opacity-80 mb-1" />
                    <div className="text-2xl font-extrabold tracking-tight">
                      {badge.main}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-brand-100">
                      {badge.sub}
                    </div>
                    <div className="mt-2 rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-medium">
                      ขั้นต่ำ ฿{coupon.minSpend.toLocaleString()}
                    </div>
                  </div>

                  {/* เส้นประแบ่งตั๋ว */}
                  <div
                    aria-hidden="true"
                    className="border-t sm:border-t-0 sm:border-l border-dashed border-slate-300"
                  />

                  {/* โซนขวา: รายละเอียดและปุ่มจัดการ */}
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-0.5 font-mono text-xs font-bold text-brand-700">
                            {coupon.code}
                          </span>
                          {coupon.requiresClaim && (
                            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                              ต้องกดเก็บ
                            </span>
                          )}
                        </div>
                        <CouponStatusBadge coupon={coupon} />
                      </div>

                      <h2 className="text-base font-bold text-ink group-hover:text-brand-700 transition-colors">
                        {coupon.title}
                      </h2>

                      {coupon.description && (
                        <p className="text-xs text-ink-muted line-clamp-1">
                          {coupon.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted pt-1 border-t border-line/70">
                      <span>
                        ใช้แล้ว:{" "}
                        <strong className="text-ink">
                          {coupon.usedCount.toLocaleString()}
                        </strong>
                        {coupon.usageLimit !== null
                          ? ` / ${coupon.usageLimit.toLocaleString()}`
                          : " / ไม่จำกัด"}
                      </span>
                      <span>
                        หมดเขต{" "}
                        {new Date(coupon.expiresAt).toLocaleDateString("th-TH", {
                          dateStyle: "medium",
                        })}
                      </span>
                    </div>

                    {/* ปุ่มจัดการ (หยุด event bubbling ไม่ให้ซ้อนกับเปิด Detail Modal) */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex flex-wrap items-center justify-end gap-1.5 pt-1"
                    >
                      <button
                        type="button"
                        onClick={() => setDetailCoupon(coupon)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                      >
                        <Eye className="size-3.5" />
                        <span>รายละเอียด</span>
                      </button>

                      <Link
                        href={`/promotion/coupon/${encodeURIComponent(coupon.code)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-600 hover:text-white transition-colors"
                      >
                        <History className="size-3.5" />
                        <span>ประวัติ</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => openEdit(coupon)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                      >
                        <Pencil className="size-3.5" />
                        <span>แก้ไข</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCouponActive(coupon)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          coupon.isActive
                            ? "border-brand-200 text-brand-600 hover:bg-brand-50"
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        }`}
                      >
                        <Power className="size-3.5" />
                        <span>{coupon.isActive ? "ปิด" : "เปิด"}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <CouponDetailModal
        coupon={detailCoupon}
        onClose={() => setDetailCoupon(null)}
        onEdit={openEdit}
      />

      <CouponFormModal
        isOpen={isFormOpen}
        editingCoupon={editingCoupon}
        isSubmitting={isSubmitting}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleModalSubmit}
      />
    </div>
  );
}