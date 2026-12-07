import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { readBody, route } from "@/lib/http";
import { createUser, listUsers, parseListQuery } from "@/server/services/admin-users.service";

export const GET = route(async (req) => {
  await requireAdmin();
  return NextResponse.json(await listUsers(parseListQuery(req.nextUrl.searchParams)));
});

export const POST = route(async (req) => {
  await requireAdmin();
  const user = await createUser(await readBody(req));
  return NextResponse.json(user, { status: 201 });
});
