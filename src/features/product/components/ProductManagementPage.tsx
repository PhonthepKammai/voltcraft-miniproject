"use client";

import React, { useState } from "react";
import { Eye, Pencil, Plus, Star } from "lucide-react";
import { useToast } from "@/shared/ui/ToastProvider";
import { useProducts } from "@/features/product/hooks/useProducts";
import { Product, ProductFormPayload, ProductStatus } from "@/features/product/types";
import { ProductFormModal } from "./ProductFormModal";
import { ProductDetailModal } from "./ProductDetailModal";

export function ProductManagementPage() {
  const toast = useToast();
  const {
    products,
    totalCount,
    categoryOptions,
    brandOptions,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    brandFilter,
    setBrandFilter,
    statusFilter,
    setStatusFilter,
    isSubmitting,
    createProduct,
    updateProduct,
    toggleProductStatus,
  } = useProducts();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  const openCreate = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (payload: ProductFormPayload) => {
    if (editingProduct) {
      await updateProduct(editingProduct._id, payload);
    } else {
      await createProduct(payload);
    }
  };

  const handleToggleStatus = async (product: Product) => {
    try {
      await toggleProductStatus(product);
      toast.success(
        product.status === "active"
          ? `เก็บถาวรสินค้า "${product.name}" แล้ว`
          : `เปิดวางขายสินค้า "${product.name}" แล้ว`
      );
    } catch {
      toast.error("เปลี่ยนสถานะสินค้าไม่สำเร็จ");
    }
  };

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header & ปุ่มเพิ่มสินค้า */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">จัดการสินค้า (Products)</h1>
            <p className="text-sm text-ink-muted">
              ทั้งหมด {totalCount} รายการ • แสดงผล {products.length} รายการ
            </p>
          </div>
          <button type="button" onClick={openCreate} className="btn-primary self-start sm:self-auto">
            <Plus className="size-4" />
            <span>เพิ่มสินค้า</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5">
            <input
              type="search"
              className="field"
              placeholder="ค้นหาชื่อสินค้า, SKU หรือ slug..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="lg:col-span-3">
            <select
              className="field"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">ทุกหมวดหมู่</option>
              {categoryOptions.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              className="field"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
            >
              <option value="all">ทุกแบรนด์</option>
              {brandOptions.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              className="field"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ProductStatus | "all")
              }
            >
              <option value="all">ทุกสถานะ</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* ตารางสินค้า */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-xs font-semibold uppercase text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">สินค้า</th>
                  <th className="px-5 py-3.5">หมวดหมู่ & แบรนด์</th>
                  <th className="px-5 py-3.5">ราคา & สต็อก</th>
                  <th className="px-5 py-3.5">สถานะ</th>
                  <th className="px-5 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-ink-muted">
                      ไม่พบข้อมูลสินค้าตามเงื่อนไขที่ค้นหา
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {product.images[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="h-12 w-12 shrink-0 rounded-xl border border-line object-cover bg-white"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 border border-brand-100 font-bold text-brand-700">
                              {product.name.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div>
                            <div className="font-semibold text-ink">{product.name}</div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                              <span className="font-mono font-semibold text-brand-700">
                                {product.sku}
                              </span>
                              <span>•</span>
                              <span className="inline-flex items-center gap-0.5">
                                <Star className="size-3 fill-amber-400 text-amber-400" />
                                {product.ratingAvg.toFixed(1)} ({product.ratingCount})
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-xs">
                        <div className="font-medium text-ink">{product.categoryName}</div>
                        <div className="text-ink-muted">{product.brandName}</div>
                      </td>

                      <td className="px-5 py-4 text-xs">
                        <div className="font-bold text-brand-700 text-sm">
                          ฿{product.price.toLocaleString()}
                        </div>
                        <div className="text-ink-muted">
                          สต็อก:{" "}
                          <span
                            className={
                              product.stock > 0
                                ? "font-semibold text-ink"
                                : "font-semibold text-brand-600"
                            }
                          >
                            {product.stock.toLocaleString()}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(product)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                            product.status === "active"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              product.status === "active"
                                ? "bg-emerald-500"
                                : "bg-slate-400"
                            }`}
                          />
                          {product.status === "active" ? "Active" : "Archived"}
                        </button>
                      </td>

                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailProduct(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                          >
                            <Eye className="size-3.5" />
                            <span>ดู</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openEdit(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                          >
                            <Pencil className="size-3.5" />
                            <span>แก้ไข</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onEdit={openEdit}
      />

      <ProductFormModal
        isOpen={isFormOpen}
        editingProduct={editingProduct}
        isSubmitting={isSubmitting}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}