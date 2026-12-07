"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Check, ChevronRight, Copy, Scissors, Ticket } from "lucide-react";
import { useToast } from "@/shared/ui/ToastProvider";

export interface StorefrontCoupon {
  _id: string;
  code: string;
  title: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minSpend?: number;
  maxDiscount?: number | null;
  expiresAt?: string;
  claimed?: boolean;
}

export const DEFAULT_STOREFRONT_COUPONS: StorefrontCoupon[] = [
  {
    _id: "cp_volt200",
    code: "VOLT200",
    title: "ลดทันที 200 บาท สำหรับเครื่องใช้ไฟฟ้าในบ้าน",
    discountType: "fixed",
    discountValue: 200,
    minSpend: 1500,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    claimed: false,
  },
  {
    _id: "cp_cool15",
    code: "COOL15",
    title: "ลด 15% หมวดเครื่องปรับอากาศและเครื่องฟอกอากาศ",
    discountType: "percent",
    discountValue: 15,
    minSpend: 5000,
    maxDiscount: 1500,
    expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    claimed: false,
  },
  {
    _id: "cp_new500",
    code: "HOME500",
    title: "ส่วนลด 500 บาท เมื่อสั่งซื้อตู้เย็นหรือเครื่องซักผ้า",
    discountType: "fixed",
    discountValue: 500,
    minSpend: 8000,
    expiresAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    claimed: false,
  },
];

function formatDiscountBadge(coupon: StorefrontCoupon): string {
  if (coupon.discountType === "percent") {
    return `ลด ${coupon.discountValue}%`;
  }
  return `ลด ฿${coupon.discountValue.toLocaleString()}`;
}

function isExpired(expiresAt?: string): boolean {
  if (!expiresAt) return false;
  const time = new Date(expiresAt).getTime();
  return !Number.isNaN(time) && time <= Date.now();
}

interface CouponSectionProps {
  coupons?: StorefrontCoupon[];
  viewAllHref?: string;
  onClaimCoupon?: (coupon: StorefrontCoupon) => Promise<void> | void;
}

