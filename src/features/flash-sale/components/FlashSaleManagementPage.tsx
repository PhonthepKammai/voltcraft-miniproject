"use client";

import React, { useState } from "react";
import { Ban, CalendarClock, Eye, Flame, Pencil, Rocket, Trash2 } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { useToast } from "@/shared/ui/ToastProvider";
import { useFlashSales } from "@/features/flash-sale/hooks/useFlashSales";
import {
  FlashSale,
  FlashSaleFormPayload,
  FlashSaleStatus,
} from "@/features/flash-sale/types";
import { FlashSaleFormModal } from "./FlashSaleFormModal";
import { FlashSaleDetailModal } from "./FlashSaleDetailModal";
import { FlashSaleStatusBadge } from "./FlashSaleStatusBadge";

export function FlashSaleManagementPage() {
  const toast = useToast();
  const {
    flashSales,
    totalCount,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    isSubmitting,
    createFlashSale,
    updateFlashSale,
    changeFlashSaleStatus,
    deleteFlashSale,
  } = useFlashSales();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<FlashSale | null>(null);
  const [detailSale, setDetailSale] = useState<FlashSale | null>(null);
  const [deletingSale, setDeletingSale] = useState<FlashSale | null>(null);

  const openCreate = () => {
    setEditingSale(null);
    setIsFormOpen(true);
  };

  const openEdit = (sale: FlashSale) => {
    setEditingSale(sale);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (payload: FlashSaleFormPayload) => {
    if (editingSale) {
      await updateFlashSale(editingSale._id, payload);
    } else {
      await createFlashSale(payload);
    }
  };

  const handleStatusChange = async (sale: FlashSale, nextStatus: FlashSaleStatus) => {
    try {
      await changeFlashSaleStatus(sale, nextStatus);
      toast.success(
        nextStatus === "active"
          ? `เผยแพร่แคมเปญ "${sale.name}" แล้ว`
          : `ยกเลิกแคมเปญ "${sale.name}" แล้ว`
      );
    } catch {
      toast.error("เปลี่ยนสถานะแคมเปญไม่สำเร็จ");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingSale) return;
    const targetName = deletingSale.name;
    try {
      await deleteFlashSale(deletingSale._id);
      toast.success(`ลบแคมเปญ "${targetName}" เรียบร้อย`);
      setDeletingSale(null);
    } catch {
      toast.error("ลบแคมเปญไม่สำเร็จ");
    }
  };

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">จัดการ Flash Sale</h1>
            <p className="text-sm text-ink-muted">
              ทั้งหมด {totalCount} แคมเปญ • แสดง {flashSales.length} รายการ
            </p>
          </div>
          <button onClick={openCreate} className="btn-primary self-start sm:self-auto">
            <Flame className="size-4" />
            <span>สร้าง Flash Sale</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="card p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8">
            <input
              type="search"
              className="field"
              placeholder="ค้นหาชื่อแคมเปญ, Product ID หรือชื่อสินค้า..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="sm:col-span-4">
            <select
              className="field"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as FlashSaleStatus | "all")
              }
            >
              <option value="all">ทุกสถานะแคมเปญ</option>
              <option value="active">Active (เผยแพร่)</option>
              <option value="draft">Draft (แบบร่าง)</option>
              <option value="cancelled">Cancelled (ยกเลิก)</option>
            </select>
          </div>
        </div>

        {/* รายการ Flash Sale */}
        {flashSales.length === 0 ? (
          <div className="card p-12 text-center text-sm text-ink-muted">
            ไม่พบแคมเปญ Flash Sale ตามเงื่อนไขที่เลือก
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {flashSales.map((sale) => {
              const totalQuota = sale.items.reduce((s, i) => s + i.quota, 0);
              const totalRemaining = sale.items.reduce((s, i) => s + i.remaining, 0);

              return (
                <article
                  key={sale._id}
                  onClick={() => setDetailSale(sale)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setDetailSale(sale);
                    }
                  }}
                  className="card p-5 flex flex-col justify-between gap-4 hover:border-brand-300 transition-colors cursor-pointer"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 border border-brand-200 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                        <Flame className="size-3.5" />
                        {sale.items.length} สินค้า
                      </span>
                      <FlashSaleStatusBadge sale={sale} />
                    </div>

                    <h2 className="text-lg font-bold text-ink">{sale.name}</h2>

                    <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                      <CalendarClock className="size-3.5 shrink-0 text-brand-600" />
                      <span>
                        {new Date(sale.startsAt).toLocaleString("th-TH", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}{" "}
                        –{" "}
                        {new Date(sale.endsAt).toLocaleString("th-TH", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>

                    {/* Preview สินค้าในแคมเปญ */}
                    <div className="pt-1 flex flex-wrap gap-1.5">
                      {sale.items.slice(0, 3).map((item) => (
                        <span
                          key={item.productId}
                          className="rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs text-ink"
                        >
                          <span className="font-mono font-semibold">{item.productId}</span>{" "}
                          <span className="text-brand-700 font-semibold">
                            {item.type === "percent"
                              ? `-${item.value}%`
                              : `-฿${item.value.toLocaleString()}`}
                          </span>
                        </span>
                      ))}
                      {sale.items.length > 3 && (
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-ink-muted">
                          +{sale.items.length - 3} รายการ
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-line/70">
                    <div className="flex items-center justify-between text-xs text-ink-muted">
                      <span>โควตาคงเหลือรวม</span>
                      <span className="font-semibold text-ink">
                        {totalRemaining.toLocaleString()} / {totalQuota.toLocaleString()} ชิ้น
                      </span>
                    </div>

                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex flex-wrap items-center justify-end gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => setDetailSale(sale)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                      >
                        <Eye className="size-3.5" />
                        <span>รายละเอียด</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEdit(sale)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                      >
                        <Pencil className="size-3.5" />
                        <span>แก้ไข</span>
                      </button>

                      {sale.status !== "active" && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(sale, "active")}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors"
                        >
                          <Rocket className="size-3.5" />
                          <span>เผยแพร่</span>
                        </button>
                      )}

                      {sale.status !== "cancelled" && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(sale, "cancelled")}
                          className="inline-flex items-center gap-1 rounded-lg border border-brand-200 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50 transition-colors"
                        >
                          <Ban className="size-3.5" />
                          <span>ยกเลิก</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setDeletingSale(sale)}
                        className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50/70 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-600 hover:text-white transition-colors"
                      >
                        <Trash2 className="size-3.5" />
                        <span>ลบ</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <FlashSaleDetailModal
        sale={detailSale}
        onClose={() => setDetailSale(null)}
        onEdit={openEdit}
      />

      <FlashSaleFormModal
        isOpen={isFormOpen}
        editingSale={editingSale}
        isSubmitting={isSubmitting}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <Modal
        open={!!deletingSale}
        onClose={() => setDeletingSale(null)}
        title="ยืนยันการลบ Flash Sale"
        description="การลบแคมเปญจะนำรายการนี้ออกจากระบบและไม่สามารถกู้คืนได้"
        icon={<Trash2 className="size-5" />}
        dismissible={!isSubmitting}
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeletingSale(null)}
              disabled={isSubmitting}
              className="btn-outline w-full sm:w-auto"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isSubmitting}
              className="btn-primary w-full sm:w-auto"
            >
              {isSubmitting ? "กำลังลบ..." : "ยืนยันลบแคมเปญ"}
            </button>
          </>
        }
      >
        {deletingSale && (
          <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-4 text-sm space-y-1">
            <div className="text-xs text-ink-muted">แคมเปญที่จะลบ</div>
            <div className="font-bold text-ink">{deletingSale.name}</div>
            <div className="text-xs text-ink-muted">
              จำนวนสินค้าที่ผูกอยู่: {deletingSale.items.length} รายการ
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}