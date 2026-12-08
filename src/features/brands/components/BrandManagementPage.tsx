"use client";

import React, { useState } from "react";
import { useBrands } from "@/features/brands/hooks/useBrands";
import { BrandView } from "@/features/brands/contract/types";
import { QuickAddBrandBar } from "./QuickAddBrandBar";
import { EditBrandModal } from "./EditBrandModal";

export function BrandManagementPage() {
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
    createBrand,
    updateBrand,
    toggleField,
  } = useBrands();

  const [editingBrand, setEditingBrand] = useState<BrandView | null>(null);

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* หัวข้อหน้า */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-ink">จัดการแบรนด์ (Brands)</h1>
            <p className="text-sm text-ink-muted">
              ทั้งหมด {totalCount} แบรนด์ • แสดง {brands.length} รายการ
            </p>
          </div>
        </div>

        {/* แถบด้านบนสำหรับกรอกข้อมูลเพิ่ม Brand ใหม่ */}
        <QuickAddBrandBar isSubmitting={isSubmitting} onCreate={createBrand} />

        {/* แถบค้นหาและตัวกรอง */}
        <div className="card p-4 flex flex-col md:flex-row gap-3 md:items-center justify-between">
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

            <label className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-ink cursor-pointer">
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
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-xs font-semibold uppercase text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">ลำดับ</th>
                  <th className="px-5 py-3.5">แบรนด์ & โลโก้</th>
                  <th className="px-5 py-3.5">รายละเอียด</th>
                  <th className="px-5 py-3.5">Featured</th>
                  <th className="px-5 py-3.5">สถานะ</th>
                  <th className="px-5 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {brands.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-ink-muted">
                      ไม่พบข้อมูล Brand ตามเงื่อนไขที่เลือก
                    </td>
                  </tr>
                ) : (
                  brands.map((brand) => (
                    <tr key={brand.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-ink">
                        #{brand.sortOrder}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {brand.logo ? (
                            <img
                              src={brand.logo}
                              alt={brand.name}
                              className="h-10 w-10 rounded-xl border border-line object-contain bg-white p-1"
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
                      </td>

                      <td className="px-5 py-4 max-w-xs text-xs text-ink-muted">
                        {brand.description || <span className="italic">ไม่มีคำอธิบาย</span>}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => toggleField(brand, "isFeatured")}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                            brand.isFeatured
                              ? "border-brand-200 bg-brand-50 text-brand-700"
                              : "border-line bg-surface text-ink-muted hover:text-ink"
                          }`}
                        >
                          {brand.isFeatured ? "Featured ★" : "ทั่วไป"}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => toggleField(brand, "isActive")}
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
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setEditingBrand(brand)}
                          className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                        >
                          แก้ไข
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <EditBrandModal
        brand={editingBrand}
        isSubmitting={isSubmitting}
        onClose={() => setEditingBrand(null)}
        onSave={updateBrand}
      />
    </div>
  );
}