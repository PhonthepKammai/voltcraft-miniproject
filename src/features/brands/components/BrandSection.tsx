"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Award, ChevronRight } from "lucide-react";
import type { BrandSummary } from "@/features/brands/contract/types";

export const DEFAULT_STOREFRONT_BRANDS: BrandSummary[] = [
  {
    id: "brand_daikin",
    name: "Daikin",
    slug: "daikin",
    logo: "",
    productCount: 8,
  },
  {
    id: "brand_mitsubishi",
    name: "Mitsubishi Electric",
    slug: "mitsubishi-electric",
    logo: "",
    productCount: 7,
  },
  {
    id: "brand_lg",
    name: "LG",
    slug: "lg",
    logo: "",
    productCount: 6,
  },
  {
    id: "brand_samsung",
    name: "Samsung",
    slug: "samsung",
    logo: "",
    productCount: 5,
  },
  {
    id: "brand_sharp",
    name: "Sharp",
    slug: "sharp",
    logo: "",
    productCount: 4,
  },
  {
    id: "brand_philips",
    name: "Philips",
    slug: "philips",
    logo: "",
    productCount: 5,
  },
];

/** ขนาดการ์ด (w-40) + ช่องไฟ (gap-3) หน่วย px — ใช้คำนวณจำนวนรอบที่ต้องซ้ำ */
const CARD_WIDTH = 160;
const CARD_GAP = 12;
/** ความกว้างขั้นต่ำที่ 1 กลุ่มต้องเต็ม เพื่อไม่ให้เกิดช่องว่างบนจอกว้างมาก */
const MIN_FILL_WIDTH = 2560;
/** ความเร็วเลื่อนเริ่มต้น (px ต่อวินาที) */
const DEFAULT_SPEED = 40;

function buildBrandPath(brand: BrandSummary, useNameAsSegment = false): string {
  const segment = useNameAsSegment ? brand.name : brand.slug || brand.name;
  return `/brand/${encodeURIComponent(segment)}`;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}

interface BrandSectionProps {
  brands?: BrandSummary[];
  allBrandsHref?: string;
  useNameAsSegment?: boolean;
  /** จำกัดจำนวนแบรนด์ที่นำมาเลื่อน (ค่าเริ่มต้น 12) */
  maxItems?: number;
  /** ความเร็วเลื่อน หน่วย px/วินาที */
  speed?: number;
  /** โหมดพรีวิว (หน้า admin): ไม่ลิงก์ไปไหน แต่หน้าตาและแอนิเมชันเหมือนหน้าร้านจริง */
  preview?: boolean;
  /** คลาสของ <section> ด้านนอก (ใส่ "" เพื่อใช้ฝังในคอนเทนเนอร์อื่นโดยไม่มี margin/padding) */
  containerClassName?: string;
}

