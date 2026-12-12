"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Clock, Flame, Zap } from "lucide-react";

export interface StorefrontFlashSaleItem {
  productId: string;
  sku?: string;
  name: string;
  slug?: string;
  image?: string;
  originalPrice: number;
  type: "percent" | "fixed";
  value: number;
  quota: number;
  remaining: number;
}

export interface StorefrontFlashSaleCampaign {
  _id: string;
  name: string;
  startsAt: string;
  endsAt: string;
  items: StorefrontFlashSaleItem[];
}

export const DEFAULT_FLASH_SALE_CAMPAIGN: StorefrontFlashSaleCampaign = {
  _id: "fs_voltcraft_1212",
  name: "Flash Deal เครื่องใช้ไฟฟ้าลดแรง",
  startsAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  endsAt: new Date(Date.now() + 4 * 60 * 60 * 1000 + 28 * 60 * 1000).toISOString(),
  items: [
    {
      productId: "prod_air_01",
      sku: "VC-AC-12K",
      name: "แอร์ติดผนัง Inverter 12,000 BTU เบอร์ 5",
      slug: "inverter-air-12000-btu",
      image: "",
      originalPrice: 18900,
      type: "percent",
      value: 20,
      quota: 30,
      remaining: 8,
    },
    {
      productId: "prod_fridge_01",
      sku: "VC-FR-2D",
      name: "ตู้เย็น 2 ประตู No-Frost 9.2 คิว",
      slug: "no-frost-fridge-92q",
      image: "https://voltcraft-final.vercel.app/products/vc-rf-23.png",
      originalPrice: 11500,
      type: "fixed",
      value: 2000,
      quota: 25,
      remaining: 11,
    },
    {
      productId: "prod_purifier_01",
      sku: "VC-AP-H13",
      name: "เครื่องฟอกอากาศ HEPA H13 กรองฝุ่น PM2.5",
      slug: "hepa-h13-air-purifier",
      image: "",
      originalPrice: 4590,
      type: "percent",
      value: 25,
      quota: 50,
      remaining: 14,
    },
    {
      productId: "prod_fryer_01",
      sku: "VC-AF-5L",
      name: "หม้อทอดไร้น้ำมันดิจิทัล ความจุ 5.5 ลิตร",
      slug: "digital-air-fryer-55l",
      image: "",
      originalPrice: 2990,
      type: "fixed",
      value: 700,
      quota: 40,
      remaining: 6,
    },
    {
      productId: "prod_robot_01",
      sku: "VC-RB-LIDAR",
      name: "หุ่นยนต์ดูดฝุ่นถูพื้นอัจฉริยะ ระบบนำทาง LiDAR",
      slug: "lidar-robot-vacuum",
      image: "",
      originalPrice: 12900,
      type: "percent",
      value: 30,
      quota: 20,
      remaining: 3,
    },
  ],
};

function calcSalePrice(item: StorefrontFlashSaleItem): number {
  if (item.type === "percent") {
    return Math.max(0, Math.round(item.originalPrice * (1 - item.value / 100)));
  }
  return Math.max(0, item.originalPrice - item.value);
}

