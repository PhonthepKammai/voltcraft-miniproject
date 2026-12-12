import { Types } from "mongoose";
import {
  BrandCreateInput,
  BrandListQuery,
} from "@/features/brand/contract/schema";
import { BrandView } from "@/features/brand/contract/types";
import { connectDB } from "@/server/db/connect";
import { toBrandView } from "./brand.mapper";
import { isDuplicateKey } from "@/server/db/errors";
import { HttpError } from "@/server/http/errors";
import { Brand } from "@/server/models";

// ถ้ามี BrandUpdateInput แยกใน contract/schema สามารถใช้ Partial<BrandCreateInput> หรือ BrandUpdateInput แทนได้ครับ
export type BrandUpdateInput = Partial<BrandCreateInput>;

function assertValidObjectId(id: string): void {
  if (!Types.ObjectId.isValid(id)) {
    throw new HttpError(400, "รหัสแบรนด์ไม่ถูกต้อง");
  }
}

export async function createBrand(input: BrandCreateInput): Promise<BrandView> {
  await connectDB();
  try {
    const doc = await Brand.create(input);
    return toBrandView(doc.toObject());
  } catch (e) {
    if (isDuplicateKey(e)) {
      throw new HttpError(409, "ชื่อหรือ slug ของแบรนด์นี้มีอยู่แล้ว");
    }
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

export async function updateBrand(
  id: string,
  input: BrandUpdateInput,
): Promise<BrandView> {
  assertValidObjectId(id);
  await connectDB();

  try {
    const updated = await Brand.findByIdAndUpdate(
      id,
      { $set: input },
      { new: true, runValidators: true },
    ).lean();

    if (!updated) {
      throw new HttpError(404, "ไม่พบข้อมูลแบรนด์ที่ต้องการแก้ไข");
    }

    return toBrandView(updated);
  } catch (e) {
    if (isDuplicateKey(e)) {
      throw new HttpError(409, "ชื่อหรือ slug ของแบรนด์นี้มีอยู่แล้ว");
    }
    throw e;
  }
}

export async function deleteBrand(id: string): Promise<{ id: string }> {
  assertValidObjectId(id);
  await connectDB();

  const deleted = await Brand.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new HttpError(404, "ไม่พบข้อมูลแบรนด์ที่ต้องการลบ");
  }

  return { id };
}