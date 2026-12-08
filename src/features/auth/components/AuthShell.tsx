"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft, BadgeCheck, HelpCircle, Truck, Wrench } from "lucide-react";
import VoltCraftLogo from "@/shared/ui/VoltCraftLogo";

interface AuthShellProps {
  title?: string;
  children: ReactNode;
}

const ROUTE_TITLES: Record<string, string> = {
  "/login": "เข้าสู่ระบบ",
  "/register": "สมัครสมาชิกใหม่",
};

export function AuthShell({ title, children }: AuthShellProps) {
  const pathname = usePathname();
  const resolvedTitle = title ?? ROUTE_TITLES[pathname] ?? "บัญชีของฉัน";
  const currentYear = new Date().getFullYear();

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Top Header ธีมเดียวกับหน้าร้าน */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-20">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/"
              aria-label="กลับไปหน้าร้าน VoltCraft"
              className="transition-opacity hover:opacity-90"
            >
              <span className="hidden sm:inline">
                <VoltCraftLogo tone="light" />
              </span>
              <span className="sm:hidden">
                <VoltCraftLogo tone="light" compact />
              </span>
            </Link>
            <span className="h-5 w-px bg-white/15" aria-hidden="true" />
            <h1 className="text-base font-bold text-white sm:text-xl">
              {resolvedTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/10"
            >
              <ArrowLeft className="size-3.5" />
              <span className="hidden sm:inline">กลับหน้าร้าน</span>
            </Link>

            <a
              href="mailto:support@voltcraft.co.th"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-300 transition-colors hover:text-white sm:text-sm"
            >
              <HelpCircle className="size-4" />
              <span className="hidden sm:inline">ต้องการความช่วยเหลือ?</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Background + Auth Card */}
      <main className="relative flex flex-1 items-center overflow-hidden bg-linear-to-br from-ink via-[#1d0709] to-brand-dark">
        {/* แสงตกแต่งพื้นหลัง */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-brand/20 blur-3xl animate-float-soft"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 size-96 rounded-full bg-brand-400/10 blur-3xl"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-center gap-10 px-4 py-8 sm:py-12 md:flex-row md:justify-between">
          {/* ฝั่งซ้าย: จุดเด่นบริการเครื่องใช้ไฟฟ้า VoltCraft (Desktop) */}
          <div className="hidden max-w-md text-white md:block animate-page-in">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-brand-200 backdrop-blur-xs">
              ศูนย์รวมเครื่องใช้ไฟฟ้าครบวงจร
            </span>

            <p className="mt-5 text-3xl font-extrabold leading-snug tracking-tight lg:text-4xl">
              ช้อปเครื่องใช้ไฟฟ้าออนไลน์
              <br />
              <span className="text-brand-300">ส่งถึงบ้าน พร้อมช่างติดตั้ง</span>
            </p>

            <p className="mt-3 text-sm leading-relaxed text-white/75">
              เข้าสู่ระบบเพื่อติดตามสถานะการจัดส่ง เก็บคูปองส่วนลดประจำเดือน
              และจัดการใบรับประกันสินค้าได้ในที่เดียว
            </p>

            <ul className="mt-7 space-y-3 text-sm text-white/90">
              <li className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-brand-300">
                  <Truck className="size-4.5" />
                </span>
                <span>ส่งฟรีทั่วประเทศ เมื่อช้อปครบ 1,500.-</span>
              </li>
              <li className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-brand-300">
                  <Wrench className="size-4.5" />
                </span>
                <span>บริการติดตั้งมาตรฐานโดยช่างผู้เชี่ยวชาญ</span>
              </li>
              <li className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-brand-300">
                  <BadgeCheck className="size-4.5" />
                </span>
                <span>รับประกันศูนย์แท้ 100% สูงสุด 5 ปี</span>
              </li>
            </ul>
          </div>

          {/* ฝั่งขวา: การ์ดฟอร์ม */}
          <div className="w-full max-w-md animate-card-in">{children}</div>
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="border-t border-white/10 bg-ink py-5 text-center text-xs text-white/60">
        © {currentYear} VoltCraft Thailand. สงวนลิขสิทธิ์ทั้งหมด
      </footer>
    </div>
  );
}

export default AuthShell;