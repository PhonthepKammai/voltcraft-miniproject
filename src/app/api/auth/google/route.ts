import { NextResponse } from "next/server";
import {
  buildGoogleAuthUrl,
  createOAuthState,
  getGoogleConfig,
  getRedirectUri,
  GOOGLE_OAUTH_COOKIE,
  safeNextPath,
} from "@/server/auth/google";

export const dynamic = "force-dynamic";

/** GET /api/auth/google?next=/path — starts "Sign in with Google". */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const config = getGoogleConfig();
  if (!config) {
    return NextResponse.redirect(
      new URL("/portal/auth?error=google_not_configured", url.origin)
    );
  }

  try {
    const { state, nonce, verifier, challenge } = createOAuthState();
    const next = safeNextPath(url.searchParams.get("next"));
    const authUrl = buildGoogleAuthUrl({
      clientId: config.clientId,
      redirectUri: getRedirectUri(request),
      state,
      nonce,
      challenge,
    });

    const response = NextResponse.redirect(authUrl);
    // Short-lived, HttpOnly: binds the callback to this browser (CSRF) and keeps the PKCE verifier secret.
    response.cookies.set(
      GOOGLE_OAUTH_COOKIE,
      JSON.stringify({ state, nonce, verifier, next }),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/auth/google",
        maxAge: 10 * 60,
      }
    );
    return response;
  } catch (error) {
    console.error("[google] failed to start oauth flow", error);
    return NextResponse.redirect(
      new URL("/portal/auth?error=google_failed", url.origin)
    );
  }
}