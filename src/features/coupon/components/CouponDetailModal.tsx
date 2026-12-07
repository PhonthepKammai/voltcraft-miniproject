"use client";

import React from "react";
import Link from "next/link";
import { Ticket, History, Pencil } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { Coupon } from "@/features/coupon/types";
import { CouponStatusBadge } from "./CouponStatusBadge";

interface Props {
  coupon: Coupon | null;
  onClose: () => void;
  onEdit: (coupon: Coupon) => void;
}

function formatDiscountValue(coupon: Coupon): string {
  if (coupon.type === "fixed") {
    return `฿${coupon.value.toLocaleString()}`;
  }
  return `${coupon.value}%`;
}

export function CouponDetailModal({ coupon, onClose, onEdit }: Props) {
  if (!coupon) return null;

  return (
    <Modal
      open={!!coupon}
      onClose={onClose}
      title={coupon.title}
      description={coupon.description || "รายละเอียดเงื่อนไขและโควต้าของคูปอง"}
      icon={<Ticket className="size-5" />}
      footer={
        <>
          <Link
            href={`/promotion/coupon/${encodeURIComponent(coupon.code)}`}
            onClick={onClose}
            className="btn-outline w-full sm:w-auto"
          >
            <History className="size-4" />
            <span>ประวัติการใช้</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              const target = coupon;
              onClose();
              onEdit(target);
            }}
            className="btn-primary w-full sm:w-auto"
          >
            <Pencil className="size-4" />
            <span>แก้ไขคูปอง</span>
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        {/* รหัสและสถานะ */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-brand-200 bg-brand-50/60 px-4 py-3">
          <div>
            <span className="text-[11px] font-semibold uppercase text-ink-muted">
              รหัสคูปอง (CODE)
            </span>
            <div className="font-mono text-base font-bold text-brand-700">
              {coupon.code}
            </div>
          </div>
          <CouponStatusBadge coupon={coupon} />
        </div>

        {/* เงื่อนไขส่วนลด */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-line bg-canvas p-3">
            <div className="text-xs text-ink-muted">ส่วนลด</div>
            <div className="mt-0.5 font-bold text-brand-700">
              {formatDiscountValue(coupon)}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-canvas p-3">
            <div className="text-xs text-ink-muted">ยอดซื้อขั้นต่ำ</div>
            <div className="mt-0.5 font-semibold text-ink">
              ฿{coupon.minSpend.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-canvas p-3 col-span-2 sm:col-span-1">
            <div className="text-xs text-ink-muted">เพดานสูงสุด</div>
            <div className="mt-0.5 font-semibold text-ink">
              {coupon.type === "percent" && coupon.maxDiscount !== null
                ? `฿${coupon.maxDiscount.toLocaleString()}`
                : "ไม่จำกัด"}
            </div>
          </div>
        </div>

        {/* โควต้าและการกดเก็บ */}
        <div className="rounded-xl border border-line p-3.5 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            โควต้าและเงื่อนไขการรับสิทธิ์
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="flex justify-between">
              <span className="text-ink-muted">ใช้ไปแล้ว / โควต้ารวม:</span>
              <span className="font-semibold text-ink">
                {coupon.usedCount.toLocaleString()} /{" "}
                {coupon.usageLimit !== null
                  ? coupon.usageLimit.toLocaleString()
                  : "ไม่จำกัด"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">จำกัดต่อบัญชี:</span>
              <span className="font-semibold text-ink">
                {coupon.perUserLimit} ครั้ง
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">ต้องกดเก็บก่อนใช้:</span>
              <span className="font-semibold text-ink">
                {coupon.requiresClaim ? "ใช่" : "ไม่ต้อง"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">กดเก็บ / โควต้าเก็บ:</span>
              <span className="font-semibold text-ink">
                {coupon.claimedCount.toLocaleString()} /{" "}
                {coupon.claimLimit !== null
                  ? coupon.claimLimit.toLocaleString()
                  : "ไม่จำกัด"}
              </span>
            </div>
          </div>
        </div>

        {/* ช่วงเวลา */}
        <div className="rounded-xl border border-line p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-ink-muted block">เริ่มใช้งาน</span>
            <span className="font-medium text-ink">
              {new Date(coupon.startsAt).toLocaleString("th-TH", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
          <div>
            <span className="text-ink-muted block">หมดอายุ</span>
            <span className="font-medium text-ink">
              {new Date(coupon.expiresAt).toLocaleString("th-TH", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
        </div>

        {/* ขอบเขตสินค้าและหมวดหมู่ */}
        <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-2 text-xs">
          <div className="font-bold uppercase tracking-wider text-ink-muted">
            ขอบเขตสินค้าและหมวดหมู่
          </div>
          <div>
            <span className="text-ink-muted">หมวดหมู่ที่ร่วมรายการ: </span>
            <span className="font-mono text-ink">
              {coupon.applicableCategoryIds.length > 0
                ? coupon.applicableCategoryIds.join(", ")
                : "ทุกหมวดหมู่"}
            </span>
          </div>
          <div>
            <span className="text-ink-muted">สินค้าที่ร่วมรายการ: </span>
            <span className="font-mono text-ink">
              {coupon.applicableProductIds.length > 0
                ? coupon.applicableProductIds.join(", ")
                : "ทุกสินค้า"}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}