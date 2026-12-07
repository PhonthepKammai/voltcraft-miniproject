import React, { useState, useEffect } from "react";
import { Category, CategoryFormPayload } from "@/features/category/types";
import { toCategorySlug } from "@/features/category/hooks/useCategories";

interface Props {
  category: Category | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (id: string, payload: CategoryFormPayload) => Promise<void>;
}

export function EditCategoryModal({ category, isSubmitting, onClose, onSave }: Props) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [icon, setIcon] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (category) {
      setName(category.name);
      setSlug(category.slug);
      setIcon(category.icon);
      setSortOrder(category.sortOrder);
      setIsActive(category.isActive);
    }
  }, [category]);

  if (!category) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(category._id, {
      name: name.trim(),
      slug: slug.trim() || toCategorySlug(name),
      icon: icon.trim(),
      sortOrder,
      isActive,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="card w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h3 className="text-lg font-bold text-ink">แก้ไขหมวดหมู่: {category.name}</h3>
          <button onClick={onClose} className="text-ink-muted hover:text-ink text-sm">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">ชื่อหมวดหมู่ *</label>
              <input
                required
                className="field"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Slug *</label>
              <input
                required
                className="field font-mono text-xs"
                value={slug}
                onChange={(e) => setSlug(toCategorySlug(e.target.value))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold mb-1">ไอคอน / URL รูปภาพ</label>
              <input
                className="field"
                placeholder="⚙️ หรือ https://..."
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">ลำดับ</label>
              <input
                type="number"
                className="field"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="pt-1">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>เปิดใช้งานหมวดหมู่นี้ (Active)</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <button type="button" onClick={onClose} className="btn-outline">
              ยกเลิก
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}