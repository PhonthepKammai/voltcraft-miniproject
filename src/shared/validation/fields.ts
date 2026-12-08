// shared/validation/fields.ts   (ไม่ import อะไรของ server ใช้ได้ทั้งสองฝั่ง)
import * as z from "zod";

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, { error: "รหัสไม่ถูกต้อง" });

export const text = (label: string, o: { min?: number; max?: number } = {}) => {
  const { min = 1, max = 200 } = o;
  return z
    .string({ error: `${label}: กรุณากรอกข้อมูล` })
    .trim()
    .min(min, { error: `${label}: กรุณากรอกข้อมูล` })
    .max(max, { error: `${label}: ยาวเกิน ${max} ตัวอักษร` });
};

export const slugField = z.string().trim().toLowerCase().max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: "slug ใช้ได้เฉพาะ a-z, 0-9 และ -" });

// รูป: ว่างได้, ลิงก์ในเว็บ หรือ https เท่านั้น (กัน javascript: และ //host)
export const imageRef = z.string().trim().max(500).refine(
  (v) => v === "" || (v.startsWith("/") && !v.startsWith("//")) || v.startsWith("https://"),
  { error: "ลิงก์รูปต้องขึ้นต้นด้วย https:// หรือ /" }
);