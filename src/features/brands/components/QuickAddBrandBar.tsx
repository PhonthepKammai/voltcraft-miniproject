import React, { useState } from "react";
import { BrandFormPayload } from "@/features/brands/types";
import { toSlugPreview } from "@/features/brands/hooks/useBrands";

interface Props {
  isSubmitting: boolean;
  onCreate: (payload: BrandFormPayload) => Promise<void>;
}

export function QuickAddBrandBar({ isSubmitting, onCreate }: Props) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [logo, setLogo] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [description, setDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  const handleNameChange = (value: string) => {
    setName(value);
    if (!isSlugManual) {
      setSlug(toSlugPreview(value));
    }
  };

  const handleSlugChange = (value: string) => {
    setIsSlugManual(true);
    setSlug(toSlugPreview(value));
  };

  const resetForm = () => {
    setName("");
    setSlug("");
    setIsSlugManual(false);
    setLogo("");
    setSortOrder(0);
    setDescription("");
    setIsFeatured(true);
    setIsActive(true);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("กรุณากรอกชื่อ Brand");
      return;
    }

    setError("");
    await onCreate({
      name: name.trim(),
      slug: slug.trim() || toSlugPreview(name),
      logo: logo.trim(),
      description: description.trim(),
      isFeatured,
      sortOrder,
      isActive,
    });
    resetForm();
  };

  return (
    <section className="card p-5 space-y-4 border-brand-200/80">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <h2 className="text-base font-bold text-ink">เพิ่ม Brand ใหม่ด่วน</h2>
          <p className="text-xs text-ink-muted">
            กรอกข้อมูลด้านบนเพื่อเพิ่มแบรนด์เข้าระบบทันที (เลขลำดับน้อยจะแสดงหน้าแรกก่อน)
          </p>
        </div>
        {name && (
          <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
            Slug: /{slug || toSlugPreview(name)}
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-medium text-brand-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-ink mb-1">ชื่อ Brand *</label>
            <input
              type="text"
              required
              className="field"
              placeholder="เช่น RedLine Pro"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
            />
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-ink mb-1">Slug (URL)</label>
            <input
              type="text"
              className="field font-mono text-xs"
              placeholder="redline-pro"
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
            />
          </div>

          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold text-ink mb-1">URL โลโก้ (Logo)</label>
            <input
              type="url"
              className="field"
              placeholder="https://example.com/logo.png"
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-ink mb-1">ลำดับ (Sort Order)</label>
            <input
              type="number"
              className="field"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center pt-1">
          <div className="lg:col-span-6">
            <input
              type="text"
              className="field"
              placeholder="คำอธิบายแบรนด์สั้น ๆ (ไม่บังคับ)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="lg:col-span-3 flex flex-wrap items-center gap-4 px-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>แบรนด์แนะนำ (Featured)</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>เปิดใช้งาน</span>
            </label>
          </div>

          <div className="lg:col-span-3 flex items-center justify-end gap-2">
            {(name || logo || description) && (
              <button
                type="button"
                onClick={resetForm}
                className="btn-outline py-2 px-3 text-xs"
              >
                ล้างค่า
              </button>
            )}
            <button type="submit" disabled={isSubmitting} className="btn-primary py-2 px-4 text-xs w-full sm:w-auto">
              <span>{isSubmitting ? "กำลังเพิ่ม..." : "+ เพิ่ม Brand"}</span>
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}