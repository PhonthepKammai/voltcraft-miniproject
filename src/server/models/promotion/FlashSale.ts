// models/catalog/FlashSale.ts
import { Schema } from "mongoose";
import { opts, ref, registerModel } from "../helpers";

/** สินค้าแต่ละตัวในแคมเปญ: ส่วนลด + โควตาจำนวนที่เปิดขายในราคาแฟลช */
const FlashSaleItemSchema = new Schema(
  {
    productId: { ...ref("Product"), required: true },
    type: { type: String, enum: ["percent", "fixed"], required: true },
    value: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator(this: { type?: string }, v: number) {
          return this.type !== "percent" || v <= 100;
        },
        message: "ส่วนลดแบบเปอร์เซ็นต์ต้องไม่เกิน 100",
      },
    },
    quota: { type: Number, required: true, min: 1 }, // จำนวนที่เปิดขายทั้งหมด
    remaining: { type: Number, required: true, min: 0 }, // ตั้งเท่า quota ตอนสร้าง แล้วตัดแบบ atomic
  },
  { _id: false },
);

const FlashSaleSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    startsAt: { type: Date, required: true },
    endsAt: {
      type: Date,
      required: true,
      validate: {
        validator(this: { startsAt?: Date }, v: Date) {
          return !this.startsAt || v > this.startsAt;
        },
        message: "เวลาสิ้นสุดต้องหลังเวลาเริ่ม",
      },
    },
    // draft = ยังไม่เผยแพร่, active = เผยแพร่ (เริ่ม/จบตามช่วงเวลา), cancelled = ยกเลิกกลางคัน
    status: { type: String, enum: ["draft", "active", "cancelled"], default: "draft", index: true },
    items: {
      type: [FlashSaleItemSchema],
      default: [],
      validate: {
        validator: (items: { productId: unknown }[]) =>
          new Set(items.map((i) => String(i.productId))).size === items.length,
        message: "มีสินค้าซ้ำในแคมเปญเดียวกัน",
      },
    },
  },
  opts,
);

// หาแคมเปญที่กำลังขายอยู่
FlashSaleSchema.index({ status: 1, startsAt: 1, endsAt: 1 });
// หาว่าสินค้านี้อยู่ในแคมเปญไหน
FlashSaleSchema.index({ "items.productId": 1 });

export const FlashSale = registerModel("FlashSale", FlashSaleSchema);