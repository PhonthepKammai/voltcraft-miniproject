"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { Search, ShoppingCart, Heart, ChevronDown, Truck, Wrench } from "lucide-react";
import VoltCraftLogo from "@/shared/ui/VoltCraftLogo";
import { useCurrentUser, useLogout } from "@/features/auth";

const QUICK_SEARCHES = ["แอร์", "ตู้เย็น", "หม้อทอดไร้น้ำมัน", "หุ่นยนต์ดูดฝุ่น", "เครื่องฟอกอากาศ", "เครื่องซักผ้า"];

export default function Header() {
  const router = useRouter();
  const { user, setUser, isLoading: isSessionLoading } = useCurrentUser();
  
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  const wishlistCount = 0; // เชื่อมต่อกับ Wishlist hook ภายหลัง
  const totalCartItems = 0; // เชื่อมต่อกับ Cart hook ภายหลัง

  // ปิด Dropdown อัตโนมัติเมื่อคลิกพื้นที่อื่นบนหน้าเว็บ
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (q: string) => {
    const trimmed = q.trim();
    router.push(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/");
  };

  const { logout, isLoggingOut } = useLogout({
    redirectTo: "/",
    onSuccess: () => {
      setUser(null);
    },
  });

  return (
    <header className="border-b-2 border-brand bg-ink text-white">
      {/* Top bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-1.5 text-[13px]">
        <div className="hidden items-center gap-4 sm:flex">
          <span className="flex items-center gap-1.5">
            <Truck className="h-4 w-4" /> ส่งฟรีเมื่อซื้อครบ 1,500.-
          </span>
          <span className="h-3.5 w-px bg-white/40" />
          <span className="flex items-center gap-1.5">
            <Wrench className="h-4 w-4" /> บริการติดตั้งถึงบ้าน
          </span>
        </div>

        <div className="ml-auto flex items-center gap-4">
          <Link href="/wishlist" className="flex items-center gap-1 hover:text-white/80">
            <Heart className="h-4 w-4" /> ที่ชอบ ({wishlistCount})
          </Link>

          {isSessionLoading ? (
            <span className="h-4 w-24 animate-pulse rounded bg-white/30" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 hover:text-white/80"
                aria-expanded={menuOpen}
              >
                <img src={user.avatar} alt={user.name} className="h-5 w-5 rounded-full object-cover" />
                <span className="max-w-[140px] truncate">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-sm bg-white py-1 text-sm text-slate-800 shadow-lg">
                  <Link 
                    href="/account/orders" 
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2.5 hover:bg-slate-50 hover:text-brand"
                  >
                    การซื้อของฉัน
                  </Link>
                  
                  {user.roles.includes("admin") && (
                    <Link 
                      href="/dashboard" 
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 hover:bg-slate-50 hover:text-brand"
                    >
                      จัดการสินค้า (แอดมิน)
                    </Link>
                  )}

                  {user.roles.some((r) => r !== "customer") && (
                    <Link 
                      href="/staff" 
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 hover:bg-slate-50 hover:text-brand"
                    >
                      ระบบพนักงาน
                    </Link>
                  )}

                  <hr className="my-1 border-slate-100" />

                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={async () => {
                      setMenuOpen(false);
                      await logout();
                    }}
                    className="block w-full px-4 py-2.5 text-left text-red-600 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {isLoggingOut ? "กำลังออก..." : "ออกจากระบบ"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <span className="flex items-center gap-2">
              <Link href="/register" className="hover:text-white/80">สมัครใหม่</Link>
              <span className="h-3.5 w-px bg-white/40" />
              <Link href="/login" className="hover:text-white/80">เข้าสู่ระบบ</Link>
            </span>
          )}
        </div>
      </div>

      {/* Logo, search, cart */}
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 pb-3 pt-2 sm:gap-8 sm:pb-4">
        <Link href="/" aria-label="หน้าแรก" className="shrink-0">
          <span className="hidden sm:inline"><VoltCraftLogo tone="light" /></span>
          <span className="sm:hidden"><VoltCraftLogo tone="light" compact /></span>
        </Link>

        <div className="min-w-0 flex-1">
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch(searchQuery);
            }}
            className="flex items-center rounded-sm bg-white p-1 shadow-sm"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาสินค้า เช่น แอร์ ตู้เย็น หม้อทอด"
              aria-label="ค้นหาสินค้า"
              className="min-w-0 flex-1 px-3 py-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              aria-label="ค้นหา"
              className="flex h-9 w-12 shrink-0 items-center justify-center rounded-sm bg-brand hover:bg-brand-dark transition-colors sm:w-16"
            >
              <Search className="h-4 w-4 text-white" />
            </button>
          </form>

          <div className="mt-1.5 hidden gap-3 overflow-hidden text-xs text-white/90 sm:flex">
            {QUICK_SEARCHES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setSearchQuery(q);
                  handleSearch(q);
                }}
                className="shrink-0 hover:text-white hover:underline"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <Link
          href="/cart"
          aria-label={`รถเข็น ${totalCartItems} ชิ้น`}
          className="relative flex h-11 w-11 shrink-0 items-center justify-center hover:opacity-90 sm:mr-4"
        >
          <ShoppingCart className="h-7 w-7" />
          {totalCartItems > 0 && (
            <span className="absolute -right-1 top-0 min-w-[22px] rounded-full border-2 border-brand bg-white px-1 text-center text-xs font-medium leading-[18px] text-brand">
              {totalCartItems > 99 ? "99+" : totalCartItems}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}