export function CouponSection({
  coupons = DEFAULT_STOREFRONT_COUPONS,
  viewAllHref = "/coupons",
  onClaimCoupon,
}: CouponSectionProps) {
  const toast = useToast();
  const [items, setItems] = useState<StorefrontCoupon[]>(coupons);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    setItems(coupons);
  }, [coupons]);

  const visibleCoupons = items.filter((c) => !isExpired(c.expiresAt));

  if (visibleCoupons.length === 0) {
    return null;
  }

  const handleClaim = async (coupon: StorefrontCoupon) => {
    if (coupon.claimed || claimingId === coupon._id) return;

    setClaimingId(coupon._id);
    try {
      if (onClaimCoupon) {
        await onClaimCoupon(coupon);
      }
      setItems((prev) =>
        prev.map((item) =>
          item._id === coupon._id ? { ...item, claimed: true } : item
        )
      );
      toast.success(`เก็บคูปอง ${coupon.code} เรียบร้อยแล้ว`);
    } catch {
      toast.error("ไม่สามารถเก็บคูปองได้ในขณะนี้");
    } finally {
      setClaimingId(null);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`คัดลอกโค้ด ${code} แล้ว`);
      setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 2000);
    } catch {
      toast.error("คัดลอกโค้ดไม่สำเร็จ");
    }
  };

  return (
    <section
      id="coupons"
      aria-label="คูปองส่วนลด"
      className="mx-auto max-w-6xl px-3 pt-4 sm:px-4 sm:pt-6 scroll-mt-28"
    >
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-brand-50 text-brand">
              <Ticket className="size-4" />
            </span>
            <h2 className="text-sm font-bold text-ink sm:text-base">
              คูปองส่วนลดสำหรับคุณ
            </h2>
          </div>

          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-brand-dark sm:text-sm"
          >
            <span>ดูทั้งหมด</span>
            <ChevronRight className="size-4" />
          </Link>
        </div>

        {/* รายการตั๋วคูปอง: ปัดแนวนอนบนมือถือ, Grid 3 คอลัมน์บน Desktop */}
        <div className="flex gap-3.5 overflow-x-auto p-3.5 no-scrollbar snap-x snap-mandatory sm:p-4 lg:grid lg:grid-cols-3 lg:overflow-visible">
          {visibleCoupons.map((coupon, idx) => {
            const isClaimed = Boolean(coupon.claimed);
            const isLoading = claimingId === coupon._id;
            const isCopied = copiedCode === coupon.code;

            return (
              <article
                key={coupon._id}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="group relative flex w-[290px] shrink-0 snap-start items-stretch rounded-xl border border-brand-200 bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md sm:w-80 lg:w-auto animate-card-in"
              >
                {/* หางตั๋วฝั่งซ้าย (Stub สีแดงพลังงาน) */}
                <div
                  className={`relative flex w-26 shrink-0 flex-col items-center justify-center rounded-l-xl px-2.5 py-4 text-center text-white transition-colors ${
                    isClaimed ? "bg-slate-700" : "bg-brand"
                  }`}
                >
                  {/* ขอบหยักซ้ายสุดของหางตั๋ว */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 flex flex-col justify-between"
                  >
                    <span className="-ml-1 size-2 rounded-full bg-surface" />
                    <span className="-ml-1 size-2 rounded-full bg-surface" />
                    <span className="-ml-1 size-2 rounded-full bg-surface" />
                    <span className="-ml-1 size-2 rounded-full bg-surface" />
                  </div>

                  <span className="text-[10px] font-semibold uppercase tracking-wider text-white/80">
                    VOUCHER
                  </span>
                  <span className="mt-0.5 text-lg font-extrabold leading-tight sm:text-xl">
                    {formatDiscountBadge(coupon)}
                  </span>
                  <span className="mt-1 rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-medium text-white/95">
                    {coupon.maxDiscount
                      ? `สูงสุด ฿${coupon.maxDiscount.toLocaleString()}`
                      : "ลดทันที"}
                  </span>
                </div>

                {/* เส้นประฉีกตั๋ว + รอยบากครึ่งวงกลมบน-ล่าง */}
                <div className="relative flex flex-col items-center justify-between">
                  {/* รอยบากครึ่งวงกลมด้านบน */}
                  <span
                    aria-hidden="true"
                    className="-mt-2.5 size-4 rounded-full border-b border-brand-200 bg-surface"
                  />
                  {/* เส้นประตรงกลาง + ไอคอนกรรไกร */}
                  <div className="relative my-1 flex-1 border-l-2 border-dashed border-brand-200">
                    <Scissors className="absolute -left-[7px] top-1/2 size-3 -translate-y-1/2 -rotate-90 bg-white text-brand-300" />
                  </div>
                  {/* รอยบากครึ่งวงกลมด้านล่าง */}
                  <span
                    aria-hidden="true"
                    className="-mb-2.5 size-4 rounded-full border-t border-brand-200 bg-surface"
                  />
                </div>

                {/* ตัวตั๋วฝั่งขวา */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 rounded-r-xl bg-gradient-to-br from-white via-white to-brand-50/40 p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyCode(coupon.code)}
                        title="คลิกเพื่อคัดลอกโค้ด"
                        className="inline-flex items-center gap-1 rounded-md border border-dashed border-brand-300 bg-brand-50/70 px-2 py-0.5 font-mono text-[11px] font-bold text-brand-700 transition-colors hover:bg-brand-100"
                      >
                        <span>{coupon.code}</span>
                        {isCopied ? (
                          <Check className="size-3 text-emerald-600" />
                        ) : (
                          <Copy className="size-3 text-brand-500" />
                        )}
                      </button>

                      {coupon.expiresAt && (
                        <span className="shrink-0 text-[10px] text-ink-muted">
                          ถึง{" "}
                          {new Date(coupon.expiresAt).toLocaleDateString("th-TH", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1.5 line-clamp-2 text-xs font-semibold leading-snug text-ink">
                      {coupon.title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-line/70 pt-2">
                    <span className="truncate text-[11px] font-medium text-ink-muted">
                      {coupon.minSpend && coupon.minSpend > 0
                        ? `ขั้นต่ำ ฿${coupon.minSpend.toLocaleString()}`
                        : "ไม่มีขั้นต่ำ"}
                    </span>

                    <button
                      type="button"
                      disabled={isClaimed || isLoading}
                      onClick={() => handleClaim(coupon)}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                        isClaimed
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-700 cursor-default"
                          : "bg-brand text-white shadow-2xs hover:bg-brand-dark disabled:opacity-60"
                      }`}
                    >
                      {isClaimed ? (
                        <>
                          <Check className="size-3.5" />
                          <span>เก็บแล้ว</span>
                        </>
                      ) : isLoading ? (
                        <span>กำลังเก็บ...</span>
                      ) : (
                        <span>เก็บโค้ด</span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}