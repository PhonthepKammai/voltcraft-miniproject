import type { Metadata } from "next";
import { CategoryManagementPage } from "@/features/category/components/CategoryManagementPage";

export const metadata: Metadata = { title: "จัดการหมวดหมู่" };

export default function CategoriesPage() {
  // TODO: ตรวจสิทธิ์ admin ฝั่ง server (หรือใน layout/middleware) แล้วส่ง id ของ session มา
  //       เพื่อกันแอดมินระงับ/ลบบัญชีตัวเอง:  <UsersManager currentUserId={session.user.id} />
  return <CategoryManagementPage />;
}