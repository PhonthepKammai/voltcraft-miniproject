"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import type { BrandView } from "@/features/brands/contract/types";

interface BrandTablesProps {
  featuredBrands: BrandView[];
  otherBrands: BrandView[];
  featuredOnly: boolean;
  isReordering: boolean;
  onReorderFeatured: (
    nextList: BrandView[],
    movedId: string,
  ) => Promise<void> | void;
  onToggleField: (brand: BrandView, field: "isFeatured" | "isActive") => void;
  onEditBrand: (brand: BrandView) => void;
}

const FLIP_DURATION_MS = 280;
const FLIP_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- ส่วนย่อยที่ใช้ซ้ำในทั้งสองตาราง ---------- */

function BrandIdentity({ brand }: { brand: BrandView }) {
  return (
    <div className="flex items-center gap-3">
      {brand.logo ? (
        <img
          src={brand.logo}
          alt={brand.name}
          className="h-10 w-10 rounded-xl border border-line bg-white p-1 object-contain"
        />
      ) : (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 font-bold text-brand-700">
          {brand.name.charAt(0).toUpperCase()}
        </div>
      )}
      <div>
        <div className="font-semibold text-ink">{brand.name}</div>
        <div className="font-mono text-xs text-ink-muted">/{brand.slug}</div>
      </div>
    </div>
  );
}

function BrandDescription({ brand }: { brand: BrandView }) {
  return (
    <td className="max-w-xs px-5 py-4 text-xs text-ink-muted">
      {brand.description || <span className="italic">ไม่มีคำอธิบาย</span>}
    </td>
  );
}

function StatusButton({
  brand,
  onToggle,
}: {
  brand: BrandView;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
        brand.isActive
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          brand.isActive ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      {brand.isActive ? "ใช้งานอยู่" : "ปิดใช้งาน"}
    </button>
  );
}

function EditButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand-300 hover:text-brand-600"
    >
      แก้ไข
    </button>
  );
}

/* ---------- ตารางหลัก ---------- */

