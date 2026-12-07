import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { noContent, readBody, route } from "@/lib/http";
import { deleteUser, updateUser } from "@/server/services/admin-users.service";

// Next.js 15+: params เป็น Promise (ถ้าใช้ Next 14 ให้เปลี่ยนเป็น { params: { id: string } } แล้วเอา await ออก)
type Ctx = { params: Promise<{ id: string }> };

export const PATCH = route<Ctx>(async (req, { params }) => {
  const admin = await requireAdmin();
  const { id } = await params;
  return NextResponse.json(await updateUser(admin.id, id, await readBody(req)));
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const admin = await requireAdmin();
  const { id } = await params;
  await deleteUser(admin.id, id);
  return noContent();
});
