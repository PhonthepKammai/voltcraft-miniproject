"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "../api/auth.api";

interface UseLogoutOptions {
  redirectTo?: string;
  onSuccess?: () => void;
}

export function useLogout(options?: UseLogoutOptions) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await authApi.logout();
    } catch (error) {
      console.error("[auth/logout] failed:", error);
    } finally {
      options?.onSuccess?.();
      router.replace(options?.redirectTo ?? "/");
      router.refresh();
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, options, router]);

  return { logout, isLoggingOut };
}