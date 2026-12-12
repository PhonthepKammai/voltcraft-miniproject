"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { useBrands } from "@/features/brands/hooks/useBrands";
import type {
  BrandSummary,
  BrandView,
} from "@/features/brands/contract/types";
import { useToast } from "@/shared/ui/ToastProvider";
// ปรับ path ให้ตรงกับที่วางไฟล์ BrandSection ในโปรเจกต์
import { BrandSection } from "@/features/brands/components/BrandSection";
import { BrandFormModal } from "./BrandFormModal";
import { BrandTables } from "./BrandTables";

type ReorderFn = (orderedIds: string[]) => Promise<unknown> | void;

/** จำนวนแบรนด์ตัวอย่างที่แสดงเมื่อยังไม่มี Featured เลย */
const PREVIEW_FALLBACK_COUNT = 6;

/** แปลง BrandView (ฝั่ง admin) → BrandSummary (ที่ BrandSection ใช้) */
function toBrandSummary(brand: BrandView): BrandSummary {
  return {
    id: brand.id,
    name: brand.name,
    slug: brand.slug,
    logo: brand.logo ?? "",
    productCount: (brand as BrandView & { productCount?: number }).productCount,
  } as BrandSummary;
}

/**
 * จัดสรร sortOrder ใหม่ให้รายการตามลำดับใหม่ โดย "ใช้ช่อง sortOrder เดิมของกลุ่มนี้"
 * - ไม่ไปชนกับ sortOrder ของแบรนด์ทั่วไป
 * - ใช้ได้แม้ตารางถูกกรอง (เห็นแค่บางส่วน) เพราะสลับกันเองในช่องที่ตัวเองครอบครอง
 * ถ้า sortOrder ซ้ำกัน (เช่นเป็น 0 หมด) จะ fallback เป็นลำดับ 0..n-1
 */
function assignSortOrders(nextList: BrandView[]) {
  const slots = nextList.map((b) => b.sortOrder ?? 0).sort((a, b) => a - b);
  const hasDuplicates = new Set(slots).size !== slots.length;

  return nextList.map((brand, index) => ({
    brand,
    sortOrder: hasDuplicates ? index : slots[index],
  }));
}

