import { NextResponse, type NextRequest } from "next/server";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function toErrorResponse(e: unknown) {
  if (e instanceof HttpError) {
    return NextResponse.json({ message: e.message }, { status: e.status });
  }
  // Mongo duplicate key — ใน schema มีแค่ email ที่ unique
  if (typeof e === "object" && e !== null && (e as { code?: unknown }).code === 11000) {
    return NextResponse.json({ message: "อีเมลนี้ถูกใช้งานแล้ว" }, { status: 409 });
  }
  console.error("[api]", e);
  return NextResponse.json({ message: "เกิดข้อผิดพลาดที่เซิร์ฟเวอร์" }, { status: 500 });
}

/** ครอบ route handler: throw HttpError ได้ทุกที่ แล้วแปลงเป็น { message } + status ให้อัตโนมัติ */
export function route<C = unknown>(handler: (req: NextRequest, ctx: C) => Promise<Response>) {
  return async (req: NextRequest, ctx: C) => {
    try {
      return await handler(req, ctx);
    } catch (e) {
      return toErrorResponse(e);
    }
  };
}

export async function readBody(req: NextRequest): Promise<Record<string, unknown>> {
  const body: unknown = await req.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new HttpError(400, "รูปแบบข้อมูลไม่ถูกต้อง");
  }
  return body as Record<string, unknown>;
}

export const noContent = () => new NextResponse(null, { status: 204 });
