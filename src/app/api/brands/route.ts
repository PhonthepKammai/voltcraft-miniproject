// app/api/brands/route.ts
import { brandListQuerySchema } from "@/features/brands/contract/schema";
import { handle, ok, parse } from "@/server/http";
import * as brandService from "@/server/services/catalog/brand.service";

export const GET = handle(async (req) => {
  const q = parse(brandListQuerySchema, Object.fromEntries(new URL(req.url).searchParams));
  return ok(await brandService.listBrands(q));
});