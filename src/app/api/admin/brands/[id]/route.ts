// app/api/admin/brands/[id]/route.ts
import { handle, ok, parseBody } from "@/server/http";
import { requireRole } from "@/server/auth/guards";
import * as brandService from "@/server/services/catalog/brand.service";
import { brandCreateSchema } from "@/features/brand/contract/schema";

const brandUpdateSchema = brandCreateSchema.partial();

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const PATCH = handle(async (req, context: RouteContext) => {
  await requireRole(["admin"]);
  const { id } = await context.params;
  const input = await parseBody(req, brandUpdateSchema);
  return ok(await brandService.updateBrand(id, input));
});

export const DELETE = handle(async (_req, context: RouteContext) => {
  await requireRole(["admin"]);
  const { id } = await context.params;
  return ok(await brandService.deleteBrand(id));
});