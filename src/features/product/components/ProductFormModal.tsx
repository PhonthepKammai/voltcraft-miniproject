"use client";

import React, { useState, useEffect } from "react";
import { ImagePlus, Package, Plus, Trash2, Upload } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { useToast } from "@/shared/ui/ToastProvider";
import {
  Product,
  ProductAttribute,
  ProductFormPayload,
  ProductStatus,
  toProductSlug,
  validateProductPayload,
} from "@/features/product/types";
import { BRAND_OPTIONS, CATEGORY_OPTIONS } from "@/features/product/hooks/useProducts";

interface Props {
  isOpen: boolean;
  editingProduct: Product | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: ProductFormPayload) => Promise<void>;
}

const FORM_ID = "product-form";

export function ProductFormModal({
  isOpen,
  editingProduct,
  isSubmitting,
  onClose,
  onSubmit,
}: Props) {
  const toast = useToast();

  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(CATEGORY_OPTIONS[0]._id);
  const [brandId, setBrandId] = useState(BRAND_OPTIONS[0]._id);
  const [price, setPrice] = useState<number>(0);
  const [stock, setStock] = useState<number>(0);
  const [status, setStatus] = useState<ProductStatus>("active");

  // จัดการรูปภาพและ Preview
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [brokenImageIndexes, setBrokenImageIndexes] = useState<Record<number, boolean>>({});

  // คุณสมบัติเพิ่มเติม (attributes)
  const [attributes, setAttributes] = useState<ProductAttribute[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingProduct) {
      setSku(editingProduct.sku);
      setName(editingProduct.name);
      setSlug(editingProduct.slug);
      setDescription(editingProduct.description);
      setCategoryId(editingProduct.categoryId);
      setBrandId(editingProduct.brandId);
      setPrice(editingProduct.price);
      setStock(editingProduct.stock);
      setStatus(editingProduct.status);
      setImages(editingProduct.images || []);
      setAttributes(editingProduct.attributes || []);
    } else {
      setSku("");
      setName("");
      setSlug("");
      setDescription("");
      setCategoryId(CATEGORY_OPTIONS[0]._id);
      setBrandId(BRAND_OPTIONS[0]._id);
      setPrice(0);
      setStock(0);
      setStatus("active");
      setImages([]);
      setAttributes([]);
    }
    setImageUrlInput("");
    setBrokenImageIndexes({});
    setError("");
  }, [editingProduct, isOpen]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!editingProduct) {
      setSlug(toProductSlug(value));
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = "";
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setBrokenImageIndexes((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  const handleAddAttribute = () => {
    setAttributes((prev) => [...prev, { key: "", value: "" }]);
  };

  const handleAttributeChange = (
    index: number,
    field: "key" | "value",
    value: string
  ) => {
    setAttributes((prev) =>
      prev.map((attr, i) => (i === index ? { ...attr, [field]: value } : attr))
    );
  };

  const handleRemoveAttribute = (index: number) => {
    setAttributes((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: ProductFormPayload = {
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      slug: slug.trim() || toProductSlug(name),
      description: description.trim(),
      categoryId,
      brandId,
      price: Number(price),
      images,
      attributes,
      status,
      stock: Number(stock),
    };

    const validationError = validateProductPayload(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    try {
      await onSubmit(payload);
      toast.success(
        editingProduct ? "บันทึกการแก้ไขสินค้าเรียบร้อย" : "เพิ่มสินค้าใหม่เรียบร้อย"
      );
      onClose();
    } catch {
      toast.error("บันทึกสินค้าไม่สำเร็จ");
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={editingProduct ? `แก้ไขสินค้า: ${editingProduct.name}` : "เพิ่มสินค้าใหม่"}
      description="กรอกรายละเอียดสินค้า เลือกหมวดหมู่/แบรนด์ และเพิ่มรูปภาพสินค้า"
      icon={<Package className="size-5" />}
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
            {isSubmitting ? "กำลังบันทึก..." : "บันทึกสินค้า"}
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

        {/* SKU & ชื่อสินค้า */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">รหัส SKU *</label>
            <input
              data-autofocus
              required
              className="field font-mono uppercase"
              placeholder="เช่น RL-TOOL-48"
              value={sku}
              onChange={(e) => setSku(e.target.value.toUpperCase())}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">ชื่อสินค้า *</label>
            <input
              required
              className="field"
              placeholder="ระบุชื่อสินค้า"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
            />
          </div>
        </div>

        {/* Slug & สถานะ */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Slug (URL)</label>
            <input
              className="field font-mono text-xs"
              placeholder="product-slug"
              value={slug}
              onChange={(e) => setSlug(toProductSlug(e.target.value))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">สถานะ *</label>
            <select
              className="field"
              value={status}
              onChange={(e) => setStatus(e.target.value as ProductStatus)}
            >
              <option value="active">Active (วางขาย)</option>
              <option value="archived">Archived (เก็บถาวร)</option>
            </select>
          </div>
        </div>

        {/* Category & Brand */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">หมวดหมู่ (Category) *</label>
            <select
              className="field"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">แบรนด์ (Brand) *</label>
            <select
              className="field"
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
            >
              {BRAND_OPTIONS.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ราคา & สต็อก */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">ราคา (บาท) *</label>
            <input
              type="number"
              required
              min={0}
              step="any"
              className="field"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">จำนวนในสต็อก (Stock) *</label>
            <input
              type="number"
              required
              min={0}
              className="field"
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
            />
          </div>
        </div>

        {/* คำอธิบาย */}
        <div>
          <label className="block text-xs font-semibold mb-1">รายละเอียดสินค้า</label>
          <textarea
            rows={2}
            className="field"
            placeholder="รายละเอียดหรือจุดเด่นของสินค้า"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* จัดการรูปภาพ + Preview รูปที่ใส่ไปแล้ว */}
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <ImagePlus className="size-4 text-brand-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-ink">
                รูปภาพสินค้า ({images.length} รูป)
              </span>
            </div>

            <label className="btn-outline py-1.5 px-3 text-xs cursor-pointer">
              <Upload className="size-3.5" />
              <span>เลือกรูปจากเครื่อง</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {/* ช่องเพิ่มรูปด้วย URL */}
          <div className="flex gap-2">
            <input
              type="url"
              className="field text-xs"
              placeholder="วางลิงก์รูปภาพ (https://...) แล้วกดเพิ่ม"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddImageUrl();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="btn-outline py-2 px-3 text-xs shrink-0"
            >
              <Plus className="size-3.5" />
              <span>เพิ่มรูป</span>
            </button>
          </div>

          {/* แสดง Preview รูปภาพที่ใส่ไปแล้ว */}
          {images.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {images.map((src, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-surface"
                >
                  {brokenImageIndexes[idx] ? (
                    <div className="flex h-full w-full flex-col items-center justify-center p-2 text-center text-[11px] text-ink-muted">
                      <span>โหลดรูปไม่ได้</span>
                    </div>
                  ) : (
                    <img
                      src={src}
                      alt={`ตัวอย่างรูปสินค้า ${idx + 1}`}
                      onError={() =>
                        setBrokenImageIndexes((prev) => ({ ...prev, [idx]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  )}

                  {idx === 0 && (
                    <span className="absolute left-2 top-2 rounded-md bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                      รูปหลัก
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    title="ลบรูปนี้"
                    className="absolute right-2 top-2 rounded-lg bg-slate-900/75 p-1.5 text-white opacity-90 hover:bg-brand-600 transition-colors"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-surface p-4 text-center text-xs text-ink-muted">
              ยังไม่ได้เพิ่มรูปภาพสินค้า — วางลิงก์รูปภาพหรือเลือกไฟล์จากเครื่องเพื่อดูตัวอย่าง
            </div>
          )}
        </div>

        {/* คุณสมบัติเพิ่มเติม (attributes) */}
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              คุณสมบัติเพิ่มเติม (Attributes)
            </span>
            <button
              type="button"
              onClick={handleAddAttribute}
              className="btn-outline py-1 px-2.5 text-xs"
            >
              <Plus className="size-3.5" />
              <span>เพิ่มคุณสมบัติ</span>
            </button>
          </div>

          {attributes.map((attr, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input
                className="field col-span-5 text-xs"
                placeholder="หัวข้อ เช่น ขนาด, สี"
                value={attr.key}
                onChange={(e) => handleAttributeChange(idx, "key", e.target.value)}
              />
              <input
                className="field col-span-5 text-xs"
                placeholder="ค่า เช่น 10 นิ้ว"
                value={attr.value}
                onChange={(e) => handleAttributeChange(idx, "value", e.target.value)}
              />
              <button
                type="button"
                onClick={() => handleRemoveAttribute(idx)}
                className="col-span-2 flex items-center justify-center rounded-lg border border-line py-2 text-brand-600 hover:bg-brand-50"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      </form>
    </Modal>
  );
}