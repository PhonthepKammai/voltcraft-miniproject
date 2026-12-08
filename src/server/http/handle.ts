// server/http/handle.ts
import "server-only";
import { NextResponse } from "next/server";
import { HttpError } from "./errors";

export function handle<C = unknown>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      return await fn(req, ctx);
    } catch (e) {
      if (e instanceof HttpError) {
        return NextResponse.json({ message: e.message, fields: e.fields }, { status: e.status });
      }
      console.error(e); // error ที่ไม่คาดคิด: log จริง แล้วตอบทั่วไป
      return NextResponse.json({ message: "ระบบขัดข้อง กรุณาลองใหม่อีกครั้ง" }, { status: 500 });
    }
  };
}