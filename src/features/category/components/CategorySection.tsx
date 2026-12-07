"use client";

import React from "react";
import Link from "next/link";
import {
  AirVent,
  ChevronRight,
  CookingPot,
  Refrigerator,
  Sparkles,
  WashingMachine,
  Wind,
  Zap,
} from "lucide-react";
import {
  CategoryIconKey,
  StorefrontCategory,
} from "@/features/category/types";

export const DEFAULT_STOREFRONT_CATEGORIES: StorefrontCategory[] = [
  {
    _id: "cat_air",
    name: "เครื่องปรับอากาศ",
    slug: "air-conditioner",
    count: 6,
    iconKey: "air-conditioner",
  },
  {
    _id: "cat_fridge",
    name: "ตู้เย็น",
    slug: "refrigerator",
    count: 5,
    iconKey: "refrigerator",
  },
  {
    _id: "cat_clean",
    name: "เครื่องทำความสะอาด",
    slug: "cleaning",
    count: 7,
    iconKey: "cleaning",
  },
  {
    _id: "cat_kitchen",
    name: "เครื่องใช้ในครัว",
    slug: "kitchen",
    count: 9,
    iconKey: "kitchen",
  },
  {
    _id: "cat_purifier",
    name: "เครื่องฟอกอากาศ",
    slug: "air-purifier",
    count: 5,
    iconKey: "air-purifier",
  },
  {
    _id: "cat_washer",
    name: "เครื่องซักผ้า",
    slug: "washing-machine",
    count: 8,
    iconKey: "washing-machine",
  },
];

function renderCategoryIcon(iconKey: CategoryIconKey | undefined) {
  const iconClass =
    "size-6 text-brand transition-transform duration-200 group-hover:scale-110";

  switch (iconKey) {
    case "air-conditioner":
      return <AirVent className={iconClass} />;
    case "refrigerator":
      return <Refrigerator className={iconClass} />;
    case "cleaning":
      return <Sparkles className={iconClass} />;
    case "kitchen":
      return <CookingPot className={iconClass} />;
    case "air-purifier":
      return <Wind className={iconClass} />;
    case "washing-machine":
      return <WashingMachine className={iconClass} />;
    default:
      return <Zap className={iconClass} />;
  }
}

function buildCategoryPath(cat: StorefrontCategory, useNameAsSegment = false): string {
  const segment = useNameAsSegment ? cat.name : cat.slug || cat.name;
  return `/category/${encodeURIComponent(segment)}`;
}

interface CategorySectionProps {
  categories?: StorefrontCategory[];
  allCategoriesHref?: string;
  useNameAsSegment?: boolean;
}

export function CategorySection({
  categories = DEFAULT_STOREFRONT_CATEGORIES,
  allCategoriesHref = "/categories",
  useNameAsSegment = false,
}: CategorySectionProps) {
  // แสดงแค่ 6 รายการแรก และไม่มีหมวดหมู่ "ทั้งหมด"
  const visibleCategories = categories.slice(0, 6);

  return (
    <section
      aria-label="หมวดหมู่เครื่องใช้ไฟฟ้า"
      className="mx-auto max-w-6xl px-3 pt-4 sm:px-4 sm:pt-6"
    >
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
        {/* หัวข้อ Section + ปุ่มดูหมวดหมู่ทั้งหมด (/categories) */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-4 w-1 rounded-full bg-brand" />
            <h2 className="text-sm font-bold text-ink sm:text-base">หมวดหมู่</h2>
          </div>

          <Link
            href={allCategoriesHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand transition-colors hover:text-brand-dark sm:text-sm"
          >
            <span>ดูทั้งหมด</span>
            <ChevronRight className="size-4" />
          </Link>
        </div>

        {/* ตาราง 6 หมวดหมู่: มือถือ 3 คอลัมน์ (2 แถว), จอใหญ่ 6 คอลัมน์ */}
        <div className="grid grid-cols-3 divide-x divide-y divide-line md:grid-cols-6 md:divide-y-0">
          {visibleCategories.map((cat, index) => (
            <Link
              key={cat._id}
              href={buildCategoryPath(cat, useNameAsSegment)}
              style={{ animationDelay: `${index * 45}ms` }}
              className="group relative flex flex-col items-center justify-center bg-surface px-2 py-4 text-center transition-colors hover:bg-brand-50/40 sm:px-3 sm:py-6 animate-card-in"
            >
              <div className="flex size-12 items-center justify-center rounded-full bg-brand-50 transition-all duration-200 group-hover:bg-brand group-hover:shadow-sm group-hover:ring-4 group-hover:ring-brand/15 sm:size-14">
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="size-7 object-contain sm:size-8"
                  />
                ) : (
                  <span className="[&_svg]:group-hover:text-white">
                    {renderCategoryIcon(cat.iconKey)}
                  </span>
                )}
              </div>

              <span className="mt-2.5 line-clamp-1 text-xs font-semibold text-ink transition-colors group-hover:text-brand sm:mt-3 sm:text-sm">
                {cat.name}
              </span>

              <span className="mt-0.5 text-[11px] text-ink-muted sm:text-xs">
                {cat.count.toLocaleString()} รายการ
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}