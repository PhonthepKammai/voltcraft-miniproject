import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/server/auth/auth";

export async function POST() {
  const response = NextResponse.json({ message: "ออกจากระบบแล้ว" });
  clearSessionCookie(response);
  return response;
}
