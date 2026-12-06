import "server-only";
import { getSessionUser, type SessionUser } from "./session";

export class AuthGuardError extends Error {
  status: number;

  constructor(message: string, status: 401 | 403) {
    super(message);
    this.name = "AuthGuardError";
    this.status = status;
  }
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSessionUser();
  if (!session) {
    throw new AuthGuardError("กรุณาเข้าสู่ระบบก่อนดำเนินการ", 401);
  }
  return session;
}

export async function requireRole(allowedRoles: string[]): Promise<SessionUser> {
  const session = await requireSession();
  const hasRole = session.roles.some((role) => allowedRoles.includes(role));
  if (!hasRole) {
    throw new AuthGuardError("คุณไม่มีสิทธิ์เข้าถึงส่วนนี้", 403);
  }
  return session;
}