export function BrandTables({
  featuredBrands,
  otherBrands,
  featuredOnly,
  isReordering,
  onReorderFeatured,
  onToggleField,
  onEditBrand,
}: BrandTablesProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [dropPosition, setDropPosition] = useState<"above" | "below" | null>(
    null,
  );
  const [recentlyMovedId, setRecentlyMovedId] = useState<string | null>(null);

  // เก็บ ref ของแต่ละ <tr> (เฉพาะตาราง Featured) และพิกัด Y ก่อนสลับลำดับ สำหรับ FLIP
  const rowRefs = useRef(new Map<string, HTMLTableRowElement>());
  const prevTopsRef = useRef(new Map<string, number>());

  // FLIP: ลำดับเปลี่ยน → ย้ายแถวกลับไปตำแหน่งเดิมทันที แล้วปล่อยให้ transition เลื่อนเข้าที่ใหม่
  useLayoutEffect(() => {
    const prevTops = prevTopsRef.current;
    if (prevTops.size === 0) return;

    if (!prefersReducedMotion()) {
      rowRefs.current.forEach((row, id) => {
        const oldTop = prevTops.get(id);
        if (oldTop === undefined) return;
        const deltaY = oldTop - row.getBoundingClientRect().top;
        if (deltaY === 0) return;

        row.style.transition = "none";
        row.style.transform = `translateY(${deltaY}px)`;
        // บังคับ reflow ให้เบราว์เซอร์รับตำแหน่งเริ่มต้นก่อน ไม่งั้น transition จะไม่เล่น
        void row.offsetHeight;
        row.style.transition = `transform ${FLIP_DURATION_MS}ms ${FLIP_EASING}`;
        row.style.transform = "";
      });
    }

    prevTops.clear();
  }, [featuredBrands]);

  const captureRowPositions = () => {
    const map = new Map<string, number>();
    rowRefs.current.forEach((row, id) => {
      map.set(id, row.getBoundingClientRect().top);
    });
    prevTopsRef.current = map;
  };

  // รีเซ็ตเป็น null ก่อนแล้วค่อยตั้งใหม่ เพื่อให้ animation เล่นซ้ำได้เมื่อย้ายแถวเดิมติดกัน
  const triggerHighlight = (id: string) => {
    setRecentlyMovedId(null);
    requestAnimationFrame(() => setRecentlyMovedId(id));
  };

  const resetDragState = () => {
    setDraggedId(null);
    setDragOverId(null);
    setDropPosition(null);
  };

  const commitReorder = async (nextList: BrandView[], movedId: string) => {
    captureRowPositions();
    triggerHighlight(movedId);
    await onReorderFeatured(nextList, movedId);
  };

  const moveFeaturedByOffset = async (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (
      targetIndex < 0 ||
      targetIndex >= featuredBrands.length ||
      isReordering
    ) {
      return;
    }

    const nextList = [...featuredBrands];
    const [moved] = nextList.splice(index, 1);
    nextList.splice(targetIndex, 0, moved);
    await commitReorder(nextList, moved.id);
  };

  const handleDropOnFeatured = async (targetId: string) => {
    const sourceId = draggedId;
    const position = dropPosition;
    resetDragState();

    if (!sourceId || sourceId === targetId || isReordering) return;

    const fromIndex = featuredBrands.findIndex((b) => b.id === sourceId);
    if (fromIndex === -1) return;

    const nextList = [...featuredBrands];
    const [moved] = nextList.splice(fromIndex, 1);

    let insertIndex = nextList.findIndex((b) => b.id === targetId);
    if (insertIndex === -1) return;
    if (position === "below") insertIndex += 1;

    nextList.splice(insertIndex, 0, moved);
    await commitReorder(nextList, moved.id);
  };

  return (
    <div className="space-y-6">
      {/* ตารางเฉพาะ Featured (จัดลำดับได้เฉพาะตารางนี้) */}
      <section className="card overflow-hidden border-brand-200/80">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-brand-50/35 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-ink sm:text-base">
              ตารางแบรนด์ Featured (ลากหรือกดเลื่อนลำดับได้)
            </h2>
            <p className="text-xs text-ink-muted">
              จัดลำดับได้เฉพาะในตาราง Featured ({featuredBrands.length} รายการ)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-canvas text-xs font-semibold uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3.5">ลำดับ</th>
                <th className="px-5 py-3.5">แบรนด์ & โลโก้</th>
                <th className="px-5 py-3.5">รายละเอียด</th>
                <th className="px-5 py-3.5">Featured</th>
                <th className="px-5 py-3.5">สถานะ</th>
                <th className="px-5 py-3.5 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {featuredBrands.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-ink-muted"
                  >
                    ยังไม่มีแบรนด์ Featured ตามเงื่อนไขที่เลือก
                  </td>
                </tr>
              ) : (
                featuredBrands.map((brand, index) => {
                  const isDragging = draggedId === brand.id;
                  const isDragTarget =
                    dragOverId === brand.id && draggedId !== brand.id;
                  const isRecentlyMoved = recentlyMovedId === brand.id;

                  return (
                    <tr
                      key={brand.id}
                      ref={(el) => {
                        if (el) rowRefs.current.set(brand.id, el);
                        else rowRefs.current.delete(brand.id);
                      }}
                      draggable={!isReordering}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        // Firefox ต้องมี setData ไม่งั้นลากไม่เริ่ม
                        e.dataTransfer.setData("text/plain", brand.id);
                        setDraggedId(brand.id);
                      }}
                      onDragOver={(e) => {
                        if (!draggedId) return;
                        e.preventDefault();
                        const rect = e.currentTarget.getBoundingClientRect();
                        const nextPos =
                          e.clientY - rect.top < rect.height / 2
                            ? "above"
                            : "below";
                        if (dragOverId !== brand.id) setDragOverId(brand.id);
                        if (dropPosition !== nextPos) setDropPosition(nextPos);
                      }}
                      onDragLeave={() => {
                        if (dragOverId === brand.id) {
                          setDragOverId(null);
                          setDropPosition(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        void handleDropOnFeatured(brand.id);
                      }}
                      onDragEnd={resetDragState}
                      onAnimationEnd={(e) => {
                        // ฟังเฉพาะ animation ของแถวเอง ไม่ใช่ของลูกที่ bubble ขึ้นมา
                        if (e.target === e.currentTarget && isRecentlyMoved) {
                          setRecentlyMovedId(null);
                        }
                      }}
                      className={`relative will-change-transform ${
                        isDragging
                          ? "scale-[0.99] bg-brand-50/70 opacity-50 shadow-inner"
                          : isDragTarget
                            ? dropPosition === "above"
                              ? "border-t-2 border-t-brand bg-brand-50/35"
                              : "border-b-2 border-b-brand bg-brand-50/35"
                            : "hover:bg-slate-50/80"
                      } ${isRecentlyMoved ? "animate-row-moved" : ""}`}
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            title="ลากเพื่อเรียงลำดับเฉพาะตาราง Featured"
                            className="cursor-grab rounded-lg p-1 text-ink-muted transition-transform hover:scale-110 hover:bg-canvas hover:text-brand active:scale-95 active:cursor-grabbing"
                          >
                            <GripVertical className="size-4" />
                          </span>

                          <span className="min-w-6 font-mono text-xs font-semibold text-ink">
                            #{index + 1}
                          </span>

                          <div className="flex flex-col gap-0.5">
                            <button
                              type="button"
                              disabled={index === 0 || isReordering}
                              onClick={() => void moveFeaturedByOffset(index, -1)}
                              aria-label={`เลื่อน ${brand.name} ขึ้น`}
                              title="เลื่อนขึ้น"
                              className="rounded p-0.5 text-ink-muted transition-all hover:bg-brand-50 hover:text-brand active:scale-90 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <ArrowUp className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={
                                index === featuredBrands.length - 1 ||
                                isReordering
                              }
                              onClick={() => void moveFeaturedByOffset(index, 1)}
                              aria-label={`เลื่อน ${brand.name} ลง`}
                              title="เลื่อนลง"
                              className="rounded p-0.5 text-ink-muted transition-all hover:bg-brand-50 hover:text-brand active:scale-90 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <ArrowDown className="size-3.5" />
                            </button>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <BrandIdentity brand={brand} />
                      </td>

                      <BrandDescription brand={brand} />

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => onToggleField(brand, "isFeatured")}
                          className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-100"
                        >
                          Featured ★
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <StatusButton
                          brand={brand}
                          onToggle={() => onToggleField(brand, "isActive")}
                        />
                      </td>

                      <td className="px-5 py-4 text-right">
                        <EditButton onClick={() => onEditBrand(brand)} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ตารางแบรนด์ทั่วไป / รายการอื่นๆ (จัดลำดับไม่ได้) */}
      {!featuredOnly && (
        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas/50 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-bold text-ink sm:text-base">
                แบรนด์ทั่วไป / รายการอื่นๆ ({otherBrands.length} รายการ)
              </h2>
              <p className="text-xs text-ink-muted">
                กดปุ่ม &ldquo;ทั่วไป&rdquo; เพื่อย้ายไปเป็น Featured และจัดลำดับในตารางด้านบน
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-xs font-semibold uppercase text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">แบรนด์ & โลโก้</th>
                  <th className="px-5 py-3.5">รายละเอียด</th>
                  <th className="px-5 py-3.5">Featured</th>
                  <th className="px-5 py-3.5">สถานะ</th>
                  <th className="px-5 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {otherBrands.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-8 text-center text-xs text-ink-muted"
                    >
                      ไม่มีแบรนด์ทั่วไปตามเงื่อนไขที่เลือก
                    </td>
                  </tr>
                ) : (
                  otherBrands.map((brand) => (
                    <tr
                      key={brand.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4">
                        <BrandIdentity brand={brand} />
                      </td>
                      <BrandDescription brand={brand} />
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => onToggleField(brand, "isFeatured")}
                          className="rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-brand-300 hover:text-brand-600"
                        >
                          ทั่วไป
                        </button>
                      </td>
                      <td className="px-5 py-4">
                        <StatusButton
                          brand={brand}
                          onToggle={() => onToggleField(brand, "isActive")}
                        />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <EditButton onClick={() => onEditBrand(brand)} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
