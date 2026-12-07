import React, { useState } from "react";
import { CategoryFormPayload } from "@/features/category/types";
import { toCategorySlug } from "@/features/category/hooks/useCategories";

interface Props {
  isSubmitting: boolean;
  onCreate: (payload: CategoryFormPayload) => Promise<void>;
}

export function QuickAddCategoryBar({ isSubmitting, onCreate }: Props) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [icon, setIcon] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  const handleNameChange = (value: string) => {
    setName(value);
    if (!isSlugManual) {
      setSlug(toCategorySlug(value));
    }
  };

  const handleSlugChange = (value: string) => {
    setIsSlugManual(true);
    setSlug(toCategorySlug(value));
  };

  const resetForm = () => {
    setName("");
    setSlug("");
    setIsSlugManual(false);
    setIcon("");
    setSortOrder(0);
    setIsActive(true);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("กรุณากรอกชื่อหมวดหมู่ (Category Name)");
      return;
    }

    setError("");
    await onCreate({
      name: name.trim(),
      slug: slug.trim() || toCategorySlug(name),
      icon: icon.trim(),
      sortOrder,
      isActive,
    });
    resetForm();
  };

  return (
    <section className="card p-5 space-y-4 border-brand-200/80">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <h2 className="text-base font-bold text-ink">เพิ่มหมวดหมู่ใหม่ (Category)</h2>
          <p className="text-xs text-ink-muted">
            กรอกข้อมูลด้านบนเพื่อเพิ่มหมวดหมู่ใหม่ (รองรับ Emoji หรือ URL ไอคอน และเรียงลำดับตามเลขน้อยไปมาก)
          </p>
        </div>
        {name && (
          <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
            Slug: /{slug || toCategorySlug(name)}
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-medium text-brand-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="lg:col-span-3">
          <label className="block text-xs font-semibold text-ink mb-1">ชื่อหมวดหมู่ *</label>
          <input
            type="text"
            required
            className="field"
            placeholder="เช่น อุปกรณ์อะไหล่"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
          />
        </div>

        <div className="lg:col-span-3">
          <label className="block text-xs font-semibold text-ink mb-1">Slug (URL)</label>
          <input
            type="text"
            className="field font-mono text-xs"
            placeholder="auto-parts"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
          />
        </div>

        <div className="lg:col-span-2">
          <label className="block text-xs font-semibold text-ink mb-1">ไอคอน / รูปภาพ</label>
          <input
            type="text"
            className="field"
            placeholder="⚙️ หรือ https://..."
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
          />
        </div>

        <div className="lg:col-span-1">
          <label className="block text-xs font-semibold text-ink mb-1">ลำดับ</label>
          <input
            type="number"
            className="field"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
          />
        </div>

        <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-3 pt-1 lg:pt-0">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span>เปิดใช้งาน</span>
          </label>

          <div className="flex items-center gap-2">
            {(name || icon) && (
              <button
                type="button"
                onClick={resetForm}
                className="btn-outline py-2 px-3 text-xs"
              >
                ล้างค่า
              </button>
            )}
            <button type="submit" disabled={isSubmitting} className="btn-primary py-2 px-4 text-xs">
              <span>{isSubmitting ? "กำลังเพิ่ม..." : "+ เพิ่มหมวดหมู่"}</span>
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}