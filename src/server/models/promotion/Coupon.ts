// src/server/models/promotion/Coupon.ts
import { HydratedDocument, InferSchemaType, Schema } from "mongoose";
import { opts, ref, registerModel } from "../helpers";

const CouponSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },

    type: {
      type: String,
      enum: ["fixed", "percent"],
      required: true,
    },
    value: { type: Number, required: true, min: 0 }, // บาท (ถ้า fixed) หรือ % (ถ้า percent)
    maxDiscount: { type: Number, default: null, min: 0 }, // เพดานส่วนลดสูงสุด (บาท) กรณี percent
    minSpend: { type: Number, default: 0, min: 0 }, // ยอดซื้อขั้นต่ำ (บาท)

    applicableProductIds: {
      type: [ref("Product")],
      default: [], // ว่าง = ใช้ได้กับทุกสินค้า
    },
    applicableCategoryIds: {
      type: [ref("Category")],
      default: [], // ว่าง = ใช้ได้กับทุกหมวดหมู่
    },

    requiresClaim: { type: Boolean, default: false }, // true = ต้องกดเก็บคูปองก่อนใช้

    usageLimit: { type: Number, default: null, min: 1 }, // โควต้าการใช้รวมทั้งระบบ (null = ไม่จำกัด)
    usedCount: { type: Number, default: 0, min: 0 }, // ใช้ไปแล้วกี่ครั้ง

    perUserLimit: { type: Number, default: 1, min: 1 }, // จำกัดจำนวนครั้งต่อ 1 บัญชี
    claimLimit: { type: Number, default: null, min: 1 }, // โควต้าการกดเก็บ (null = ไม่จำกัด)
    claimedCount: { type: Number, default: 0, min: 0 }, // กดเก็บไปแล้วกี่ครั้ง

    startsAt: { type: Date, required: true, index: true },
    expiresAt: { type: Date, required: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  opts
);

CouponSchema.index({ isActive: 1, startsAt: 1, expiresAt: 1 });

export type CouponDoc = InferSchemaType<typeof CouponSchema>;

CouponSchema.pre("validate", function (this: HydratedDocument<CouponDoc>) {
  if (typeof this.value === "number") {
    if (this.value <= 0) {
      this.invalidate("value", "Discount value must be greater than 0");
    } else if (this.type === "percent" && this.value > 100) {
      this.invalidate("value", "Percentage discount cannot exceed 100");
    }
  }

  if (this.startsAt && this.expiresAt && this.expiresAt <= this.startsAt) {
    this.invalidate("expiresAt", "expiresAt must be after startsAt");
  }
});

export const Coupon = registerModel("Coupon", CouponSchema);