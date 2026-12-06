"use client";

import { useEffect, useState } from "react";
import type { SessionUser } from "@/server/auth/session";

export function useCurrentUser() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function fetchMe() {
      try {
        const res = await fetch("/api/auth/me", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) {
          if (active) setUser(null);
          return;
        }
        const data: { user: SessionUser | null } = await res.json();
        if (active) setUser(data.user ?? null);
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        console.error("[auth/me] failed:", err);
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void fetchMe();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return { user, setUser, isLoading };
}

