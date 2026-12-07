import type { Metadata } from "next";
import { BrandManagementPage } from "@/features/brands/components/BrandManagementPage";

export const metadata: Metadata = { title: "จัดการแบรนด์" };

export default function BrandsPage() {
  // TODO: ตรวจสิทธิ์ admin ฝั่ง server (หรือใน layout/middleware) แล้วส่ง id ของ session มา
  //       เพื่อกันแอดมินระงับ/ลบบัญชีตัวเอง:  <UsersManager currentUserId={session.user.id} />
  return <BrandManagementPage />;
}