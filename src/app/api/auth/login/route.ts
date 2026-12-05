import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations/auth.schema";
import { signAuthToken, AUTH_COOKIE_NAME } from "@/lib/auth"; // ปรับตามไฟล์จัดการ JWT ของคุณ
import { AuthServiceError, LoginUser } from "@/server/services/auth.service";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "รูปแบบข้อมูลไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "ข้อมูลเข้าสู่ระบบไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const user = await LoginUser(parsed.data);
    const token = await signAuthToken({ sub: user.id, roles: user.roles });

    const response = NextResponse.json({ user }, { status: 200 });
    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 วัน
    });

    return response;
  } catch (error: unknown) {
    if (error instanceof AuthServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }

    console.error("POST /api/auth/login error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}