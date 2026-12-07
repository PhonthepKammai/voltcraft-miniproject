import type { Types } from "mongoose";
import { FlashSale } from "@/server/models";

type DiscountType = "percent" | "fixed";

interface FlashSaleDoc {
  _id: Types.ObjectId;
  endsAt: Date;
  items: { productId: Types.ObjectId; type: DiscountType; value: number; quota: number; remaining: number }[];
}

export interface ActiveFlashItem {
  flashSaleId: string;
  endsAt: Date;
  type: DiscountType;
  value: number;
  quota: number;
  remaining: number;
}

/** คำนวณราคาหลังลด (ไม่ติดลบ ปัดทศนิยม 2 ตำแหน่ง) */
export function applyFlashDiscount(price: number, item: Pick<ActiveFlashItem, "type" | "value">) {
  const discounted = item.type === "percent" ? price * (1 - item.value / 100) : price - item.value;
  return Math.max(0, Math.round(discounted * 100) / 100);
}

/**
 * หา flash sale ที่กำลังขายอยู่ของสินค้าหลายตัวในครั้งเดียว (ใช้กับหน้า list ได้ ไม่ต้อง query ทีละตัว)
 * ถ้าสินค้าอยู่ในหลายแคมเปญพร้อมกัน จะใช้แคมเปญแรกที่เจอ — ควรกันไม่ให้ซ้อนกันตอนสร้างแคมเปญ
 */
export async function getActiveFlashItems(productIds: string[]) {
  const result = new Map<string, ActiveFlashItem>();
  if (productIds.length === 0) return result;

  const now = new Date();
  const wanted = new Set(productIds);
  const sales = await FlashSale.find({
    status: "active",
    startsAt: { $lte: now },
    endsAt: { $gt: now },
    "items.productId": { $in: productIds },
  }).lean<FlashSaleDoc[]>();

  for (const sale of sales) {
    for (const item of sale.items) {
      const id = item.productId.toString();
      if (!wanted.has(id) || item.remaining <= 0 || result.has(id)) continue;
      result.set(id, {
        flashSaleId: sale._id.toString(),
        endsAt: sale.endsAt,
        type: item.type,
        value: item.value,
        quota: item.quota,
        remaining: item.remaining,
      });
    }
  }
  return result;
}

/**
 * ตัดโควตาแบบ atomic ตอนสั่งซื้อ — คืน false ถ้าของหมด/แคมเปญหมดเวลา
 * (เช็กเงื่อนไขและตัดใน query เดียว กันสองคนซื้อชิ้นสุดท้ายพร้อมกัน)
 */
export async function claimFlashStock(flashSaleId: string, productId: string, qty = 1) {
  const now = new Date();
  const res = await FlashSale.updateOne(
    {
      _id: flashSaleId,
      status: "active",
      startsAt: { $lte: now },
      endsAt: { $gt: now },
      items: { $elemMatch: { productId, remaining: { $gte: qty } } },
    },
    { $inc: { "items.$.remaining": -qty } },
  );
  return res.modifiedCount === 1;
}

/** คืนโควตาเมื่อยกเลิกออเดอร์ */
export async function releaseFlashStock(flashSaleId: string, productId: string, qty = 1) {
  await FlashSale.updateOne(
    { _id: flashSaleId, "items.productId": productId },
    { $inc: { "items.$.remaining": qty } },
  );
}