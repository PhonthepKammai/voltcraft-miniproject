"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/shared/components/sidebar/DashboardShell";
import { useCurrentUser, useLogout } from "@/features/auth";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isLoading: isSessionLoading } = useCurrentUser();
  const { logout } = useLogout({
    redirectTo: "/login",
  });

  useEffect(() => {
    if (!isSessionLoading && !user) {
      router.replace("/login");
    }
  }, [isSessionLoading, user, router]);

  if (isSessionLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        กำลังตรวจสอบสิทธิ์...
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const role =
    user.roles.find((r) => r === "admin" || r === "sales" || r === "warehouse") ??
    "admin";

  return (
    <DashboardShell
      role={role}
      user={{ name: user.name, image: user.avatar }}
      onLogout={() => void logout()}
    >
      {children}
    </DashboardShell>
  );
}