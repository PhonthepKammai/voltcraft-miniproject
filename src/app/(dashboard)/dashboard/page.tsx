import type { Metadata } from "next";
import { DashboardOverviewPage } from "@/features/dashboard/components/DashboardOverviewPage";

export const metadata: Metadata = { title: "แดชบอร์ด" };

export default function DashboardPage() {
  // TODO: ตรวจสิทธิ์ admin ฝั่ง server (หรือใน layout/middleware) แล้วส่ง id ของ session มา
  //       เพื่อกันแอดมินระงับ/ลบบัญชีตัวเอง:  <UsersManager currentUserId={session.user.id} />
  return <DashboardOverviewPage />;
}