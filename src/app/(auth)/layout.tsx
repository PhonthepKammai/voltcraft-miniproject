import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/auth/session";
import { AuthShell } from "@/features/auth";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  // ถ้าล็อกอินอยู่แล้ว ไม่ต้องค้างหน้า login/register
  const user = await getSessionUser();
  if (user) {
    redirect("/");
  }

  return <AuthShell>{children}</AuthShell>;
}