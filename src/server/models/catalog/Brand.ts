// models/catalog/Brand.ts
import { Schema } from "mongoose";
import { applyAutoSlug, opts, registerModel, toSlug } from "../helpers";
import { applyCleanRedDefaultMedia } from "../media";

const BrandSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logo: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    isFeatured: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 }, // เรียงลำดับโลโก้หน้าแรก (เลขน้อยขึ้นก่อน)
    isActive: { type: Boolean, default: true, index: true },
  },
  opts
);


BrandSchema.index({ isActive: 1, isFeatured: 1, sortOrder: 1 });
applyAutoSlug(BrandSchema);
applyCleanRedDefaultMedia(BrandSchema, { field: "logo" });

export const Brand = registerModel("Brand", BrandSchema);