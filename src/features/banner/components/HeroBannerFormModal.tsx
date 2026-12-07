"use client";

import React, { useState, useEffect } from "react";
import { Image as ImageIcon, Plus, Upload } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { useToast } from "@/shared/ui/ToastProvider";
import {
  BannerStatus,
  HeroBanner,
  HeroBannerFormPayload,
  validateHeroBannerPayload,
} from "@/features/banner/types";

interface Props {
  isOpen: boolean;
  editingBanner: HeroBanner | null;
  nextOrder: number;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: HeroBannerFormPayload) => Promise<void>;
}

const FORM_ID = "hero-banner-form";

export function HeroBannerFormModal({
  isOpen,
  editingBanner,
  nextOrder,
  isSubmitting,
  onClose,
  onSubmit,
}: Props) {
  const toast = useToast();

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badgeText, setBadgeText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [mobileImageUrl, setMobileImageUrl] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [href, setHref] = useState("/");
  const [order, setOrder] = useState<number>(1);
  const [status, setStatus] = useState<BannerStatus>("active");
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingBanner) {
      setTitle(editingBanner.title);
      setSubtitle(editingBanner.subtitle || "");
      setBadgeText(editingBanner.badgeText || "");
      setImageUrl(editingBanner.imageUrl);
      setMobileImageUrl(editingBanner.mobileImageUrl || "");
      setCtaLabel(editingBanner.ctaLabel || "");
      setHref(editingBanner.href);
      setOrder(editingBanner.order);
      setStatus(editingBanner.status);
    } else {
      setTitle("");
      setSubtitle("");
      setBadgeText("โปรประจำเดือน");
      setImageUrl("");
      setMobileImageUrl("");
      setCtaLabel("ดูรายละเอียด");
      setHref("/");
      setOrder(nextOrder);
      setStatus("active");
    }
    setError("");
  }, [editingBanner, isOpen, nextOrder]);

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "desktop" | "mobile"
  ) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        if (target === "desktop") setImageUrl(reader.result);
        else setMobileImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: HeroBannerFormPayload = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      badgeText: badgeText.trim(),
      imageUrl: imageUrl.trim(),
      mobileImageUrl: mobileImageUrl.trim(),
      ctaLabel: ctaLabel.trim(),
      href: href.trim() || "/",
      order: Number(order),
      status,
    };

    const validationError = validateHeroBannerPayload(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    try {
      await onSubmit(payload);
      toast.success(
        editingBanner ? "อัปเดต Hero Banner เรียบร้อย" : "เพิ่ม Hero Banner เรียบร้อย"
      );
      onClose();
    } catch {
      toast.error("บันทึก Hero Banner ไม่สำเร็จ");
    }
  };

  const previewImg = mobileImageUrl.trim() || imageUrl.trim();

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={editingBanner ? `แก้ไขแบนเนอร์: ${editingBanner.title}` : "เพิ่ม Hero Banner"}
      description="อัปเดตรูปภาพ ข้อความโปรโมชัน ลิงก์ปลายทาง และลำดับการแสดงผลบนหน้าแรก"
      icon={<ImageIcon className="size-5" />}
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
            {isSubmitting ? "กำลังบันทึก..." : "บันทึกแบนเนอร์"}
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

        {/* Live Preview */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            ตัวอย่างการแสดงผล (Live Preview)
          </div>
          <div className="relative aspect-[21/9] w-full overflow-hidden rounded-xl border border-line bg-ink">
            {previewImg ? (
              <img
                src={previewImg}
                alt={title || "ตัวอย่างแบนเนอร์"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-white/60">
                ยังไม่มีรูปภาพแบนเนอร์ — กรอก URL หรือเลือกรูปด้านล่าง
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/40 to-transparent" />
            <div className="relative z-10 flex h-full flex-col justify-center p-4 sm:p-6 max-w-md">
              {badgeText && (
                <span className="mb-1.5 w-fit rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">
                  {badgeText}
                </span>
              )}
              <div className="line-clamp-1 text-sm font-extrabold text-white sm:text-lg">
                {title || "หัวข้อแบนเนอร์โปรโมชัน"}
              </div>
              {subtitle && (
                <p className="mt-1 line-clamp-2 text-[11px] text-white/85 sm:text-xs">
                  {subtitle}
                </p>
              )}
              {ctaLabel && (
                <span className="mt-2.5 inline-flex w-fit rounded-lg bg-brand px-3 py-1 text-[11px] font-bold text-white">
                  {ctaLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* หัวข้อ & สถานะ & ลำดับ */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label className="block text-xs font-semibold mb-1">หัวข้อแบนเนอร์ *</label>
            <input
              data-autofocus
              required
              className="field"
              placeholder="เช่น เครื่องปรับอากาศ Inverter ประหยัดไฟเบอร์ 5"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold mb-1">สถานะ *</label>
            <select
              className="field"
              value={status}
              onChange={(e) => setStatus(e.target.value as BannerStatus)}
            >
              <option value="active">Active (แสดง)</option>
              <option value="inactive">Inactive (ซ่อน)</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold mb-1">ลำดับที่ *</label>
            <input
              type="number"
              required
              min={0}
              className="field"
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
            />
          </div>
        </div>

        {/* คำโปรย */}
        <div>
          <label className="block text-xs font-semibold mb-1">คำอธิบาย / คำโปรย</label>
          <input
            className="field"
            placeholder="เช่น ฟรีค่าติดตั้งมาตรฐาน + ผ่อน 0% นานสูงสุด 10 เดือน"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
        </div>

        {/* ป้ายกำกับ, ข้อความปุ่ม CTA และลิงก์ปลายทาง */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">ป้ายกำกับ (Badge)</label>
            <input
              className="field"
              placeholder="เช่น โปรประจำเดือน"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">ข้อความปุ่ม CTA</label>
            <input
              className="field"
              placeholder="เช่น ช้อปเลย"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">ลิงก์ปลายทาง (URL) *</label>
            <input
              required
              className="field font-mono text-xs"
              placeholder="/?q=แอร์ หรือ /#flash-sales"
              value={href}
              onChange={(e) => setHref(e.target.value)}
            />
          </div>
        </div>

        {/* รูปภาพหลัก (Desktop / ทั่วไป) */}
        <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-bold text-ink">
              ลิงก์รูปภาพแบนเนอร์หลัก *
            </label>
            <label className="btn-outline py-1 px-2.5 text-xs cursor-pointer">
              <Upload className="size-3.5" />
              <span>เลือกรูปจากเครื่อง</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, "desktop")}
                className="hidden"
              />
            </label>
          </div>
          <input
            type="text"
            required
            className="field text-xs"
            placeholder="https://... หรืออัปโหลดรูปจากเครื่อง"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>

        {/* รูปภาพสำหรับมือถือ (ไม่บังคับ) */}
        <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-ink-muted">
              ลิงก์รูปภาพเฉพาะจอมือถือ (ไม่บังคับ — หากเว้นว่างจะใช้รูปหลัก)
            </label>
            <label className="btn-outline py-1 px-2.5 text-xs cursor-pointer">
              <Plus className="size-3.5" />
              <span>เลือกรูปมือถือ</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, "mobile")}
                className="hidden"
              />
            </label>
          </div>
          <input
            type="text"
            className="field text-xs"
            placeholder="https://... (ถ้ามี)"
            value={mobileImageUrl}
            onChange={(e) => setMobileImageUrl(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
}