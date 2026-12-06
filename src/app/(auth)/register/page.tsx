// src/app/(auth)/register/page.tsx
import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth";

export const metadata: Metadata = { title: "สมัครใหม่ | VoltCraft" };

export default function RegisterPage() {
  return <RegisterForm />;
}