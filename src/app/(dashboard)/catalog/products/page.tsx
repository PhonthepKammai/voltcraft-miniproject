import { ProductManagementPage } from "@/features/product/components/ProductManagementPage";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "จัดการสินค้า" };

export default function ProductsPage() {
  // TODO: ตรวจสิทธิ์ admin ฝั่ง server (หรือใน layout/middleware) แล้วส่ง id ของ session มา
  //       เพื่อกันแอดมินระงับ/ลบบัญชีตัวเอง:  <UsersManager currentUserId={session.user.id} />
  return <ProductManagementPage />;
}