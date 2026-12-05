import { NextResponse } from "next/server";

export async function GET() {
  const user = null
  if (!user) return NextResponse.json({ message: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  return NextResponse.json({ user });
}
