"use client";

import React, { useRef, useState } from "react";
import { Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { Field } from "@/shared/ui/Field";
import { useToast } from "@/shared/ui/ToastProvider";

interface ImageUploadFieldProps {
  id: string;
  label: string;
  value?: string;
  onChange: (nextValue: string | undefined) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  previewAlt?: string;
  maxSizeMb?: number;
  previewShape?: "square" | "wide";
}

export function ImageUploadField({
  id,
  label,
  value = "",
  onChange,
  error,
  required,
  placeholder = "https://example.com/image.png",
  previewAlt = "ตัวอย่างรูปภาพ",
  maxSizeMb = 2,
  previewShape = "square",
}: ImageUploadFieldProps) {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imgBroken, setImgBroken] = useState(false);

  const hasValue = Boolean(value && value.trim());
  const showPreview = hasValue && !imgBroken;

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImgBroken(false);
    const trimmed = e.target.value;
    onChange(trimmed.trim() ? trimmed : undefined);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("กรุณาเลือกไฟล์รูปภาพเท่านั้น (PNG, JPG, WebP)");
      return;
    }

    const maxBytes = maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error(`ขนาดไฟล์ต้องไม่เกิน ${maxSizeMb} MB`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImgBroken(false);
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClear = () => {
    setImgBroken(false);
    onChange(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Field label={label} htmlFor={id} error={error} required={required}>
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-dashed border-line bg-canvas/80 p-3 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-4">
        {/* คอลัมน์ซ้าย: กรอบรูป Preview (ขยายขนาดขึ้นเล็กน้อย) */}
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-2 shadow-2xs ${
            previewShape === "wide"
              ? "h-20 w-32 sm:h-24 sm:w-40"
              : "size-20 sm:size-24"
          }`}
        >
          {showPreview ? (
            <img
              src={value}
              alt={previewAlt}
              onError={() => setImgBroken(true)}
              className="h-full w-full object-contain"
            />
          ) : (
            <ImageIcon className="size-7 text-ink-muted/50" />
          )}
        </div>

        {/* คอลัมน์ขวา: ช่องกรอก URL + ปุ่มเลือกไฟล์/ลบ */}
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2">
            <input
              id={id}
              type="text"
              className="field min-w-0 flex-1 text-xs"
              placeholder={placeholder}
              value={value}
              onChange={handleUrlChange}
              aria-invalid={Boolean(error)}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-outline shrink-0 px-3 py-2 text-xs"
            >
              <Upload className="size-3.5" />
              <span>เลือกไฟล์</span>
            </button>

            {hasValue && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="ลบรูปภาพ"
                title="ลบรูปภาพ"
                className="inline-flex shrink-0 items-center justify-center rounded-xl border border-line bg-white p-2 text-brand-600 transition-colors hover:bg-brand-50"
              >
                <Trash2 className="size-4" />
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          <div className="text-[11px]">
            {showPreview ? (
              <p className="truncate font-medium text-ink-muted">
                {value.startsWith("data:")
                  ? "ใช้ไฟล์รูปภาพที่อัปโหลดจากเครื่องแล้ว"
                  : `ลิงก์รูป: ${value}`}
              </p>
            ) : (
              <p className="text-ink-muted/80">
                วาง URL รูปภาพ หรือกดปุ่ม &ldquo;เลือกไฟล์&rdquo; (สูงสุด {maxSizeMb} MB)
              </p>
            )}
          </div>
        </div>
      </div>
    </Field>
  );
}