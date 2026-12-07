export type CouponType = "fixed" | "percent";

export interface Coupon {
  _id: string;
  code: string;
  title: string;
  description: string;
  type: CouponType;
  value: number;
  maxDiscount: number | null;
  minSpend: number;
  applicableProductIds: string[];
  applicableCategoryIds: string[];
  requiresClaim: boolean;
  usageLimit: number | null;
  usedCount: number;
  perUserLimit: number;
  claimLimit: number | null;
  claimedCount: number;
  startsAt: string; // ISO string
  expiresAt: string; // ISO string
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CouponFormPayload {
  code: string;
  title: string;
  description: string;
  type: CouponType;
  value: number;
  maxDiscount: number | null;
  minSpend: number;
  applicableProductIds: string[];
  applicableCategoryIds: string[];
  requiresClaim: boolean;
  usageLimit: number | null;
  perUserLimit: number;
  claimLimit: number | null;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

//redemption
export interface CouponRedemptionItem {
  _id: string;
  couponId: string;
  couponCode: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  orderId: string;
  orderOn: string; // เช่น "web", "mobile-app", "pos"
  discountAmount: number;
  createdAt: string;
}

export interface CouponClaimItem {
  _id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  status: "claimed" | "used" | "expired";
  claimedAt: string;
  usedAt: string | null;
  orderId: string | null;
}

export function validateCouponPayload(payload: CouponFormPayload): string | null {
  if (!payload.code.trim()) return "กรุณากรอกรหัสคูปอง (Code)";
  if (!payload.title.trim()) return "กรุณากรอกชื่อโปรโมชัน";
  if (Number.isNaN(payload.value) || payload.value <= 0) {
    return "มูลค่าส่วนลดต้องมากกว่า 0";
  }
  if (payload.type === "percent" && payload.value > 100) {
    return "ส่วนลดแบบเปอร์เซ็นต์ต้องไม่เกิน 100%";
  }
  if (payload.minSpend < 0) return "ยอดซื้อขั้นต่ำต้องไม่ติดลบ";
  if (payload.maxDiscount !== null && payload.maxDiscount < 0) {
    return "เพดานส่วนลดสูงสุดต้องไม่ติดลบ";
  }
  if (payload.perUserLimit < 1) {
    return "จำนวนครั้งต่อบัญชีต้องอย่างน้อย 1 ครั้ง";
  }
  if (payload.usageLimit !== null && payload.usageLimit < 1) {
    return "โควต้ารวมต้องอย่างน้อย 1 ครั้ง";
  }
  if (payload.claimLimit !== null && payload.claimLimit < 1) {
    return "โควต้าการกดเก็บต้องอย่างน้อย 1 ครั้ง";
  }

  const start = new Date(payload.startsAt).getTime();
  const end = new Date(payload.expiresAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return "กรุณาระบุวันเวลาเริ่มต้นและวันเวลาหมดอายุให้ถูกต้อง";
  }
  if (end <= start) {
    return "วันเวลาหมดอายุต้องอยู่หลังวันเวลาเริ่มต้น";
  }

  return null;
}