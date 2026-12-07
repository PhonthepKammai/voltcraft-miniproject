import type { Metadata } from "next";
import { OrderManagementPage } from "@/features/order/components/OrderManagementPage";

export const metadata: Metadata = { title: "จัดการออเดอร์" };

export default function OrdersPage() {
  // TODO: ตรวจสิทธิ์ admin ฝั่ง server (หรือใน layout/middleware) แล้วส่ง id ของ session มา
  //       เพื่อกันแอดมินระงับ/ลบบัญชีตัวเอง:  <UsersManager currentUserId={session.user.id} />
  return <OrderManagementPage />;
}