// server/http/parse.ts
import "server-only";
import * as z from "zod";
import { HttpError } from "./errors";

export function parse<S extends z.ZodType>(
  schema: S,
  raw: unknown,
): z.output<S> {
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  const { fieldErrors, formErrors } = z.flattenError(result.error);
  const first =
    Object.values(fieldErrors).flat()[0] ?? formErrors[0] ?? "ข้อมูลไม่ถูกต้อง";
  throw new HttpError(
    400,
    String(first),
    fieldErrors as Record<string, string[]>,
  );
}

export async function parseBody<S extends z.ZodType>(req: Request, schema: S) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new HttpError(400, "รูปแบบข้อมูลไม่ถูกต้อง");
  }
  return parse(schema, raw);
}
