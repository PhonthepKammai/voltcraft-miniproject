import { requireAdmin } from "@/lib/admin-guard";
import { noContent, readBody, route } from "@/lib/http";
import { resetUserPassword } from "@/server/services/admin-users.service";

type Ctx = { params: Promise<{ id: string }> };

export const POST = route<Ctx>(async (req, { params }) => {
  await requireAdmin();
  const { id } = await params;
  await resetUserPassword(id, await readBody(req));
  return noContent();
});
