import { Schema } from "mongoose";
import { applyAutoSlug, opts, registerModel } from "../helpers";
import { applyCleanRedDefaultMedia } from "../media";

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true},
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true},
    icon: { type: String, trim: true, default: ""},
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  opts
);

CategorySchema.index({ isActive: 1, sortOrder: 1 });

applyAutoSlug(CategorySchema);
applyCleanRedDefaultMedia(CategorySchema, { field: "icon", kind: "icon" });
export const Category = registerModel("Category", CategorySchema);