export type BannerStatus = "active" | "inactive";

export interface HeroBanner {
  _id: string;
  title: string;
  subtitle?: string;
  badgeText?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  ctaLabel?: string;
  href: string;
  order: number;
  status: BannerStatus;
  updatedAt?: string;
}

export interface HeroBannerFormPayload {
  title: string;
  subtitle: string;
  badgeText: string;
  imageUrl: string;
  mobileImageUrl: string;
  ctaLabel: string;
  href: string;
  order: number;
  status: BannerStatus;
}

export function validateHeroBannerPayload(
  payload: HeroBannerFormPayload
): string | null {
  if (!payload.title.trim()) return "กรุณากรอกหัวข้อแบนเนอร์";
  if (!payload.imageUrl.trim()) return "กรุณาใส่ลิงก์รูปภาพหรือเลือกรูปแบนเนอร์";
  if (!payload.href.trim()) return "กรุณาระบุลิงก์ปลายทางเมื่อกดแบนเนอร์";
  if (!Number.isFinite(payload.order) || payload.order < 0) {
    return "ลำดับการแสดงผลต้องเป็นตัวเลข 0 ขึ้นไป";
  }
  return null;
}