export const TOAST_DURATION_MS = 3500;
export const FAKE_NETWORK_DELAY_MS = 700;

export const INPUT_CLASS =
  "h-11 w-full rounded-sm border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-slate-500 focus:shadow-[0_0_0_1px_rgba(0,0,0,0.05)]";

export const LABEL_CLASS = "mb-1.5 block text-sm text-slate-600";

import type { AuthView } from "../../app/(auth)/types";

export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured: "ยังไม่ได้ตั้งค่าการเข้าสู่ระบบด้วย Google",
  google_cancelled: "ยกเลิกการเข้าสู่ระบบด้วย Google แล้ว",
  google_state: "การเข้าสู่ระบบด้วย Google หมดเวลาหรือไม่ถูกต้อง กรุณาลองใหม่",
  google_failed: "เข้าสู่ระบบด้วย Google ไม่สำเร็จ กรุณาลองใหม่",
  account_disabled: "บัญชีนี้ถูกระงับชั่วคราว กรุณาติดต่อผู้ดูแลระบบ",
  server_error: "ระบบขัดข้อง กรุณาตรวจการเชื่อมต่อฐานข้อมูลแล้วลองใหม่",
};

/** อ่าน ?mode= จาก URL ปัจจุบัน */
export function getAuthModeFromUrl(): Extract<AuthView, "login" | "register"> {
  if (typeof window === "undefined") return "login";
  const mode = new URLSearchParams(window.location.search).get("mode");
  return mode === "register" ? "register" : "login";
}

/** ซิงก์ ?mode= บน URL โดยยังคง query ตัวอื่นไว้ (เช่น ?next=...) */
export function syncAuthModeInUrl(
  nextView: Extract<AuthView, "login" | "register">,
  method: "push" | "replace" = "replace"
) {
  if (typeof window === "undefined") return;

  const url = new URL(window.location.href);
  if (nextView === "register") {
    url.searchParams.set("mode", "register");
  } else {
    // ค่าเริ่มต้นคือ login จึงลบ ?mode ออกให้ URL สะอาด (หรือจะ .set("mode", "login") ก็ได้)
    url.searchParams.delete("mode");
  }

  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  if (method === "push") {
    window.history.pushState(null, "", nextUrl);
  } else {
    window.history.replaceState(null, "", nextUrl);
  }
}

/** อนุญาตเฉพาะ path ภายในเว็บไซต์ ป้องกัน Open Redirect */
export function getSafeNextPath(): string | null {
  if (typeof window === "undefined") return null;
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return null;
  }
  if (next.startsWith("/api/") || next.startsWith("/portal/auth")) {
    return null;
  }
  return next;
}
