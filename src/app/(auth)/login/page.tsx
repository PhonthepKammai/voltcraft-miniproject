// src/app/(auth)/login/page.tsx
import type { Metadata } from "next";
import { LoginForm } from "@/features/auth";

export const metadata: Metadata = { title: "เข้าสู่ระบบ | VoltCraft" };

export default function LoginPage() {
  return <LoginForm />;
}