// app/api/admin/brands/route.ts
import { handle, created, parseBody } from "@/server/http";
import { requireRole } from "@/server/auth/guards";
import * as brandService from "@/server/services/catalog/brand.service";
import { brandCreateSchema, brandListQuerySchema } from "@/features/brand/contract/schema";

export const POST = handle(async (req) => {
  await requireRole(["admin"]);
  const input = await parseBody(req, brandCreateSchema);
  return created(await brandService.createBrand(input));
});

export const GET = handle(async (req) => {
  await requireRole(["admin"]);
  const { searchParams } = new URL(req.url);
  const rawQuery = Object.fromEntries(searchParams.entries());
  const q = brandListQuerySchema.parse(rawQuery)
  return created(await brandService.listBrands(q));
});
