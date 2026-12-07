export type FlashSaleDiscountType = "percent" | "fixed";
export type FlashSaleStatus = "draft" | "active" | "cancelled";

export interface FlashSaleItem {
  productId: string;
  productName?: string; // ใช้แสดงผลเพิ่มเติมใน UI
  type: FlashSaleDiscountType;
  value: number;
  quota: number;
  remaining: number;
}

export interface FlashSale {
  _id: string;
  name: string;
  startsAt: string; // ISO string
  endsAt: string; // ISO string
  status: FlashSaleStatus;
  items: FlashSaleItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface FlashSaleItemPayload {
  productId: string;
  productName?: string;
  type: FlashSaleDiscountType;
  value: number;
  quota: number;
  remaining: number;
}

export interface FlashSaleFormPayload {
  name: string;
  startsAt: string;
  endsAt: string;
  status: FlashSaleStatus;
  items: FlashSaleItemPayload[];
}

export interface CatalogProductOption {
  _id: string;
  sku: string;
  name: string;
  price: number;
  stock: number;
  image?: string;
}

export function validateFlashSalePayload(payload: FlashSaleFormPayload): string | null {
  if (!payload.name.trim()) {
    return "กรุณากรอกชื่อแคมเปญ Flash Sale";
  }

  const start = new Date(payload.startsAt).getTime();
  const end = new Date(payload.endsAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return "กรุณาระบุวันเวลาเริ่มและสิ้นสุดให้ถูกต้อง";
  }
  if (end <= start) {
    return "เวลาสิ้นสุดต้องหลังเวลาเริ่ม";
  }

  const seenProducts = new Set<string>();
  for (const item of payload.items) {
    const pid = item.productId.trim();
    if (!pid) {
      return "กรุณาระบุ Product ID ให้ครบทุกรายการ";
    }
    if (seenProducts.has(pid)) {
      return `มีสินค้าซ้ำกันในแคมเปญเดียวกัน (${pid})`;
    }
    seenProducts.add(pid);

    if (!Number.isFinite(item.value) || item.value < 0) {
      return "มูลค่าส่วนลดต้องไม่ติดลบ";
    }
    if (item.type === "percent" && item.value > 100) {
      return "ส่วนลดแบบเปอร์เซ็นต์ต้องไม่เกิน 100";
    }
    if (!Number.isFinite(item.quota) || item.quota < 1) {
      return "โควตาจำนวนที่เปิดขายต้องอย่างน้อย 1";
    }
    if (!Number.isFinite(item.remaining) || item.remaining < 0 || item.remaining > item.quota) {
      return "จำนวนคงเหลือ (remaining) ต้องอยู่ระหว่าง 0 ถึงโควตาทั้งหมด";
    }
  }

  return null;
}