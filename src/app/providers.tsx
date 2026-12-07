"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/shared/ui/ToastProvider";
import { ConfirmProvider } from "@/shared/ui/ConfirmProvider";
import { RouteProgress } from "@/shared/components/page-transition/RouteProgress";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <>
    <RouteProgress />
    <ToastProvider position="top-center">
      <ConfirmProvider>{children}</ConfirmProvider>
    </ToastProvider>
    </>
  );
}
