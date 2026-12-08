import { BrandView } from "@/features/brands/contract/types";
import { BrandRow } from "@/server/models";

// server/services/mappers/brand.mapper.ts
export const toBrandView = (b: BrandRow): BrandView => ({
  id: String(b._id), name: b.name, slug: b.slug, logo: b.logo ?? "",
  description: b.description ?? "", isFeatured: b.isFeatured,
  sortOrder: b.sortOrder, isActive: b.isActive,
});