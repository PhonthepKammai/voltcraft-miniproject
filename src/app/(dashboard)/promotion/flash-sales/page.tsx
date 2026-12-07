import type { Metadata } from "next";
import { FlashSaleManagementPage } from "@/features/flash-sale/components/FlashSaleManagementPage";


export const metadata: Metadata = { title: "จัดการส่วนลด" };

export default function FlashSalesPage() {
  // TODO: ตรวจสิทธิ์ admin ฝั่ง server (หรือใน layout/middleware) แล้วส่ง id ของ session มา
  //       เพื่อกันแอดมินระงับ/ลบบัญชีตัวเอง:  <UsersManager currentUserId={session.user.id} />
  return <FlashSaleManagementPage />;
}