function getTimeLeft(endsAtIso: string) {
  const diff = new Date(endsAtIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { expired: true, hours: "00", minutes: "00", seconds: "00" };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  return {
    expired: false,
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
}

interface FlashSaleSectionProps {
  campaign?: StorefrontFlashSaleCampaign | null;
  viewAllHref?: string;
}

export function FlashSaleSection({
  campaign = DEFAULT_FLASH_SALE_CAMPAIGN,
  viewAllHref = "/flash-sale",
}: FlashSaleSectionProps) {
  const [timeLeft, setTimeLeft] = useState(() =>
    campaign ? getTimeLeft(campaign.endsAt) : { expired: true, hours: "00", minutes: "00", seconds: "00" }
  );

  useEffect(() => {
    if (!campaign) return;
    setTimeLeft(getTimeLeft(campaign.endsAt));
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(campaign.endsAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [campaign]);

  // ซ่อน Section ทันทีถ้าไม่มีแคมเปญ, ไม่มีสินค้า หรือหมดเวลาแล้ว
  if (!campaign || campaign.items.length === 0 || timeLeft.expired) {
    return null;
  }

  return (
    <section
      id="flash-sales"
      aria-label="Flash Sales"
      className="mx-auto max-w-6xl px-3 pt-4 sm:px-4 sm:pt-6 scroll-mt-28"
    >
      <div className="overflow-hidden rounded-2xl border border-brand-200/80 bg-surface shadow-xs">
        {/* Header แถบสีแดงอ่อน + นาฬิกานับถอยหลัง */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-100 bg-gradient-to-r from-brand-50 via-white to-white px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
            <div className="inline-flex items-center gap-1.5">
              <span className="flex size-7 items-center justify-center rounded-lg bg-brand text-white shadow-xs">
                <Flame className="size-4 animate-pulse-flame" />
              </span>
              <h2 className="text-base font-extrabold tracking-tight text-brand sm:text-lg">
                FLASH SALE
              </h2>
            </div>

            {/* นาฬิกานับถอยหลัง */}
            <div className="flex items-center gap-1.5" aria-label="เวลาที่เหลือ">
              <Clock className="hidden size-3.5 text-ink-muted sm:inline" />
              <div className="inline-flex items-center gap-1 font-mono text-xs font-bold text-white">
                <span className="rounded-md bg-ink px-1.5 py-0.5 sm:px-2 sm:py-1">
                  {timeLeft.hours}
                </span>
                <span className="text-ink">:</span>
                <span className="rounded-md bg-ink px-1.5 py-0.5 sm:px-2 sm:py-1">
                  {timeLeft.minutes}
                </span>
                <span className="text-ink">:</span>
                <span className="rounded-md bg-brand px-1.5 py-0.5 sm:px-2 sm:py-1">
                  {timeLeft.seconds}
                </span>
              </div>
            </div>

            <span className="hidden text-xs font-medium text-ink-muted lg:inline">
              • {campaign.name}
            </span>
          </div>

          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-brand-dark sm:text-sm"
          >
            <span>ดูทั้งหมด</span>
            <ChevronRight className="size-4" />
          </Link>
        </div>

        {/* รายการสินค้า Flash Sale: ปัดแนวนอนบนมือถือ, Grid 5 คอลัมน์บน Desktop */}
        <div className="flex gap-3 overflow-x-auto p-3.5 no-scrollbar snap-x snap-mandatory sm:p-4 lg:grid lg:grid-cols-5 lg:overflow-visible">
          {campaign.items.map((item, idx) => {
            const salePrice = calcSalePrice(item);
            const isSoldOut = item.remaining <= 0;
            const remainingPercent =
              item.quota > 0
                ? Math.min(100, Math.max(0, Math.round((item.remaining / item.quota) * 100)))
                : 0;
            const discountLabel =
              item.type === "percent"
                ? `-${item.value}%`
                : `-฿${item.value.toLocaleString()}`;

            const productHref = `/products/${encodeURIComponent(item.slug || item.productId)}`;

            return (
              <Link
                key={item.productId}
                href={productHref}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="group relative flex w-44 shrink-0 snap-start flex-col justify-between overflow-hidden rounded-xl border border-line bg-white transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md lg:w-auto animate-card-in"
              >
                <div>
                  {/* รูปสินค้า + ป้ายส่วนลด */}
                  <div className="relative aspect-square w-full bg-canvas p-3">
                    <span className="absolute left-2 top-2 z-10 inline-flex items-center gap-0.5 rounded-lg bg-brand px-2 py-0.5 text-[11px] font-extrabold text-white shadow-xs">
                      <Zap className="size-3" />
                      {discountLabel}
                    </span>

                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-dashed border-brand-200 bg-brand-50/40 p-2 text-center">
                        <Zap className="size-7 text-brand-400" />
                        <span className="mt-1 font-mono text-[10px] font-semibold text-brand-700">
                          {item.sku || "VOLTCRAFT"}
                        </span>
                      </div>
                    )}

                    {isSoldOut && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/60 backdrop-blur-[1px]">
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-ink">
                          สิทธิ์เต็มแล้ว
                        </span>
                      </div>
                    )}
                  </div>

                  {/* ชื่อรุ่นสินค้า */}
                  <div className="px-3 pt-2.5">
                    <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-semibold leading-snug text-ink group-hover:text-brand sm:text-[13px]">
                      {item.name}
                    </h3>
                  </div>
                </div>

                {/* ราคา + หลอดโควตาคงเหลือ */}
                <div className="space-y-2 p-3 pt-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-extrabold text-brand sm:text-lg">
                      ฿{salePrice.toLocaleString()}
                    </span>
                    <span className="text-[11px] text-ink-muted line-through">
                      ฿{item.originalPrice.toLocaleString()}
                    </span>
                  </div>

                  {/* แถบโควตาคงเหลือ */}
                  <div className="space-y-1">
                    <div className="relative h-4 w-full overflow-hidden rounded-full bg-brand-100">
                      <div
                        style={{ width: `${remainingPercent}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${
                          isSoldOut ? "bg-slate-400" : "bg-brand"
                        }`}
                      />
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-ink">
                        {isSoldOut
                          ? "หมดแล้ว"
                          : item.remaining <= 5
                          ? `ใกล้หมด! เหลือ ${item.remaining} ชิ้น`
                          : `เหลือ ${item.remaining}/${item.quota} ชิ้น`}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}