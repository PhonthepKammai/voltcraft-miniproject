import { NextResponse } from "next/server";
import { registerApiSchema } from "@/lib/validations/auth.schema";
import { AuthServiceError, registerUser } from "@/server/services/auth.service";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "รูปแบบข้อมูลไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const parsed = registerApiSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "ข้อมูลสมัครสมาชิกไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const user = await registerUser(parsed.data);

    return NextResponse.json(
      {
        message: "สมัครสมาชิกสำเร็จ",
        user,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof AuthServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }

    console.error("POST /api/auth/register error:", error);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}