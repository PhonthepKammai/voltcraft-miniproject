"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Award, ChevronRight } from "lucide-react";
import { BrandSummary } from "@/features/brands/contract/types";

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

function buildBrandPath(brand: BrandSummary, useNameAsSegment = false): string {
  const segment = useNameAsSegment ? brand.name : brand.slug || brand.name;
  return `/brand/${encodeURIComponent(segment)}`;
}

interface BrandSectionProps {
  brands?: BrandSummary[];
  allBrandsHref?: string;
  useNameAsSegment?: boolean;
}

export function BrandSection({
  brands = DEFAULT_STOREFRONT_BRANDS,
  allBrandsHref = "/brands",
  useNameAsSegment = false,
}: BrandSectionProps) {
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

  // แสดง 6 แบรนด์หลักบนหน้าแรก
  const visibleBrands = brands.slice(0, 6);

  if (visibleBrands.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="แบรนด์ชั้นนำ"
      className="mx-auto max-w-6xl px-3 pt-4 sm:px-4 sm:pt-6"
    >
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-brand-50 text-brand">
              <Award className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-ink sm:text-base">
                แบรนด์ชั้นนำ
              </h2>
            </div>
          </div>

          <Link
            href={allBrandsHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-brand-dark sm:text-sm"
          >
            <span>ดูทั้งหมด</span>
            <ChevronRight className="size-4" />
          </Link>
        </div>

        {/* ตารางแบรนด์: มือถือ 3 คอลัมน์, จอใหญ่ 6 คอลัมน์ */}
        <div className="grid grid-cols-3 divide-x divide-y divide-line md:grid-cols-6 md:divide-y-0">
          {visibleBrands.map((brand, index) => {
            const hasValidLogo =
              Boolean(brand.logo?.trim()) && !brokenLogos[brand.id];
            const initials = brand.name
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w.charAt(0).toUpperCase())
              .join("");

            return (
              <Link
                key={brand.id}
                href={buildBrandPath(brand, useNameAsSegment)}
                style={{ animationDelay: `${index * 45}ms` }}
                className="group flex flex-col items-center justify-center bg-surface px-2.5 py-4 text-center transition-colors hover:bg-brand-50/40 sm:px-3 sm:py-5 animate-card-in"
              >
                {/* กรอบโลโก้แบรนด์ */}
                <div className="flex h-12 w-full max-w-[116px] items-center justify-center rounded-xl border border-line bg-white px-2.5 py-1.5 shadow-2xs transition-all duration-200 group-hover:border-brand-300 group-hover:shadow-xs sm:h-14">
                  {hasValidLogo ? (
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      onError={() =>
                        setBrokenLogos((prev) => ({
                          ...prev,
                          [brand.id]: true,
                        }))
                      }
                      className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-extrabold tracking-tight text-ink transition-colors group-hover:text-brand">
                      <span className="flex size-6 items-center justify-center rounded-md bg-brand-50 text-[11px] font-black text-brand group-hover:bg-brand group-hover:text-white transition-colors">
                        {initials}
                      </span>
                      <span className="truncate text-xs sm:text-sm">
                        {brand.name.split(" ")[0]}
                      </span>
                    </span>
                  )}
                </div>

                {/* ชื่อแบรนด์เต็ม */}
                <span className="mt-2 line-clamp-1 text-xs font-semibold text-ink transition-colors group-hover:text-brand">
                  {brand.name}
                </span>

                {typeof brand.productCount === "number" && (
                  <span className="mt-0.5 text-[11px] text-ink-muted">
                    {brand.productCount.toLocaleString()} รายการ
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
