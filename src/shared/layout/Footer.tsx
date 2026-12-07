"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import VoltCraftLogo from "@/shared/ui/VoltCraftLogo";

interface FooterLinkGroup {
  id: string;
  title: string;
  links: { label: string; href: string }[];
}

const FOOTER_GROUPS: FooterLinkGroup[] = [
  {
    id: "categories",
    title: "หมวดหมู่เครื่องใช้ไฟฟ้า",
    links: [
      { label: "เครื่องปรับอากาศ", href: "/category/air-conditioner" },
      { label: "ตู้เย็น", href: "/category/refrigerator" },
      { label: "เครื่องซักผ้า", href: "/category/washing-machine" },
      { label: "เครื่องฟอกอากาศ", href: "/category/air-purifier" },
      { label: "เครื่องใช้ในครัว", href: "/category/kitchen" },
      { label: "ดูหมวดหมู่ทั้งหมด", href: "/categories" },
    ],
  },
  {
    id: "deals",
    title: "โปรโมชันและแบรนด์",
    links: [
      { label: "Flash Sale ดีลลดแรง", href: "/#flash-sales" },
      { label: "คูปองส่วนลดประจำเดือน", href: "/#coupons" },
      { label: "แบรนด์ชั้นนำทั้งหมด", href: "/brands" },
      { label: "สินค้าทั้งหมด", href: "/products" },
    ],
  },
  {
    id: "support",
    title: "บริการลูกค้าและการรับประกัน",
    links: [
      { label: "ติดตามสถานะคำสั่งซื้อ", href: "/account/orders" },
      { label: "เงื่อนไขการจัดส่งและติดตั้ง", href: "/#service-guarantee" },
      { label: "การรับประกันศูนย์และการเคลม", href: "/#service-guarantee" },
      { label: "รายการโปรดของฉัน", href: "/wishlist" },
      { label: "ตะกร้าสินค้า", href: "/cart" },
    ],
  },
];

const SERVICE_GUARANTEES = [
  {
    icon: ShieldCheck,
    title: "รับประกันศูนย์แท้ 100%",
    desc: "สินค้าใหม่แกะกล่อง พร้อมใบรับประกันจากผู้ผลิต",
  },
  {
    icon: Wrench,
    title: "บริการติดตั้งมาตรฐาน",
    desc: "ติดตั้งโดยทีมช่างผู้เชี่ยวชาญ ตรวจเช็กก่อนส่งมอบ",
  },
  {
    icon: Truck,
    title: "ส่งฟรีเมื่อครบ 1,500.-",
    desc: "จัดส่งรวดเร็วปลอดภัย ครอบคลุมทั่วประเทศ",
  },
  {
    icon: CreditCard,
    title: "ผ่อนชำระ 0% สูงสุด 10 เดือน",
    desc: "รองรับบัตรเครดิตชั้นนำ โอนผ่านพร้อมเพย์ และเก็บเงินปลายทาง",
  },
];

const PAYMENT_METHODS = ["PromptPay", "VISA", "Mastercard", "JCB", "ผ่อน 0%"];

export default function Footer() {
  const [openGroupId, setOpenGroupId] = useState<string | null>("categories");
  const currentYear = new Date().getFullYear();

  const toggleGroup = (id: string) => {
    setOpenGroupId((prev) => (prev === id ? null : id));
  };

  return (
    <footer className="border-t border-white/10 bg-ink text-white">
      {/* แถบจุดเด่นบริการเครื่องใช้ไฟฟ้า (Service Guarantee Strip) */}
      <div
        id="service-guarantee"
        className="border-b border-white/10 bg-black/20"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_GUARANTEES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand-400">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-white sm:text-sm">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-white/65">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* เนื้อหาหลักของ Footer */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* คอลัมน์แบรนด์ & ข้อมูลติดต่อร้าน */}
          <div className="space-y-4 lg:col-span-4">
            <Link
              href="/"
              aria-label="หน้าแรก VoltCraft"
              className="inline-block transition-opacity hover:opacity-90"
            >
              <VoltCraftLogo tone="light" />
            </Link>

            <p className="text-xs leading-relaxed text-white/70 sm:text-sm">
              ศูนย์รวมเครื่องใช้ไฟฟ้าภายในบ้านและสำนักงาน คัดสรรแบรนด์ชั้นนำ
              พร้อมบริการจัดส่งและติดตั้งครบวงจรในที่เดียว
            </p>

            <ul className="space-y-2 pt-1 text-xs text-white/80">
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-brand-400" />
                <span>ศูนย์บริการลูกค้า: 02-000-8899</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-brand-400" />
                <span>support@voltcraft.co.th</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-brand-400" />
                <span>เปิดทำการทุกวัน 09:00 – 21:00 น.</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <span>กรุงเทพมหานครและปริมณฑล (จัดส่งทั่วประเทศ)</span>
              </li>
            </ul>
          </div>

          {/* เมนูลิงก์: Mobile เป็น Accordion, Desktop แสดง 3 คอลัมน์เต็ม */}
          <div className="divide-y divide-white/10 border-y border-white/10 lg:col-span-8 lg:grid lg:grid-cols-3 lg:gap-6 lg:divide-y-0 lg:border-y-0">
            {FOOTER_GROUPS.map((group) => {
              const isOpen = openGroupId === group.id;
              return (
                <div key={group.id} className="py-3 lg:py-0">
                  {/* ปุ่มหัวข้อสำหรับมือถือ */}
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between text-left text-sm font-bold text-white lg:hidden"
                  >
                    <span>{group.title}</span>
                    <ChevronDown
                      className={`size-4 text-white/60 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* หัวข้อสำหรับ Desktop */}
                  <h3 className="hidden text-sm font-bold text-white lg:block">
                    {group.title}
                  </h3>

                  <ul
                    className={`mt-2.5 space-y-2 text-xs text-white/70 sm:text-[13px] ${
                      isOpen ? "block" : "hidden lg:block"
                    }`}
                  >
                    {group.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="transition-colors hover:text-brand-300"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* แถบล่าง: ช่องทางชำระเงิน & ลิขสิทธิ์ */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
          <p>© {currentYear} VoltCraft Thailand. สงวนลิขสิทธิ์ทั้งหมด</p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="mr-1 text-[11px] text-white/50">รองรับการชำระเงิน:</span>
            {PAYMENT_METHODS.map((method) => (
              <span
                key={method}
                className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/85"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}