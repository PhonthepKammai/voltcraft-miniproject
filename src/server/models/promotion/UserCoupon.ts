// src/server/models/promotion/UserCoupon.ts
import { InferSchemaType, Schema } from "mongoose";
import { opts, ref, registerModel } from "../helpers";

const UserCouponSchema = new Schema(
  {
    userId: { ...ref("User"), required: true, index: true },
    couponId: { ...ref("Coupon"), required: true, index: true },
    status: {
      type: String,
      enum: ["claimed", "used", "expired"],
      default: "claimed",
      index: true,
    },
    claimedAt: { type: Date, default: () => new Date() },
    usedAt: { type: Date, default: null },
    orderId: { ...ref("Order"), default: null },
  },
  opts
);

// ป้องกันการกดรับคูปองเดิมซ้ำในบัญชีเดียว (ถ้าให้รับได้ 1 ครั้งต่อคน)
UserCouponSchema.index({ userId: 1, couponId: 1 }, { unique: true });

export type UserCouponDoc = InferSchemaType<typeof UserCouponSchema>;
export const UserCoupon = registerModel("UserCoupon", UserCouponSchema);