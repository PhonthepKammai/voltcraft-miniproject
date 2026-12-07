"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Check, Flame, Package, Plus, Search, Trash2, X } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { useToast } from "@/shared/ui/ToastProvider";
import {
  CatalogProductOption,
  FlashSale,
  FlashSaleDiscountType,
  FlashSaleFormPayload,
  FlashSaleItemPayload,
  FlashSaleStatus,
  validateFlashSalePayload,
} from "@/features/flash-sale/types";
import { MOCK_CATALOG_PRODUCTS } from "@/features/flash-sale/hooks/useFlashSales";

interface Props {
  isOpen: boolean;
  editingSale: FlashSale | null;
  isSubmitting: boolean;
  catalogProducts?: CatalogProductOption[];
  onClose: () => void;
  onSubmit: (payload: FlashSaleFormPayload) => Promise<void>;
}

const FORM_ID = "flash-sale-form";

function toDatetimeLocal(isoOrDate: string): string {
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function FlashSaleFormModal({
  isOpen,
  editingSale,
  isSubmitting,
  catalogProducts = MOCK_CATALOG_PRODUCTS,
  onClose,
  onSubmit,
}: Props) {
  const toast = useToast();

  const [name, setName] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [status, setStatus] = useState<FlashSaleStatus>("draft");
  const [items, setItems] = useState<FlashSaleItemPayload[]>([]);
  const [error, setError] = useState("");

  // State สำหรับตัวเลือกสินค้าเมื่อกดปุ่ม "+ เพิ่มสินค้า"
  const [isProductPickerOpen, setIsProductPickerOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");

  useEffect(() => {
    if (editingSale) {
      setName(editingSale.name);
      setStartsAt(toDatetimeLocal(editingSale.startsAt));
      setEndsAt(toDatetimeLocal(editingSale.endsAt));
      setStatus(editingSale.status);
      setItems(editingSale.items.map((item) => ({ ...item })));
    } else {
      const now = new Date();
      const plus6Hours = new Date(now.getTime() + 6 * 60 * 60 * 1000);
      setName("");
      setStartsAt(toDatetimeLocal(now.toISOString()));
      setEndsAt(toDatetimeLocal(plus6Hours.toISOString()));
      setStatus("draft");
      setItems([]);
    }
    setIsProductPickerOpen(false);
    setProductSearch("");
    setError("");
  }, [editingSale, isOpen]);

  const selectedProductIds = useMemo(
    () => new Set(items.map((item) => item.productId)),
    [items]
  );

  const filteredCatalog = useMemo(() => {
    const q = productSearch.toLowerCase().trim();
    return catalogProducts.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p._id.toLowerCase().includes(q)
    );
  }, [catalogProducts, productSearch]);

  const handleSelectProduct = (product: CatalogProductOption) => {
    if (selectedProductIds.has(product._id)) return;

    const defaultQuota = Math.min(50, Math.max(1, product.stock));
    setItems((prev) => [
      ...prev,
      {
        productId: product._id,
        productName: product.name,
        type: "percent",
        value: 10,
        quota: defaultQuota,
        remaining: defaultQuota,
      },
    ]);
    setError("");
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (
    index: number,
    patch: Partial<FlashSaleItemPayload>,
    syncRemainingWhenCreating = true
  ) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const next = { ...item, ...patch };
        if (!editingSale && syncRemainingWhenCreating && typeof patch.quota === "number") {
          next.remaining = Math.max(0, patch.quota);
        }
        return next;
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      setError("กรุณากดเพิ่มสินค้าเข้าแคมเปญอย่างน้อย 1 รายการ");
      return;
    }

    const payload: FlashSaleFormPayload = {
      name: name.trim(),
      startsAt: new Date(startsAt).toISOString(),
      endsAt: new Date(endsAt).toISOString(),
      status,
      items: items.map((item) => ({
        ...item,
        productId: item.productId.trim(),
        productName: item.productName?.trim() || "",
        value: Number(item.value),
        quota: Number(item.quota),
        remaining: Number(item.remaining),
      })),
    };

    const validationError = validateFlashSalePayload(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    try {
      await onSubmit(payload);
      toast.success(
        editingSale
          ? "บันทึกการแก้ไข Flash Sale เรียบร้อย"
          : "สร้างแคมเปญ Flash Sale เรียบร้อย"
      );
      onClose();
    } catch {
      toast.error("บันทึก Flash Sale ไม่สำเร็จ");
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={editingSale ? `แก้ไขแคมเปญ: ${editingSale.name}` : "สร้างแคมเปญ Flash Sale"}
      description="กำหนดช่วงเวลา สถานะแคมเปญ และเลือกสินค้าเข้าร่วมรายการ"
      icon={<Flame className="size-5" />}
      size="xl"
      dismissible={!isSubmitting}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="btn-outline w-full sm:w-auto"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={isSubmitting}
            className="btn-primary w-full sm:w-auto"
          >
            {isSubmitting ? "กำลังบันทึก..." : "บันทึกแคมเปญ"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs font-medium text-brand-700">
            {error}
          </div>
        )}

        {/* ชื่อและสถานะแคมเปญ */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">ชื่อแคมเปญ *</label>
            <input
              data-autofocus
              required
              className="field"
              placeholder="เช่น 12.12 Flash Sale รอบบ่าย"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">สถานะแคมเปญ *</label>
            <select
              className="field"
              value={status}
              onChange={(e) => setStatus(e.target.value as FlashSaleStatus)}
            >
              <option value="draft">Draft (ยังไม่เผยแพร่)</option>
              <option value="active">Active (เผยแพร่)</option>
              <option value="cancelled">Cancelled (ยกเลิก)</option>
            </select>
          </div>
        </div>

        {/* เวลาเริ่ม - สิ้นสุด */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">เวลาเริ่มต้น (startsAt) *</label>
            <input
              type="datetime-local"
              required
              className="field"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">เวลาสิ้นสุด (endsAt) *</label>
            <input
              type="datetime-local"
              required
              className="field"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />
          </div>
        </div>

        {/* ส่วนจัดการสินค้าในแคมเปญ */}
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                สินค้าในแคมเปญ ({items.length} รายการ)
              </p>
              <p className="text-[11px] text-ink-muted">
                กดปุ่มเพิ่มสินค้าเพื่อเลือกรายการสินค้าจากคลัง
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsProductPickerOpen((prev) => !prev)}
              className={isProductPickerOpen ? "btn-outline py-1.5 px-3 text-xs" : "btn-primary py-1.5 px-3 text-xs"}
            >
              {isProductPickerOpen ? (
                <>
                  <X className="size-3.5" />
                  <span>ปิดรายการเลือกสินค้า</span>
                </>
              ) : (
                <>
                  <Plus className="size-3.5" />
                  <span>เพิ่มสินค้า</span>
                </>
              )}
            </button>
          </div>

          {/* แผงรายการสินค้าให้กดเลือกเพิ่ม (แสดงเมื่อกด "+ เพิ่มสินค้า") */}
          {isProductPickerOpen && (
            <div className="rounded-xl border border-brand-200 bg-surface p-3.5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-brand-700">
                  เลือกรายการสินค้าเพื่อเพิ่มเข้าแคมเปญ
                </span>
                <span className="text-[11px] text-ink-muted">
                  เลือกแล้ว {items.length} รายการ
                </span>
              </div>

              <div className="relative">
                <Search className="size-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  className="field pl-8 py-2 text-xs"
                  placeholder="ค้นหาชื่อสินค้า, SKU หรือรหัสสินค้า..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                />
              </div>

              <div className="max-h-52 overflow-y-auto divide-y divide-line rounded-xl border border-line">
                {filteredCatalog.length === 0 ? (
                  <div className="p-4 text-center text-xs text-ink-muted">
                    ไม่พบสินค้าที่ตรงกับคำค้นหา
                  </div>
                ) : (
                  filteredCatalog.map((product) => {
                    const isAdded = selectedProductIds.has(product._id);

                    return (
                      <div
                        key={product._id}
                        className="flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-slate-50 transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-ink">
                            {product.name}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                            <span className="font-mono">{product.sku}</span>
                            <span>•</span>
                            <span>ราคาปกติ ฿{product.price.toLocaleString()}</span>
                            <span>•</span>
                            <span>สต็อก {product.stock.toLocaleString()}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isAdded}
                          onClick={() => handleSelectProduct(product)}
                          className={
                            isAdded
                              ? "inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 cursor-default"
                              : "inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 transition-colors"
                          }
                        >
                          {isAdded ? (
                            <>
                              <Check className="size-3.5" />
                              <span>เพิ่มแล้ว</span>
                            </>
                          ) : (
                            <>
                              <Plus className="size-3.5" />
                              <span>เลือก</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* รายการสินค้าที่ถูกเพิ่มเข้าแคมเปญแล้ว */}
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-surface p-6 text-center space-y-1">
              <Package className="size-5 mx-auto text-ink-muted" />
              <p className="text-xs font-medium text-ink">ยังไม่มีสินค้าในแคมเปญนี้</p>
              <p className="text-[11px] text-ink-muted">
                กดปุ่ม <span className="font-semibold text-brand-600">+ เพิ่มสินค้า</span> ด้านบนเพื่อเลือกสินค้า
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item, idx) => (
                <div
                  key={item.productId}
                  className="rounded-xl border border-line bg-surface p-3 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-ink">
                        {item.productName || item.productId}
                      </div>
                      <div className="font-mono text-[11px] text-ink-muted">
                        ID: {item.productId}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700"
                    >
                      <Trash2 className="size-3.5" />
                      <span>นำออก</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        ประเภทลด *
                      </label>
                      <select
                        className="field text-xs"
                        value={item.type}
                        onChange={(e) =>
                          handleItemChange(idx, {
                            type: e.target.value as FlashSaleDiscountType,
                          })
                        }
                      >
                        <option value="percent">เปอร์เซ็นต์ (%)</option>
                        <option value="fixed">จำนวนเงิน (บาท)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        {item.type === "percent" ? "ส่วนลด (%) *" : "ส่วนลด (บาท) *"}
                      </label>
                      <input
                        type="number"
                        required
                        min={0}
                        max={item.type === "percent" ? 100 : undefined}
                        className="field text-xs"
                        value={item.value}
                        onChange={(e) =>
                          handleItemChange(idx, { value: Number(e.target.value) })
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        โควตา (quota) *
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        className="field text-xs"
                        value={item.quota}
                        onChange={(e) =>
                          handleItemChange(idx, { quota: Number(e.target.value) })
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold mb-1">
                        คงเหลือ (remaining) *
                      </label>
                      <input
                        type="number"
                        required
                        min={0}
                        max={item.quota}
                        className="field text-xs"
                        value={item.remaining}
                        onChange={(e) =>
                          handleItemChange(
                            idx,
                            { remaining: Number(e.target.value) },
                            false
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}