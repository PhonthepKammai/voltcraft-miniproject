import { NextResponse } from "next/server";
import { connectDB } from "@/server/db/connect";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { User } from "@/server/models";
import { buildEmailAvatarDataUrl } from "@/server/models/helpers";

export const AUTH_COOKIE_NAME = "voltcraft_auth";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export type AuthTokenPayload = {
  sub: string;
  roles: string[];
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  roles: string[];
};

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET is missing or shorter than 16 characters");
  }
  return new TextEncoder().encode(secret);
}

export async function signAuthToken(payload: AuthTokenPayload): Promise<string> {
  const plainRoles = Array.isArray(payload.roles)
    ? payload.roles.map((role) => String(role))
    : [];

  return new SignJWT({ roles: plainRoles })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyAuthToken(token: string): Promise<AuthTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || !Array.isArray(payload.roles)) {
      return null;
    }
    return {
      sub: payload.sub,
      roles: payload.roles.filter((r): r is string => typeof r === "string"),
    };
  } catch {
    return null;
  }
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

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