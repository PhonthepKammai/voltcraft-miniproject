import { api } from "@/shared/lib/api";
import type { BrandView } from "../contract/types";
import type { BrandCreateInput, BrandListQuery } from "../contract/schema";

// features/catalog/api/brands.api.ts
export const brandsApi = {
  list: (q?: BrandListQuery) =>
    api.get<BrandView[]>(`/api/brands${q?.featured ? "?featured=true" : ""}`),
  create: (input: BrandCreateInput) => api.post<BrandView>("/api/admin/brands", input),
};