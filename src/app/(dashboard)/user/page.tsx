import type { Metadata } from "next";
import { UsersManager } from "@/components/users/UsersManager";

export const metadata: Metadata = { title: "จัดการผู้ใช้" };

export default function UsersPage() {
  // TODO: ตรวจสิทธิ์ admin ฝั่ง server (หรือใน layout/middleware) แล้วส่ง id ของ session มา
  //       เพื่อกันแอดมินระงับ/ลบบัญชีตัวเอง:  <UsersManager currentUserId={session.user.id} />
  return <UsersManager />;
}