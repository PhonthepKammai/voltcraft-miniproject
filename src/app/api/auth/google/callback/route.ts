import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/server/db/connect";
import { User } from "@/server/models";
import { signAuthToken, setSessionCookie } from "@/server/auth/auth";
import { 
  exchangeCodeForProfile,
  getGoogleConfig,
  getRedirectUri,
  GOOGLE_OAUTH_COOKIE,
  safeNextPath,
 } from "@/server/auth/google";

export const dynamic = "force-dynamic";

function clearGoogleCookie(response: NextResponse) {
  response.cookies.set(GOOGLE_OAUTH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth/google",
    maxAge: 0,
  });
}

function fail(origin: string, code: string) {
  const response = NextResponse.redirect(new URL(`/portal/auth?error=${code}`, origin));
  clearGoogleCookie(response);
  return response;
}

/** GET /api/auth/google/callback — Google sends the user back here. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const config = getGoogleConfig();
  if (!config) return fail(origin, "google_not_configured");
  if (url.searchParams.get("error")) return fail(origin, "google_cancelled");

  const cookieStore = await cookies();
  const raw = cookieStore.get(GOOGLE_OAUTH_COOKIE)?.value
  let saved: { state?: string; nonce?: string; verifier?: string; next?: string } = {};
  try {
    saved = raw ? JSON.parse(raw) : {};
  } catch {
    saved = {};
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !saved.state || !saved.nonce || !saved.verifier || state !== saved.state) {
    return fail(origin, "google_state");
  }

  let profile;
  try {
    profile = await exchangeCodeForProfile({
      code,
      verifier: saved.verifier,
      nonce: saved.nonce,
      redirectUri: getRedirectUri(request),
      clientId: config.clientId,
      clientSecret: config.clientSecret,
    });
  } catch (error) {
    console.error("[google] sign-in failed", error);
    return fail(origin, "google_failed");
  }

  try {

    await connectDB();

    let user =
      (await User.findOne({ googleId: profile.sub })) ??
      (await User.findOne({ email: profile.email }));

    if (!user) {
      user = await User.create({
        name: profile.name,
        email: profile.email,
        googleId: profile.sub,
        roles: ["customer"],
        status: "active",
      });
    } else if (!user.googleId) {
      user.googleId = profile.sub;
    }

    if (user.status === "suspended") {
      return fail(origin, "account_disabled");
    }

    user.lastLoginAt = new Date();
    await user.save();

    const roles = Array.isArray(user.roles)
      ? user.roles.map((role: unknown) => String(role))
      : ["customer"];

    const token = await signAuthToken({
      sub: String(user._id),
      roles,
    });

    const response = NextResponse.redirect(new URL(safeNextPath(saved.next), origin));
    setSessionCookie(response, token);
    clearGoogleCookie(response);
    return response;
  } catch (error) {
    console.error("[google] account lookup failed", error);
    return fail(origin, "server_error");
  }
}
