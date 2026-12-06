import "server-only";
import { cookies } from "next/headers";
import { connectDB } from "@/server/db/connect";
import { User } from "@/server/models";
import { buildEmailAvatarDataUrl } from "@/server/models";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "./token";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  roles: string[];
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const payload = await verifyAuthToken(token);
  if (!payload) {
    return null;
  }

  await connectDB();

  const user = await User.findById(payload.sub)
    .select("_id name email avatar roles status")
    .lean();

  if (!user || user.status === "suspended") {
    return null;
  }

  const email = String(user.email);
  const roles = Array.isArray(user.roles)
    ? user.roles.map((role) => String(role))
    : [];

  return {
    id: String(user._id),
    name: String(user.name),
    email,
    avatar:
      typeof user.avatar === "string" && user.avatar.length > 0
        ? user.avatar
        : buildEmailAvatarDataUrl(email),
    roles,
  };
}