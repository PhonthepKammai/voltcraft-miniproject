import { Schema } from "mongoose";
import { opts, ref, registerModel } from "../helpers";

export const REVIEW_STATUS = ["published", "hidden"] as const;

const ReviewSchema = new Schema(
  {
    productId: { ...ref("Product"), required: true, index: true },
    customerId: { ...ref("User"), required: true },
    orderId: { ...ref("Order"), required: true },

    rating: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
    comment: { type: String, trim: true, maxlength: 2000, default: "" },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (v: string[]) => Array.isArray(v) && v.length <= 5,
        message: "Can attach up to 5 images for review.",
      },
    },
    status: { type: String, enum: REVIEW_STATUS, default: "published", index: true },

    reply: {
      text: { type: String, trim: true, maxlength: 1000 },
      by: { ...ref("User") },
      at: Date,
    },
  },
  opts
);

// ป้องกันการรีวิวสินค้าชิ้นเดิมซ้ำในออเดอร์เดียวกัน
ReviewSchema.index({ customerId: 1, productId: 1, orderId: 1 }, { unique: true });

// สำหรับหน้าสินค้า: ดึงรีวิวที่เผยแพร่แล้ว เรียงจากใหม่ไปเก่า
ReviewSchema.index({ productId: 1, status: 1, createdAt: -1 });

// สำหรับหน้าประวัติของลูกค้า: ดึงรีวิวทั้งหมดของฉัน เรียงจากใหม่ไปเก่า
ReviewSchema.index({ customerId: 1, createdAt: -1 });

export const Review = registerModel("Review", ReviewSchema);