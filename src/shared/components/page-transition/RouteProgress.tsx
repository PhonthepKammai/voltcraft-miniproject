"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

type State = "idle" | "loading" | "done";

export function RouteProgress() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);
  const pathnameRef = useRef(pathname);
  const loading = useRef(false);
  const safetyT = useRef<number | undefined>(undefined);
  const resetT = useRef<number | undefined>(undefined);

  const setState = useCallback((s: State) => {
    barRef.current?.setAttribute("data-state", s);
  }, []);

  const finish = useCallback(() => {
    if (!loading.current) return;
    loading.current = false;
    window.clearTimeout(safetyT.current);
    setState("done");
    resetT.current = window.setTimeout(() => setState("idle"), 650);
  }, [setState]);

  const start = useCallback(() => {
    window.clearTimeout(resetT.current);
    window.clearTimeout(safetyT.current);
    loading.current = true;
    setState("idle");
    void barRef.current?.offsetWidth; // บังคับ reflow ให้ transition เริ่มจาก 0 ใหม่
    setState("loading");
    // กันค้าง เช่น redirect กลับมา path เดิม
    safetyT.current = window.setTimeout(finish, 10_000);
  }, [setState, finish]);

  // หน้าใหม่ commit แล้ว → จบ
  useEffect(() => {
    pathnameRef.current = pathname;
    finish();
  }, [pathname, finish]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;

      const url = new URL(a.href, location.href);
      // ข้ามลิงก์นอกเว็บ, #hash, และ path เดิม (pathname ไม่เปลี่ยนจะไม่มีวันจบ)
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      start();
    };

    // ปุ่ม Back/Forward ของ browser
    const onPopState = () => {
      if (location.pathname !== pathnameRef.current) start();
    };

    // เรียกเองตอนใช้ router.push(): window.dispatchEvent(new Event("route:start"))
    const onManual = () => start();

    // capture เพื่อทำงานก่อน handler ของ next/link (ที่จะ preventDefault)
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    window.addEventListener("route:start", onManual);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("route:start", onManual);
      window.clearTimeout(safetyT.current);
      window.clearTimeout(resetT.current);
    };
  }, [start]);

  return (
    <div
      ref={barRef}
      aria-hidden
      data-route-progress
      data-state="idle"
      className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-[3px] bg-linear-to-r from-brand-400 via-brand-600 to-brand-500 shadow-[0_0_10px_var(--color-brand-500)]"
    />
  );
}