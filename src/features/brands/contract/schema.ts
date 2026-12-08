// features/brand/schema.ts
import * as z from "zod";
import { imageRef, slugField, text } from "@/shared/validation/fields";

export const brandCreateSchema = z.object({
  name: text("ชื่อแบรนด์", { max: 100 }),
  slug: slugField.optional(),                       // ไม่ส่ง → model สร้างจากชื่อ (applyAutoSlug)
  logo: imageRef.optional(),
  description: text("คำอธิบาย", { min: 0, max: 500 }).optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number({ error: "ลำดับต้องเป็นตัวเลข" }).int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
});

// แก้ไข: ทุก field เป็น optional + ต้องมีอย่างน้อย 1 ค่า (refine ทำเป็นขั้นสุดท้าย)
export const brandUpdateSchema = brandCreateSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, { error: "ไม่มีข้อมูลสำหรับแก้ไข" });

export const brandListQuerySchema = z.object({
  featured: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
});

export type BrandCreateInput = z.infer<typeof brandCreateSchema>;
export type BrandUpdateInput = z.infer<typeof brandUpdateSchema>;
export type BrandListQuery = z.infer<typeof brandListQuerySchema>;