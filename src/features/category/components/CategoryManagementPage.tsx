"use client";

import React, { useState } from "react";
import { useCategories } from "@/features/category/hooks/useCategories";
import { Category } from "@/features/category/types";
import { QuickAddCategoryBar } from "./QuickAddCategoryBar";
import { EditCategoryModal } from "./EditCategoryModal";

function CategoryIconPreview({ icon, name }: { icon: string; name: string }) {
  const isUrl = /^https?:\/\//i.test(icon) || icon.startsWith("/");

  if (isUrl) {
    return (
      <img
        src={icon}
        alt={name}
        className="h-10 w-10 rounded-xl border border-line object-contain bg-white p-1"
      />
    );
  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 border border-brand-100 text-lg font-bold text-brand-700">
      {icon || name.charAt(0).toUpperCase()}
    </div>
  );
}

export function CategoryManagementPage() {
  const {
    categories,
    totalCount,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    isSubmitting,
    createCategory,
    updateCategory,
    toggleCategoryActive,
  } = useCategories();

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* หัวข้อหน้า */}
        <div>
          <h1 className="text-2xl font-bold text-ink">จัดการหมวดหมู่ (Categories)</h1>
          <p className="text-sm text-ink-muted">
            ทั้งหมด {totalCount} หมวดหมู่ • แสดง {categories.length} รายการ
          </p>
        </div>

        {/* แถบด้านบนสำหรับกรอกข้อมูลเพิ่ม Category ใหม่ */}
        <QuickAddCategoryBar isSubmitting={isSubmitting} onCreate={createCategory} />

        {/* แถบค้นหาและตัวกรอง */}
        <div className="card p-4 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="flex-1">
            <input
              type="search"
              className="field"
              placeholder="ค้นหาชื่อหมวดหมู่, slug หรือไอคอน..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="field sm:w-48"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "active" | "inactive")
            }
          >
            <option value="all">ทุกสถานะ</option>
            <option value="active">เปิดใช้งาน</option>
            <option value="inactive">ปิดใช้งาน</option>
          </select>
        </div>

        {/* ตารางรายการ Category */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-xs font-semibold uppercase text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">ลำดับ</th>
                  <th className="px-5 py-3.5">หมวดหมู่</th>
                  <th className="px-5 py-3.5">Slug</th>
                  <th className="px-5 py-3.5">สถานะ</th>
                  <th className="px-5 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-ink-muted">
                      ไม่พบข้อมูลหมวดหมู่ตามเงื่อนไขที่ค้นหา
                    </td>
                  </tr>
                ) : (
                  categories.map((category) => (
                    <tr key={category._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-ink">
                        #{category.sortOrder}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <CategoryIconPreview icon={category.icon} name={category.name} />
                          <span className="font-semibold text-ink">{category.name}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono text-xs text-ink-muted">
                        /{category.slug}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => toggleCategoryActive(category)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                            category.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              category.isActive ? "bg-emerald-500" : "bg-slate-400"
                            }`}
                          />
                          {category.isActive ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                        </button>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setEditingCategory(category)}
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

      <EditCategoryModal
        category={editingCategory}
        isSubmitting={isSubmitting}
        onClose={() => setEditingCategory(null)}
        onSave={updateCategory}
      />
    </div>
  );
}