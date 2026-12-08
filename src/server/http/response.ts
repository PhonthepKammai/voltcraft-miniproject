// server/http/response.ts
import { NextResponse } from "next/server";

export const ok = <T>(data: T) => NextResponse.json({ data });
export const created = <T>(data: T) => NextResponse.json({ data }, { status: 201 });