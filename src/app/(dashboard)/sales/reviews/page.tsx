import type { Metadata } from "next";
import { ReviewManagementPage } from "@/features/review/components/ReviewManagementPage";

export const metadata: Metadata = { title: "รีวิว" };

export default function ReviewsPage() {
  // TODO: ตรวจสิทธิ์ admin ฝั่ง server (หรือใน layout/middleware) แล้วส่ง id ของ session มา
  //       เพื่อกันแอดมินระงับ/ลบบัญชีตัวเอง:  <UsersManager currentUserId={session.user.id} />
  return <ReviewManagementPage />;
}