export function BrandManagementPage() {
  const toast = useToast();
  const brandsHook = useBrands();
  const {
    brands,
    totalCount,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    featuredOnly,
    setFeaturedOnly,
    isSubmitting,
    updateBrand,
    toggleField,
  } = brandsHook;

  const reorderBrands = (
    brandsHook as typeof brandsHook & { reorderBrands?: ReorderFn }
  ).reorderBrands;

  // แยก "brand ที่กำลังแก้" ออกจาก "โมดัลเปิดอยู่ไหม"
  // เพื่อให้ชื่อใน title ไม่หายระหว่างแอนิเมชันปิดโมดัล
  const [editingBrand, setEditingBrand] = useState<BrandView | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const [isReordering, setIsReordering] = useState(false);
  const [optimisticFeaturedIds, setOptimisticFeaturedIds] = useState<
    string[] | null
  >(null);

  const sortedBrands = useMemo(
    () => [...brands].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [brands],
  );

  const serverFeaturedBrands = useMemo(
    () => sortedBrands.filter((b) => b.isFeatured),
    [sortedBrands],
  );

  // เลิกใช้ลำดับ optimistic เมื่อข้อมูลจากเซิร์ฟเวอร์ตรงกันแล้ว
  useEffect(() => {
    if (!optimisticFeaturedIds || isReordering) return;
    const serverIds = serverFeaturedBrands.map((b) => b.id);
    const isSynced =
      serverIds.length === optimisticFeaturedIds.length &&
      serverIds.every((id, idx) => id === optimisticFeaturedIds[idx]);
    if (isSynced) setOptimisticFeaturedIds(null);
  }, [serverFeaturedBrands, optimisticFeaturedIds, isReordering]);

  const orderedFeaturedBrands = useMemo(() => {
    if (!optimisticFeaturedIds) return serverFeaturedBrands;
    const map = new Map(serverFeaturedBrands.map((b) => [b.id, b]));
    const arranged = optimisticFeaturedIds
      .map((id) => map.get(id))
      .filter((b): b is BrandView => Boolean(b));
    const arrangedIds = new Set(arranged.map((b) => b.id));
    const remaining = serverFeaturedBrands.filter((b) => !arrangedIds.has(b.id));
    return [...arranged, ...remaining];
  }, [serverFeaturedBrands, optimisticFeaturedIds]);

  const otherBrands = useMemo(() => {
    if (featuredOnly) return [];
    const featuredSet = new Set(orderedFeaturedBrands.map((b) => b.id));
    return sortedBrands.filter((b) => !featuredSet.has(b.id));
  }, [sortedBrands, orderedFeaturedBrands, featuredOnly]);

  // ข้อมูลที่ส่งให้ BrandSection (ตัวจริง) — ลำดับตามตาราง Featured
  const previewBrands = useMemo<BrandSummary[]>(() => {
    const source =
      orderedFeaturedBrands.length > 0
        ? orderedFeaturedBrands
        : sortedBrands.slice(0, PREVIEW_FALLBACK_COUNT);
    return source.map(toBrandSummary);
  }, [orderedFeaturedBrands, sortedBrands]);

  const handleReorderFeatured = async (nextList: BrandView[]) => {
    const nextIds = nextList.map((item) => item.id);
    setOptimisticFeaturedIds(nextIds);
    setIsReordering(true);

    try {
      if (reorderBrands) {
        await reorderBrands(nextIds);
        return;
      }

      // fallback: อัปเดตทีละรายการ เฉพาะตัวที่ sortOrder เปลี่ยนจริง
      for (const { brand, sortOrder } of assignSortOrders(nextList)) {
        if (brand.sortOrder === sortOrder) continue;
        await updateBrand(brand.id, {
          name: brand.name,
          slug: brand.slug,
          logo: brand.logo || undefined,
          description: brand.description || undefined,
          isFeatured: brand.isFeatured,
          isActive: brand.isActive,
          sortOrder,
        });
      }
    } catch (e) {
      setOptimisticFeaturedIds(null);
      toast.error(e instanceof Error ? e.message : "จัดลำดับแบรนด์ไม่สำเร็จ");
    } finally {
      setIsReordering(false);
    }
  };

  const openEdit = (brand: BrandView) => {
    setEditingBrand(brand);
    setIsEditOpen(true);
  };

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* หัวข้อหน้า + ปุ่มเพิ่ม Brand
            (useCreateBrand ใน BrandFormModal จัดการสร้างเองอยู่แล้ว จึงไม่ต้องส่ง createBrand เป็น onDone) */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ink">จัดการแบรนด์ (Brands)</h1>
            <p className="text-sm text-ink-muted">
              ทั้งหมด {totalCount} แบรนด์ • Featured {orderedFeaturedBrands.length}{" "}
              รายการ
              {isReordering && " • กำลังอัปเดตลำดับ..."}
            </p>
          </div>

          <BrandFormModal />
        </div>

        {/* พรีวิวหน้าร้าน: ใช้ BrandSection ตัวจริง (โหมด preview = ไม่ลิงก์ไปไหน) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-brand-50 text-brand">
                <Sparkles className="size-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-ink">
                  ตัวอย่างหน้าร้านจริง (BrandSection)
                </h2>
                <p className="text-[11px] text-ink-muted">
                  ชี้เมาส์ที่แถบเพื่อหยุดเลื่อนชั่วคราว • ลำดับอิงตามตาราง Featured ด้านล่าง
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
              {orderedFeaturedBrands.length > 0
                ? "แสดงแบรนด์ Featured"
                : "ตัวอย่างแบรนด์ทั้งหมด"}
            </span>
          </div>

          {previewBrands.length === 0 ? (
            <div className="card px-5 py-8 text-center text-xs text-ink-muted">
              ยังไม่มีแบรนด์สำหรับแสดงตัวอย่าง
            </div>
          ) : (
            <BrandSection
              brands={previewBrands}
              preview
              containerClassName=""
            />
          )}
        </div>

        {/* แถบค้นหาและตัวกรอง */}
        <div className="card flex flex-col justify-between gap-3 p-4 md:flex-row md:items-center">
          <div className="flex-1">
            <input
              type="search"
              className="field"
              placeholder="ค้นหาชื่อแบรนด์, slug หรือคำอธิบาย..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              className="field w-auto"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | "active" | "inactive")
              }
            >
              <option value="all">ทุกสถานะ</option>
              <option value="active">เปิดใช้งาน</option>
              <option value="inactive">ปิดใช้งาน</option>
            </select>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={featuredOnly}
                onChange={(e) => setFeaturedOnly(e.target.checked)}
              />
              <span>เฉพาะ Featured</span>
            </label>
          </div>
        </div>

        {/* ตารางรายการ Brand */}
        <BrandTables
          featuredBrands={orderedFeaturedBrands}
          otherBrands={otherBrands}
          featuredOnly={featuredOnly}
          isReordering={isReordering}
          onReorderFeatured={handleReorderFeatured}
          onToggleField={toggleField}
          onEditBrand={openEdit}
        />
      </div>

      {/* BrandFormModal ตัวเดียวกันในโหมดแก้ไข */}
      <BrandFormModal
        brand={editingBrand}
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onUpdate={updateBrand}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
