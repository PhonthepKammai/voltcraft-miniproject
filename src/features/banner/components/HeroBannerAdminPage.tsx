"use client";

import React, { useState } from "react";
import { ArrowUpDown, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/shared/ui/ToastProvider";
import { useHeroBanners } from "@/features/banner/hooks/useHeroBanners";
import { HeroBanner, HeroBannerFormPayload } from "@/features/banner/types";
import { HeroBannerFormModal } from "./HeroBannerFormModal";
import { HeroBannerSection } from "./HeroBannerSection";

export function HeroBannerAdminPage() {
  const toast = useToast();
  const {
    banners,
    activeBanners,
    isSubmitting,
    createBanner,
    updateBanner,
    toggleBannerStatus,
    deleteBanner,
  } = useHeroBanners();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<HeroBanner | null>(null);
  const [showLiveStorePreview, setShowLiveStorePreview] = useState(true);

  const openCreate = () => {
    setEditingBanner(null);
    setIsFormOpen(true);
  };

  const openEdit = (banner: HeroBanner) => {
    setEditingBanner(banner);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (payload: HeroBannerFormPayload) => {
    if (editingBanner) {
      await updateBanner(editingBanner._id, payload);
    } else {
      await createBanner(payload);
    }
  };

  const handleToggleStatus = async (banner: HeroBanner) => {
    try {
      await toggleBannerStatus(banner);
      toast.success(
        banner.status === "active"
          ? `ซ่อนแบนเนอร์ "${banner.title}" แล้ว`
          : `เปิดแสดงแบนเนอร์ "${banner.title}" บนหน้าแรกแล้ว`
      );
    } catch {
      toast.error("เปลี่ยนสถานะแบนเนอร์ไม่สำเร็จ");
    }
  };

  const handleDelete = async (banner: HeroBanner) => {
    try {
      await deleteBanner(banner._id);
      toast.success(`ลบแบนเนอร์ "${banner.title}" เรียบร้อย`);
    } catch {
      toast.error("ลบแบนเนอร์ไม่สำเร็จ");
    }
  };

  const nextOrder =
    banners.length > 0 ? Math.max(...banners.map((b) => b.order)) + 1 : 1;

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">จัดการ Hero Banner</h1>
            <p className="text-sm text-ink-muted">
              ทั้งหมด {banners.length} แบนเนอร์ • กำลังแสดงบนหน้าแรก {activeBanners.length} รายการ
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLiveStorePreview((v) => !v)}
              className="btn-outline py-2 px-3 text-xs"
            >
              {showLiveStorePreview ? (
                <>
                  <EyeOff className="size-3.5" />
                  <span>ซ่อนตัวอย่างหน้าแรก</span>
                </>
              ) : (
                <>
                  <Eye className="size-3.5" />
                  <span>ดูตัวอย่างหน้าแรก</span>
                </>
              )}
            </button>

            <button type="button" onClick={openCreate} className="btn-primary">
              <Plus className="size-4" />
              <span>เพิ่ม Hero Banner</span>
            </button>
          </div>
        </div>

        {/* แสดงตัวอย่าง Carousel ของจริงที่แสดงบนหน้าแรก */}
        {showLiveStorePreview && (
          <div className="card overflow-hidden pb-5 bg-surface">
            <div className="flex items-center justify-between border-b border-line px-5 py-3 text-xs">
              <span className="font-bold text-ink">
                ตัวอย่างการแสดงผลจริงบนหน้าแรก ({activeBanners.length} แบนเนอร์ที่ Active)
              </span>
              <span className="text-ink-muted">เรียงตามลำดับ (order)</span>
            </div>
            <HeroBannerSection banners={activeBanners} />
          </div>
        )}

        {/* รายการแบนเนอร์ทั้งหมด */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {banners.map((banner) => (
            <article
              key={banner._id}
              className="card overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/9] w-full bg-slate-100">
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-lg bg-ink/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
                    <ArrowUpDown className="size-3" />
                    ลำดับ #{banner.order}
                  </span>
                  <span
                    className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      banner.status === "active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {banner.status === "active" ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="p-4 space-y-1.5">
                  {banner.badgeText && (
                    <span className="inline-block rounded-md bg-brand-50 border border-brand-200 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                      {banner.badgeText}
                    </span>
                  )}
                  <h2 className="font-bold text-ink line-clamp-1">{banner.title}</h2>
                  {banner.subtitle && (
                    <p className="text-xs text-ink-muted line-clamp-2">
                      {banner.subtitle}
                    </p>
                  )}
                  <div className="pt-1 font-mono text-[11px] text-ink-muted truncate">
                    ปลายทาง: {banner.href}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-1.5 border-t border-line px-4 py-3 bg-canvas/50">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleToggleStatus(banner)}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                >
                  {banner.status === "active" ? (
                    <>
                      <EyeOff className="size-3.5" />
                      <span>ซ่อน</span>
                    </>
                  ) : (
                    <>
                      <Eye className="size-3.5" />
                      <span>แสดง</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openEdit(banner)}
                  className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-600 hover:text-white transition-colors"
                >
                  <Pencil className="size-3.5" />
                  <span>แก้ไข</span>
                </button>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleDelete(banner)}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-50 transition-colors"
                >
                  <Trash2 className="size-3.5" />
                  <span>ลบ</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <HeroBannerFormModal
        isOpen={isFormOpen}
        editingBanner={editingBanner}
        nextOrder={nextOrder}
        isSubmitting={isSubmitting}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}