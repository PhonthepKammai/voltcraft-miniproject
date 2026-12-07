import { HttpError } from "./http";
import { getSessionUser } from "@/server/auth/auth";

/**
 * จุดเดียวที่ต้องต่อกับระบบ auth ของโปรเจกต์
 * คืน { id } ของแอดมินที่ล็อกอินอยู่ และ throw HttpError ถ้ายังไม่ได้ล็อกอิน / บัญชีไม่ active / ไม่มีสิทธิ์ admin
 */
export async function requireAdmin(): Promise<{ id: string }> {
  const session = await getSessionUser();

  if (!session) {
    throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
  }

  if (!Array.isArray(session.roles) || !session.roles.includes("admin")) {
    throw new HttpError(403, "ไม่มีสิทธิ์เข้าถึงสำหรับผู้ดูแลระบบ");
  }

  return { id: session.id };
}