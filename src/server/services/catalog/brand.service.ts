import {
  BrandCreateInput,
  BrandListQuery,
} from "@/features/brands/contract/schema";
import { BrandView } from "@/features/brands/contract/types";
import { connectDB } from "@/server/db/connect";
import { toBrandView } from "./brand.mapper";
import { isDuplicateKey } from "@/server/db/errors";
import { HttpError } from "@/server/http/errors";
import { Brand } from "@/server/models";

// server/services/brand.service.ts
export async function createBrand(input: BrandCreateInput): Promise<BrandView> {
  await connectDB();
  try {
    const doc = await Brand.create(input); // input ผ่านการตัด field แปลกปลอมแล้ว
    return toBrandView(doc.toObject());
  } catch (e) {
    if (isDuplicateKey(e))
      throw new HttpError(409, "ชื่อหรือ slug ของแบรนด์นี้มีอยู่แล้ว");
    throw e;
  }
}

export async function listBrands(q: BrandListQuery): Promise<BrandView[]> {
  await connectDB();
  const filter = {
    isActive: true,
    ...(q.featured !== undefined && { isFeatured: q.featured }),
  };
  const rows = await Brand.find(filter).sort({ sortOrder: 1, name: 1 }).lean();
  return rows.map(toBrandView);
}