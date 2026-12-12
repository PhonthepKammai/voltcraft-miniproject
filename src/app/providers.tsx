"use client";

import { useState, type ReactNode } from "react";
import { ToastProvider } from "@/shared/ui/ToastProvider";
import { ConfirmProvider } from "@/shared/ui/ConfirmProvider";
import { RouteProgress } from "@/shared/components/page-transition/RouteProgress";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export function Providers({ children }: { children: ReactNode }) {

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <>
      <RouteProgress />
      <QueryClientProvider client={queryClient}>
        <ToastProvider position="top-center">
          <ConfirmProvider>{children}</ConfirmProvider>
        </ToastProvider>
      </QueryClientProvider>
    </>
  );
}
