import React, { useState, useEffect } from "react";
import { BrandView } from "@/features/brands/contract/types";
import { toSlugPreview } from "@/features/brands/hooks/useBrands";
import { BrandCreateInput } from "../contract/schema";

interface Props {
  brand: BrandView | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (id: string, payload: BrandCreateInput) => Promise<void>;
}

export function EditBrandModal({ brand, isSubmitting, onClose, onSave }: Props) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [logo, setLogo] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (brand) {
      setName(brand.name);
      setSlug(brand.slug);
      setLogo(brand.logo);
      setDescription(brand.description);
      setSortOrder(brand.sortOrder);
      setIsFeatured(brand.isFeatured);
      setIsActive(brand.isActive);
    }
  }, [brand]);

  if (!brand) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(brand.id, {
      name: name.trim(),
      slug: slug.trim() || toSlugPreview(name),
      logo: logo.trim(),
      description: description.trim(),
      sortOrder,
      isFeatured,
      isActive,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="card w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h3 className="text-lg font-bold text-ink">แก้ไข Brand: {brand.name}</h3>
          <button onClick={onClose} className="text-ink-muted hover:text-ink text-sm">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">ชื่อ Brand *</label>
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
                onChange={(e) => setSlug(toSlugPreview(e.target.value))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold mb-1">URL โลโก้</label>
              <input
                type="url"
                className="field"
                placeholder="https://..."
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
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

          <div>
            <label className="block text-xs font-semibold mb-1">รายละเอียด</label>
            <textarea
              rows={3}
              className="field"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>แสดงในแบรนด์แนะนำ (Featured)</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>เปิดใช้งาน (Active)</span>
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