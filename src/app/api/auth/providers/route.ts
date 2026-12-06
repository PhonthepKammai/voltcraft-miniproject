import { NextResponse } from "next/server";
import { getGoogleConfig } from "@/server/auth/google";

export const dynamic = "force-dynamic";

/** Which sign-in methods are configured (the page hides the Google button when it isn't). */
export async function GET() {
  return NextResponse.json({ google: Boolean(getGoogleConfig()) });
}
