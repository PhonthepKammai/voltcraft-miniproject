// ตัดตัวที่อ่านสับสน (0/O, 1/l/I) ออก เพื่อให้แอดมินอ่านส่งต่อให้ผู้ใช้ได้ง่าย
const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export function generatePassword(length = 12) {
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (n) => CHARS[n % CHARS.length]).join("");
}
