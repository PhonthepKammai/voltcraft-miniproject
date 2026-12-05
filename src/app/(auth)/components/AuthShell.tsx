import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeCheck, Truck, Wrench } from "lucide-react";
import VoltCraftLogo from "@/components/VoltCraftLogo";

interface AuthShellProps {
  title: string;
  children: ReactNode;
}

/** Marketplace-style auth layout: white top bar, orange hero with the form card, simple footer. */
export default function AuthShell({ title, children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <header className="shadow-sm">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="กลับไปหน้าร้าน">
              <VoltCraftLogo />
            </Link>
            <h1 className="text-xl text-slate-900 sm:text-2xl">{title}</h1>
          </div>
          <a href="mailto:support@voltcraft.example" className="text-sm text-brand hover:underline">
            ต้องการความช่วยเหลือ?
          </a>
        </div>
      </header>

      <main className="flex-1 bg-gradient-to-br from-ink via-[#1a0507] to-brand-dark">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-10 px-4 py-10 md:min-h-[600px] md:flex-row md:justify-between">
          <div className="hidden max-w-md text-white md:block">
            <VoltCraftLogo tone="light" size="lg" />
            <p className="mt-6 text-3xl font-bold leading-snug">
              ช้อปเครื่องใช้ไฟฟ้าออนไลน์
              <br />
              ส่งถึงบ้าน พร้อมช่างติดตั้ง
            </p>
            <ul className="mt-8 space-y-3 text-base text-white/90">
              <li className="flex items-center gap-3"><Truck className="h-5 w-5" /> ส่งฟรีเมื่อซื้อครบตามเงื่อนไข</li>
              <li className="flex items-center gap-3"><Wrench className="h-5 w-5" /> บริการติดตั้งโดยช่างมืออาชีพ</li>
              <li className="flex items-center gap-3"><BadgeCheck className="h-5 w-5" /> สินค้าแท้ รับประกันสูงสุด 5 ปี</li>
            </ul>
          </div>

          <div className="w-full max-w-[420px]">{children}</div>
        </div>
      </main>

      <footer className="bg-slate-100 py-6 text-center text-xs text-slate-500">
        © 2026 VoltCraft สงวนลิขสิทธิ์ • ร้านค้าตัวอย่างสำหรับงานเรียน
      </footer>
    </div>
  );
}
