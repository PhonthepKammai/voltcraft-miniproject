"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import {
  AUTH_ERROR_MESSAGES,
  getAuthModeFromUrl,
  getSafeNextPath,
  syncAuthModeInUrl,
} from "../constants";
import type { AuthView, Role, UserAccount } from "../types";

type AuthResponse = { user: UserAccount };

export function useAuth() {
  const toast = useToast();

  const [view, setView] = useState<AuthView>("login");
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [googleEnabled, setGoogleEnabled] = useState(true);
  const [prefilledEmail, setPrefilledEmail] = useState("");

  // 1. ตั้งค่า view เริ่มต้นตาม ?mode= และเช็ก ?error= + session ตอนโหลดหน้า
  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- อ่าน query string ครั้งเดียวหลัง hydrate
    setView(getAuthModeFromUrl());

    const params = new URLSearchParams(window.location.search);
    const errorCode = params.get("error");
    if (errorCode) {
      toast.error(AUTH_ERROR_MESSAGES[errorCode] ?? "เข้าสู่ระบบไม่สำเร็จ");
      params.delete("error");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}`
      );
    }

    fetch("/api/auth/providers", { cache: "no-store" })
      .then(async (res) => (res.ok ? ((await res.json()) as { google?: boolean }) : null))
      .then((providers) => {
        if (active && typeof providers?.google === "boolean") {
          setGoogleEnabled(providers.google);
        }
      })
      .catch(() => undefined);

    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (res) => (res.ok ? ((await res.json()) as AuthResponse) : null))
      .then((data) => {
        if (!active || !data?.user) return;
        const next = getSafeNextPath();
        if (next) {
          window.location.assign(next);
          return;
        }
        setCurrentUser(data.user);
        setView("gateway");
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [toast]);

  // 2. รองรับปุ่ม Back / Forward ของเบราว์เซอร์เมื่อ URL เปลี่ยน ?mode=
  useEffect(() => {
    const handlePopState = () => {
      if (currentUser) return;
      setView(getAuthModeFromUrl());
      toast.dismiss();
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [currentUser, toast]);

  // 3. สลับระหว่าง login <-> register พร้อมซิงก์ ?mode= และล้าง toast เก่า
  const switchView = useCallback(
    (nextView: Extract<AuthView, "login" | "register">) => {
      setView(nextView);
      syncAuthModeInUrl(nextView, "push");
      toast.dismiss();
    },
    [toast]
  );

  // 4. เมื่อสมัครสมาชิกสำเร็จ -> สลับไปหน้า login, เติมอีเมลให้อัตโนมัติ, อัปเดต URL และแจ้งเตือน
  const handleRegisterSuccess = useCallback(
    (registeredEmail?: string) => {
      if (registeredEmail) {
        setPrefilledEmail(registeredEmail.trim().toLowerCase());
      }
      setView("login");
      syncAuthModeInUrl("login", "replace");
      toast.dismiss();
      toast.success("สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ");
    },
    [toast]
  );

  // 5. เมื่อเข้าสู่ระบบสำเร็จ -> พาไป ?next= หรือเปิดหน้าเลือก role (gateway)
  const handleLoginSuccess = useCallback(
    (user: UserAccount) => {
      const next = getSafeNextPath();
      if (next) {
        toast.success("เข้าสู่ระบบสำเร็จ กำลังพาไปหน้าถัดไป...");
        window.location.assign(next);
        return;
      }
      setCurrentUser(user);
      setSelectedRole(null);
      setView("gateway");
      syncAuthModeInUrl("login", "replace");
      toast.success("เข้าสู่ระบบสำเร็จ กรุณาเลือกส่วนที่ต้องการใช้งาน");
    },
    [toast]
  );

  const enterRole = useCallback(
    (role: Role, user: UserAccount) => {
      if (!user.roles.includes(role)) {
        toast.error("บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานส่วนนี้");
        return;
      }
      setSelectedRole(role);
      window.location.assign(role);
    },
    [toast]
  );

  const handleSwitchRole = useCallback(() => {
    if (!currentUser) return;
    setSelectedRole(null);
    setView("gateway");
  }, [currentUser]);

  const handleSignOut = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // เคลียร์สถานะหน้าเว็บเสมอ
    } finally {
      setCurrentUser(null);
      setSelectedRole(null);
      setView("login");
      syncAuthModeInUrl("login", "replace");
      toast.success("ออกจากระบบเรียบร้อยแล้ว");
    }
  }, [toast]);

  return {
    view,
    currentUser,
    selectedRole,
    googleEnabled,
    prefilledEmail,
    switchView,
    handleRegisterSuccess,
    handleLoginSuccess,
    enterRole,
    handleSwitchRole,
    handleSignOut,
  };
}
