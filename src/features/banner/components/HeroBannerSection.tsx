"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { HeroBanner } from "@/features/banner/types";

interface Props {
  banners: HeroBanner[];
}

export function HeroBannerSection({ banners }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (activeIndex >= banners.length) {
      setActiveIndex(0);
    }
  }, [banners.length, activeIndex]);

  if (banners.length === 0) return null;

  const current = banners[activeIndex] ?? banners[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  const displayImage = current.mobileImageUrl?.trim()
    ? current.mobileImageUrl
    : current.imageUrl;

  return (
    <section
      aria-label="แบนเนอร์โปรโมชันหลัก"
      className="mx-auto max-w-6xl px-3 pt-3 sm:px-4 sm:pt-5"
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-ink shadow-md sm:aspect-[21/9]"
      >
        {/* รูปภาพแบนเนอร์ (รองรับรูปแยกสำหรับมือถือถ้ามี) */}
        {current.mobileImageUrl?.trim() ? (
          <>
            <img
              src={current.mobileImageUrl}
              alt={current.title}
              className="h-full w-full object-cover sm:hidden"
            />
            <img
              src={current.imageUrl}
              alt={current.title}
              className="hidden h-full w-full object-cover sm:block"
            />
          </>
        ) : (
          <img
            src={displayImage}
            alt={current.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        )}

        {/* Gradient Overlay เพื่อให้อ่านข้อความชัดเจน */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/45 to-transparent sm:bg-gradient-to-r sm:from-ink/85 sm:via-ink/45 sm:to-transparent" />

        {/* เนื้อหาและปุ่ม CTA */}
        <div className="relative z-10 flex h-full flex-col justify-end p-4 sm:max-w-xl sm:justify-center sm:p-10">
          {current.badgeText && (
            <span className="mb-2 inline-flex w-fit items-center gap-1 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs sm:text-xs">
              <Sparkles className="size-3" />
              {current.badgeText}
            </span>
          )}

          <h1 className="line-clamp-2 text-lg font-extrabold leading-snug text-white sm:text-3xl sm:leading-tight">
            {current.title}
          </h1>

          {current.subtitle && (
            <p className="mt-1.5 line-clamp-2 text-xs text-white/85 sm:mt-2.5 sm:text-sm">
              {current.subtitle}
            </p>
          )}

          <div className="mt-3 sm:mt-5">
            <Link
              href={current.href}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-brand-dark sm:px-5 sm:py-2.5 sm:text-sm"
            >
              <span>{current.ctaLabel || "ดูรายละเอียด"}</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        {/* ปุ่มเลื่อนซ้าย-ขวา (แสดงบนจอใหญ่และเมื่อมีหลายแบนเนอร์) */}
        {banners.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="แบนเนอร์ก่อนหน้า"
              className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-ink/60 p-2 text-white backdrop-blur-xs transition-colors hover:bg-ink sm:flex"
            >
              <ChevronLeft className="size-5" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="แบนเนอร์ถัดไป"
              className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-ink/60 p-2 text-white backdrop-blur-xs transition-colors hover:bg-ink sm:flex"
            >
              <ChevronRight className="size-5" />
            </button>

            {/* จุดบอกตำแหน่ง (Pagination Dots) */}
            <div className="absolute bottom-3 right-4 z-20 flex items-center gap-1.5 sm:bottom-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2">
              {banners.map((b, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={b._id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`ไปยังแบนเนอร์ที่ ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      active
                        ? "w-6 bg-brand"
                        : "w-2 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}