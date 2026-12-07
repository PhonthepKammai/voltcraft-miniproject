import React, { useState, useEffect } from "react";
import { Coupon, CouponFormPayload, CouponType, validateCouponPayload } from "@/features/coupon/types";

interface Props {
  isOpen: boolean;
  editingCoupon: Coupon | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CouponFormPayload) => Promise<void>;
}

function toDatetimeLocal(isoOrDate: string): string {
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function parseCsvIds(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function CouponFormModal({
  isOpen,
  editingCoupon,
  isSubmitting,
  onClose,
  onSubmit,
}: Props) {
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<CouponType>("fixed");
  const [value, setValue] = useState<number>(100);
  const [maxDiscount, setMaxDiscount] = useState<string>("");
  const [minSpend, setMinSpend] = useState<number>(0);
  const [requiresClaim, setRequiresClaim] = useState(false);
  const [usageLimit, setUsageLimit] = useState<string>("");
  const [perUserLimit, setPerUserLimit] = useState<number>(1);
  const [claimLimit, setClaimLimit] = useState<string>("");
  const [productIdsText, setProductIdsText] = useState("");
  const [categoryIdsText, setCategoryIdsText] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingCoupon) {
      setCode(editingCoupon.code);
      setTitle(editingCoupon.title);
      setDescription(editingCoupon.description);
      setType(editingCoupon.type);
      setValue(editingCoupon.value);
      setMaxDiscount(editingCoupon.maxDiscount !== null ? String(editingCoupon.maxDiscount) : "");
      setMinSpend(editingCoupon.minSpend);
      setRequiresClaim(editingCoupon.requiresClaim);
      setUsageLimit(editingCoupon.usageLimit !== null ? String(editingCoupon.usageLimit) : "");
      setPerUserLimit(editingCoupon.perUserLimit);
      setClaimLimit(editingCoupon.claimLimit !== null ? String(editingCoupon.claimLimit) : "");
      setProductIdsText(editingCoupon.applicableProductIds.join(", "));
      setCategoryIdsText(editingCoupon.applicableCategoryIds.join(", "));
      setStartsAt(toDatetimeLocal(editingCoupon.startsAt));
      setExpiresAt(toDatetimeLocal(editingCoupon.expiresAt));
      setIsActive(editingCoupon.isActive);
    } else {
      const now = new Date();
      const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      setCode("");
      setTitle("");
      setDescription("");
      setType("fixed");
      setValue(100);
      setMaxDiscount("");
      setMinSpend(0);
      setRequiresClaim(false);
      setUsageLimit("");
      setPerUserLimit(1);
      setClaimLimit("");
      setProductIdsText("");
      setCategoryIdsText("");
      setStartsAt(toDatetimeLocal(now.toISOString()));
      setExpiresAt(toDatetimeLocal(nextWeek.toISOString()));
      setIsActive(true);
    }
    setError("");
  }, [editingCoupon, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: CouponFormPayload = {
      code: code.trim().toUpperCase(),
      title: title.trim(),
      description: description.trim(),
      type,
      value: Number(value),
      maxDiscount:
        type === "percent" && maxDiscount.trim() !== "" ? Number(maxDiscount) : null,
      minSpend: Number(minSpend) || 0,
      applicableProductIds: parseCsvIds(productIdsText),
      applicableCategoryIds: parseCsvIds(categoryIdsText),
      requiresClaim,
      usageLimit: usageLimit.trim() !== "" ? Number(usageLimit) : null,
      perUserLimit: Number(perUserLimit) || 1,
      claimLimit:
        requiresClaim && claimLimit.trim() !== "" ? Number(claimLimit) : null,
      startsAt: new Date(startsAt).toISOString(),
      expiresAt: new Date(expiresAt).toISOString(),
      isActive,
    };

    const validationError = validateCouponPayload(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    await onSubmit(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="card w-full max-w-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-lg font-bold text-ink">
            {editingCoupon ? `แก้ไขคูปอง: ${editingCoupon.code}` : "สร้างคูปองส่วนลดใหม่"}
          </h2>
          <button onClick={onClose} className="text-ink-muted hover:text-ink text-sm">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs font-medium text-brand-700">
              {error}
            </div>
          )}

          {/* ข้อมูลหลัก */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">รหัสคูปอง (Code) *</label>
              <input
                required
                className="field font-mono uppercase"
                placeholder="เช่น SAVE200"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">ชื่อแคมเปญ / คูปอง *</label>
              <input
                required
                className="field"
                placeholder="เช่น ลดทันที 200 บาท เมื่อสั่งซื้อครบ 1,000 บาท"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">รายละเอียดเงื่อนไข</label>
            <input
              className="field"
              placeholder="คำอธิบายเพิ่มเติมสำหรับแสดงให้ลูกค้าเห็น"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* ประเภทและมูลค่าส่วนลด */}
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              เงื่อนไขส่วนลด
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">ประเภทส่วนลด *</label>
                <select
                  className="field"
                  value={type}
                  onChange={(e) => setType(e.target.value as CouponType)}
                >
                  <option value="fixed">ลดเป็นเงิน (บาท)</option>
                  <option value="percent">ลดเป็นเปอร์เซ็นต์ (%)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  {type === "fixed" ? "มูลค่า (บาท) *" : "ส่วนลด (%) *"}
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={type === "percent" ? 100 : undefined}
                  className="field"
                  value={value}
                  onChange={(e) => setValue(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  เพดานสูงสุด (บาท)
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={type !== "percent"}
                  className="field disabled:bg-slate-100 disabled:text-slate-400"
                  placeholder={type === "percent" ? "ไม่จำกัด" : "-"}
                  value={maxDiscount}
                  onChange={(e) => setMaxDiscount(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">ยอดซื้อขั้นต่ำ (บาท)</label>
                <input
                  type="number"
                  min={0}
                  className="field"
                  value={minSpend}
                  onChange={(e) => setMinSpend(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* โควต้าและการกดเก็บ */}
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                โควต้าการใช้งานและการกดเก็บ
              </p>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={requiresClaim}
                  onChange={(e) => setRequiresClaim(e.target.checked)}
                />
                <span>ต้องกดเก็บคูปองก่อนใช้ (requiresClaim)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">โควต้าใช้รวมทั้งระบบ</label>
                <input
                  type="number"
                  min={1}
                  className="field"
                  placeholder="เว้นว่าง = ไม่จำกัด"
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">จำกัดต่อ 1 บัญชี *</label>
                <input
                  type="number"
                  min={1}
                  required
                  className="field"
                  value={perUserLimit}
                  onChange={(e) => setPerUserLimit(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">โควต้าการกดเก็บ</label>
                <input
                  type="number"
                  min={1}
                  disabled={!requiresClaim}
                  className="field disabled:bg-slate-100 disabled:text-slate-400"
                  placeholder={requiresClaim ? "เว้นว่าง = ไม่จำกัด" : "เฉพาะกดเก็บ"}
                  value={claimLimit}
                  onChange={(e) => setClaimLimit(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* ขอบเขตสินค้า / หมวดหมู่ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Product IDs ที่ร่วมรายการ (คั่นด้วยจุลภาค)
              </label>
              <input
                className="field font-mono text-xs"
                placeholder="เว้นว่าง = ใช้ได้ทุกสินค้า"
                value={productIdsText}
                onChange={(e) => setProductIdsText(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Category IDs ที่ร่วมรายการ (คั่นด้วยจุลภาค)
              </label>
              <input
                className="field font-mono text-xs"
                placeholder="เว้นว่าง = ใช้ได้ทุกหมวดหมู่"
                value={categoryIdsText}
                onChange={(e) => setCategoryIdsText(e.target.value)}
              />
            </div>
          </div>

          {/* ช่วงเวลาและสถานะ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">วันเวลาเริ่มใช้งาน *</label>
              <input
                type="datetime-local"
                required
                className="field"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">วันเวลาหมดอายุ *</label>
              <input
                type="datetime-local"
                required
                className="field"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <span>เปิดใช้งานคูปอง (isActive)</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <button type="button" onClick={onClose} className="btn-outline">
              ยกเลิก
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? "กำลังบันทึก..." : "บันทึกคูปอง"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}