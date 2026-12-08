// app/api/admin/brands/route.ts
import { handle, created, parseBody } from "@/server/http";
import { requireRole } from "@/server/auth/guards";
import * as brandService from "@/server/services/catalog/brand.service";
import { brandCreateSchema } from "@/features/brands/contract/schema";

export const POST = handle(async (req) => {
  await requireRole(["admin"]);
  const input = await parseBody(req, brandCreateSchema);
  return created(await brandService.createBrand(input));
});