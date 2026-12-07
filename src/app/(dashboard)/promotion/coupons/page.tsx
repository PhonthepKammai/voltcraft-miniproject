import type { Metadata } from "next";
import { CouponManagementPage } from "@/features/coupon/components/CouponManagementPage";

export const metadata: Metadata = { title: "จัดการคูปอง" };

export default function CouponsPage() {
  // TODO: ตรวจสิทธิ์ admin ฝั่ง server (หรือใน layout/middleware) แล้วส่ง id ของ session มา
  //       เพื่อกันแอดมินระงับ/ลบบัญชีตัวเอง:  <UsersManager currentUserId={session.user.id} />
  return <CouponManagementPage />;
}