import type { Metadata } from "next";
import { HeroBannerAdminPage } from "@/features/banner/components/HeroBannerAdminPage";

export const metadata: Metadata = { title: "Banner" };

export default function HeroBannerPage() {
  // TODO: ตรวจสิทธิ์ admin ฝั่ง server (หรือใน layout/middleware) แล้วส่ง id ของ session มา
  //       เพื่อกันแอดมินระงับ/ลบบัญชีตัวเอง:  <UsersManager currentUserId={session.user.id} />
  return <HeroBannerAdminPage />;
}