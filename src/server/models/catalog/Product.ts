// models/catalog/Product.ts
import { Schema } from "mongoose";
import { applyAutoSlug, opts, ref, registerModel } from "../helpers";

const ProductSchema = new Schema(
  {
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    description:  { type: String, trim: true, default: ""},

    categoryId: { ...ref("Category"), required: true, index: true },
    brandId: { ...ref("Brand"), required: true, index: true },

    price: { type: Number, required: true, min: 0 },

    sale: {
      isActive: { type: Boolean, default: false },
      type: { type: String, enum: ["percent", "fixed"], default: "fixed" },
      value: { type: Number, default: 0, min: 0 },
      startsAt: Date,
      expiresAt: Date,
    },

    images: { type: [String], default: [] },
    attributes: [{ key: String, value: String }],

    status: { 
      type: String, 
      enum: ["active", "archived"], 
      default: "active", 
      index: true 
    },

    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0},
    stock: { type: Number, default: 0, min: 0 },
  },
  opts
);

applyAutoSlug(ProductSchema);

ProductSchema.index({ name: "text", sku: "text" });
ProductSchema.index({ status: 1, categoryId: 1 });
ProductSchema.index({ status: 1, brandId: 1 });

export const Product = registerModel("Product", ProductSchema);