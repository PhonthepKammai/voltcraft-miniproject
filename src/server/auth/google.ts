import "server-only";
import { createHash, randomBytes } from "crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";

export const GOOGLE_OAUTH_COOKIE = "voltcraft_google_oauth";
const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export function getGoogleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

/** The callback URL registered in Google Cloud. APP_URL / NEXT_PUBLIC_APP_URL wins behind a proxy. */
export function getRedirectUri(request: Request) {
  const base =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    new URL(request.url).origin;
  return `${base.replace(/\/+$/, "")}/api/auth/google/callback`;
}

/** Only same-site paths; never external URLs, API routes, or auth pages. */
export function safeNextPath(next: string | null | undefined) {
  const trimmed = next?.trim();
  if (!trimmed || !trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return "/";
  }
  if (trimmed.startsWith("/api/") || trimmed.startsWith("/portal/auth")) {
    return "/";
  }
  return trimmed;
}

const base64url = (buf: Buffer) => buf.toString("base64url");

export function createOAuthState() {
  const verifier = base64url(randomBytes(32));
  return {
    state: base64url(randomBytes(16)),
    nonce: base64url(randomBytes(16)),
    verifier,
    challenge: base64url(createHash("sha256").update(verifier).digest()),
  };
}

export function buildGoogleAuthUrl(opts: {
  clientId: string;
  redirectUri: string;
  state: string;
  nonce: string;
  challenge: string;
}) {
  const url = new URL(GOOGLE_AUTH_URL);
  url.search = new URLSearchParams({
    client_id: opts.clientId,
    redirect_uri: opts.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state: opts.state,
    nonce: opts.nonce,
    code_challenge: opts.challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return url.toString();
}

export interface GoogleProfile {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

function sanitizeGooglePicture(picture: unknown): string | undefined {
  if (typeof picture !== "string" || !picture.trim()) return undefined;
  try {
    const parsed = new URL(picture.trim());
    return parsed.protocol === "https:" ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

/** Exchanges the authorization code and verifies the ID token (signature, issuer, audience, nonce). */
export async function exchangeCodeForProfile(opts: {
  code: string;
  verifier: string;
  nonce: string;
  redirectUri: string;
  clientId: string;
  clientSecret: string;
}): Promise<GoogleProfile> {
  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: opts.code,
      client_id: opts.clientId,
      client_secret: opts.clientSecret,
      redirect_uri: opts.redirectUri,
      grant_type: "authorization_code",
      code_verifier: opts.verifier,
    }),
    signal: AbortSignal.timeout(8000),
  });
  
  if (!response.ok) throw new Error(`token exchange failed (${response.status})`);
  const tokens = (await response.json()) as { id_token?: string };
  if (!tokens.id_token) throw new Error("no id_token");

  const { payload } = await jwtVerify(tokens.id_token, GOOGLE_JWKS, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: opts.clientId,
  });
  if (payload.nonce !== opts.nonce) throw new Error("nonce mismatch");
  if (payload.email_verified !== true || typeof payload.email !== "string" || typeof payload.sub !== "string") {
    throw new Error("email not verified");
  }

  const normalizedEmail = payload.email.trim().toLowerCase();
  const rawName =
    typeof payload.name === "string" && payload.name.trim()
      ? payload.name.trim()
      : normalizedEmail.split("@")[0];

  return {
    sub: payload.sub,
    email: normalizedEmail,
    name: rawName.slice(0, 100),
    picture: sanitizeGooglePicture(payload.picture),
  };
}