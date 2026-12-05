// src/server/models/promotion/CouponRedemption.ts
import { InferSchemaType, Schema } from "mongoose";
import { opts, ref, registerModel } from "../helpers";

const CouponRedemptionSchema = new Schema(
  {
    couponId: { ...ref("Coupon"), required: true, index: true },
    userId: { ...ref("User"), required: true, index: true },
    orderId: { ...ref("Order"), required: true, index: true },
    orderOn: { type: String, required: true, trim: true },
    discountAmount: { type: Number, required: true, min: 0 },
  },
  opts
);

CouponRedemptionSchema.index({ couponId: 1, userId: 1 });
CouponRedemptionSchema.index({ couponId: 1, orderId: 1 }, { unique: true });

export type CouponRedemptionDoc = InferSchemaType<typeof CouponRedemptionSchema>;
export const CouponRedemption = registerModel(
  "CouponRedemption",
  CouponRedemptionSchema
);