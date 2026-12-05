"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/shared/ui/ToastProvider";
import { ConfirmProvider } from "@/shared/ui/ConfirmProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <ConfirmProvider>{children}</ConfirmProvider>
    </ToastProvider>
  );
}
