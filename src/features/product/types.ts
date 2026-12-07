export type ProductStatus = "active" | "archived";

export interface ProductAttribute {
  key: string;
  value: string;
}

export interface Product {
  _id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  categoryName?: string;
  brandId: string;
  brandName?: string;
  price: number;
  images: string[];
  attributes: ProductAttribute[];
  status: ProductStatus;
  ratingAvg: number;
  ratingCount: number;
  stock: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductFormPayload {
  sku: string;
  name: string;
  slug?: string;
  description: string;
  categoryId: string;
  brandId: string;
  price: number;
  images: string[];
  attributes: ProductAttribute[];
  status: ProductStatus;
  stock: number;
}

export function toProductSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-ก-ฮะ-์]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateProductPayload(payload: ProductFormPayload): string | null {
  if (!payload.sku.trim()) return "กรุณากรอกรหัสสินค้า (SKU)";
  if (!payload.name.trim()) return "กรุณากรอกชื่อสินค้า";
  if (!payload.categoryId.trim()) return "กรุณาเลือกหรือระบุหมวดหมู่สินค้า (Category)";
  if (!payload.brandId.trim()) return "กรุณาเลือกหรือระบุแบรนด์ (Brand)";
  if (!Number.isFinite(payload.price) || payload.price < 0) {
    return "ราคาสินค้าต้องไม่ติดลบ";
  }
  if (!Number.isFinite(payload.stock) || payload.stock < 0) {
    return "จำนวนสต็อกต้องไม่ติดลบ";
  }
  return null;
}