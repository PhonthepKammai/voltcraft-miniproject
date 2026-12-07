import type { Role, UserStatus } from "@/types/user";

export const ROLE_LABELS: Record<Role, string> = {
  customer: "ลูกค้า",
  admin: "ผู้ดูแลระบบ",
  driver: "คนขับ",
};

export const ROLE_HINTS: Record<Role, string> = {
  customer: "สั่งซื้อสินค้าและดูประวัติคำสั่งซื้อ",
  admin: "จัดการระบบและผู้ใช้ทั้งหมด",
  driver: "รับงานและอัปเดตสถานะการจัดส่ง",
};

export const STATUS_LABELS: Record<UserStatus, string> = {
  active: "ใช้งานอยู่",
  suspended: "ระงับ",
};

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
