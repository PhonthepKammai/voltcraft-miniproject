// features/brands/contract/types.ts
export type BrandView = {
  id: string;
  name: string;
  slug: string;
  logo: string;
  description: string;
  isFeatured: boolean;
  sortOrder: number;
  isActive: boolean;
};

/** เฉพาะหน้า admin ที่แสดงวันที่จริง ถ้าไม่แสดงก็ไม่ต้องมี */
export type BrandAdminView = BrandView & {
  createdAt: string;
  updatedAt: string;
};

/** การ์ดหน้าร้าน: ข้อมูลย่อย + จำนวนสินค้า (ค่านี้มาจาก aggregate ไม่ใช่ field ของ model) */
export type BrandSummary = Pick<BrandView, "id" | "name" | "slug" | "logo"> & {
  productCount?: number;
};