export function BrandSection({
  brands = DEFAULT_STOREFRONT_BRANDS,
  allBrandsHref = "/brands",
  useNameAsSegment = false,
  maxItems = 12,
  speed = DEFAULT_SPEED,
  preview = false,
  containerClassName = "mx-auto max-w-6xl px-3 pt-4 sm:px-4 sm:pt-6",
}: BrandSectionProps) {
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

  const visibleBrands = useMemo(
    () => brands.slice(0, maxItems),
    [brands, maxItems],
  );

  /**
   * Marquee วนลูปเนียนต้องมี "กลุ่ม" ที่เหมือนกัน 2 ชุดต่อกัน แล้วเลื่อนไป -50%
   * แต่ถ้า 1 กลุ่มแคบกว่าความกว้างหน้าจอ จะเห็นช่องว่าง
   * จึงซ้ำรายการภายในกลุ่มให้กว้างพอ (repeat) ก่อน แล้วค่อยทำเป็น 2 กลุ่ม
   */
  const { loopItems, duration } = useMemo(() => {
    const count = visibleBrands.length;
    if (count === 0) return { loopItems: [], duration: 0 };

    const unitWidth = count * (CARD_WIDTH + CARD_GAP);
    const repeat = Math.max(1, Math.ceil(MIN_FILL_WIDTH / unitWidth));
    const groupWidth = unitWidth * repeat;

    const items = Array.from({ length: repeat }, (_, r) =>
      visibleBrands.map((brand) => ({
        brand,
        key: `${r}-${brand.id}`,
        isRepeat: r > 0,
      })),
    ).flat();

    return {
      loopItems: items,
      duration: Math.max(12, groupWidth / Math.max(speed, 1)),
    };
  }, [visibleBrands, speed]);

  if (visibleBrands.length === 0) {
    return null;
  }

  const itemClass =
    "group flex w-40 shrink-0 flex-col items-center justify-center rounded-xl border border-line bg-white px-3 py-3 text-center shadow-2xs transition-all duration-200 hover:border-brand-300 hover:shadow-xs focus-visible:outline-2 focus-visible:outline-brand";

  const renderCardContent = (brand: BrandSummary) => {
    const hasValidLogo = Boolean(brand.logo?.trim()) && !brokenLogos[brand.id];

    return (
      <>
        <div className="flex h-11 w-full items-center justify-center px-2">
          {hasValidLogo ? (
            <img
              src={brand.logo}
              alt={brand.name}
              loading="lazy"
              draggable={false}
              onError={() =>
                setBrokenLogos((prev) => ({ ...prev, [brand.id]: true }))
              }
              className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
            />
          ) : (
            <span className="inline-flex items-center gap-1.5 font-extrabold tracking-tight text-ink transition-colors group-hover:text-brand">
              <span className="flex size-6 items-center justify-center rounded-md bg-brand-50 text-[11px] font-black text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                {getInitials(brand.name)}
              </span>
              <span className="truncate text-xs sm:text-sm">
                {brand.name.split(" ")[0]}
              </span>
            </span>
          )}
        </div>

        <span className="mt-1.5 line-clamp-1 text-xs font-semibold text-ink transition-colors group-hover:text-brand">
          {brand.name}
        </span>

        {typeof brand.productCount === "number" && (
          <span className="mt-0.5 text-[11px] text-ink-muted">
            {brand.productCount.toLocaleString()} รายการ
          </span>
        )}
      </>
    );
  };

  const allLinkClass =
    "inline-flex items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-brand-dark sm:text-sm";

  return (
    <section aria-label="แบรนด์ชั้นนำ" className={containerClassName}>
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-brand-50 text-brand">
              <Award className="size-4" />
            </span>
            <h2 className="text-sm font-bold text-ink sm:text-base">
              แบรนด์ชั้นนำ
            </h2>
          </div>

          {preview ? (
            <span className={allLinkClass}>
              <span>ดูทั้งหมด</span>
              <ChevronRight className="size-4" />
            </span>
          ) : (
            <Link href={allBrandsHref} className={allLinkClass}>
              <span>ดูทั้งหมด</span>
              <ChevronRight className="size-4" />
            </Link>
          )}
        </div>

        {/*
          Marquee
          - หยุดเมื่อ hover / โฟกัสด้วยคีย์บอร์ด
          - ขอบซ้าย-ขวาจางหาย
          - ถ้าผู้ใช้ตั้ง reduced-motion: ไม่เลื่อน และเลื่อนด้วยมือแทน (ซ่อนชุดที่ซ้ำ)
        */}
        <div
          className="group/marquee relative overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]"
        >
          <div
            className="animate-brand-marquee flex w-max group-hover/marquee:[animation-play-state:paused] group-focus-within/marquee:[animation-play-state:paused] motion-reduce:animate-none"
            style={{ animationDuration: `${duration}s` }}
          >
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy === 1 ? true : undefined}
                className={`flex shrink-0 items-center gap-3 pr-3 ${
                  copy === 1 ? "motion-reduce:hidden" : ""
                }`}
              >
                {loopItems.map(({ brand, key, isRepeat }) => {
                  const isClone = copy === 1 || isRepeat;

                  return (
                    <li
                      key={key}
                      aria-hidden={isClone ? true : undefined}
                      className={isRepeat ? "motion-reduce:hidden" : undefined}
                    >
                      {preview ? (
                        <div className={itemClass}>
                          {renderCardContent(brand)}
                        </div>
                      ) : (
                        <Link
                          href={buildBrandPath(brand, useNameAsSegment)}
                          tabIndex={isClone ? -1 : undefined}
                          className={itemClass}
                        >
                          {renderCardContent(brand)}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
