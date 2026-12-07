"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef, useEffect, Suspense } from "react";
import {
  Search,
  ShoppingCart,
  Heart,
  ChevronDown,
  Truck,
  Wrench,
  ShieldCheck,
  Package,
  LayoutDashboard,
  UserCheck,
  LogOut,
  X,
  User,
  Flame,
  Ticket,
} from "lucide-react";
import VoltCraftLogo from "@/shared/ui/VoltCraftLogo";
import { useCurrentUser, useLogout } from "@/features/auth";

interface HeaderProps {
  wishlistCount?: number;
  totalCartItems?: number;
}

function HeaderSearchForm({ isMobile = false }: { isMobile?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get("q") ?? "";

  const [searchQuery, setSearchQuery] = useState(currentQuery);

  // ซิงก์คำค้นหาเมื่อ URL เปลี่ยน (เช่น กดเลือกหมวดหมู่หรือล้างตัวกรองจากหน้าแรก)
  useEffect(() => {
    setSearchQuery(currentQuery);
  }, [currentQuery]);

  const handleSearch = (q: string) => {
    const trimmed = q.trim();
    router.push(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/");
  };

  if (isMobile) {
    return (
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch(searchQuery);
        }}
        className="mt-2.5 flex items-center rounded-xl bg-white p-1 shadow-sm ring-2 ring-transparent focus-within:ring-brand/60 sm:hidden"
      >
        <Search className="ml-2.5 size-4 shrink-0 text-slate-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ค้นหาเครื่องใช้ไฟฟ้า รุ่น หรือ SKU..."
          aria-label="ค้นหาสินค้า"
          className="min-w-0 flex-1 bg-transparent px-2.5 py-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              handleSearch("");
            }}
            aria-label="ล้างคำค้นหา"
            className="mr-1 rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="size-4" />
          </button>
        )}
        <button
          type="submit"
          className="h-8 shrink-0 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white active:bg-brand-dark"
        >
          ค้นหา
        </button>
      </form>
    );
  }

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        handleSearch(searchQuery);
      }}
      className="flex items-center rounded-xl bg-white p-1 shadow-sm ring-2 ring-transparent transition-all focus-within:ring-brand/60"
    >
      <Search className="ml-3 size-4 shrink-0 text-slate-400" />
      <input
        type="search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="ค้นหาเครื่องใช้ไฟฟ้า ชื่อรุ่น หรือรหัส SKU..."
        aria-label="ค้นหาสินค้า"
        className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
      />
      {searchQuery && (
        <button
          type="button"
          onClick={() => {
            setSearchQuery("");
            handleSearch("");
          }}
          aria-label="ล้างคำค้นหา"
          className="mr-1 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="size-4" />
        </button>
      )}
      <button
        type="submit"
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-dark"
      >
        <Search className="size-3.5" />
        <span>ค้นหา</span>
      </button>
    </form>
  );
}

export default function Header({
  wishlistCount = 0,
  totalCartItems = 0,
}: HeaderProps) {
  const { user, setUser, isLoading: isSessionLoading } = useCurrentUser();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const { logout, isLoggingOut } = useLogout({
    redirectTo: "/",
    onSuccess: () => {
      setUser(null);
    },
  });

  const userInitial = user?.name?.trim().charAt(0).toUpperCase() || "V";

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink text-white shadow-md">
      {/* Top Bar: จุดเด่นบริการเครื่องใช้ไฟฟ้า + ทางลัดโปรโมชัน */}
      <div className="border-b border-white/10 bg-black/25">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-1.5 text-[11px] text-white/80 sm:px-4 sm:text-xs">
          <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap no-scrollbar sm:gap-5">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="size-3.5 shrink-0 text-brand-400" />
              <span>
                ส่งฟรีเมื่อครบ <strong className="font-semibold text-white">1,500.-</strong>
              </span>
            </span>
            <span className="h-3 w-px shrink-0 bg-white/15" />
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="size-3.5 shrink-0 text-brand-400" />
              <span>บริการติดตั้งโดยช่างผู้เชี่ยวชาญ</span>
            </span>
            <span className="hidden h-3 w-px shrink-0 bg-white/15 md:inline-block" />
            <span className="hidden items-center gap-1.5 md:inline-flex">
              <ShieldCheck className="size-3.5 shrink-0 text-brand-400" />
              <span>รับประกันศูนย์แท้ 100%</span>
            </span>
          </div>

          {/* เมนูลัดโปรโมชันบนหน้าแรก */}
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <Link
              href="/#flash-sales"
              className="inline-flex items-center gap-1 font-semibold text-brand-300 transition-colors hover:text-white"
            >
              <Flame className="size-3.5" />
              <span>Flash Sale</span>
            </Link>
            <Link
              href="/#coupons"
              className="inline-flex items-center gap-1 font-medium text-white/85 transition-colors hover:text-white"
            >
              <Ticket className="size-3.5 text-brand-400" />
              <span>เก็บคูปอง</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto max-w-6xl px-3 py-2.5 sm:px-4 sm:py-3.5">
        <div className="flex items-center justify-between gap-2.5 sm:gap-6">
          <Link
            href="/"
            aria-label="หน้าแรก VoltCraft"
            className="shrink-0 transition-opacity hover:opacity-90"
          >
            <span className="hidden sm:inline">
              <VoltCraftLogo tone="light" />
            </span>
            <span className="sm:hidden">
              <VoltCraftLogo tone="light" compact />
            </span>
          </Link>

          {/* Search Bar (Desktop) */}
          <div className="hidden min-w-0 flex-1 sm:block">
            <Suspense
              fallback={
                <div className="h-11 w-full rounded-xl bg-white/95" />
              }
            >
              <HeaderSearchForm />
            </Suspense>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/wishlist"
              aria-label={`รายการโปรด ${wishlistCount} รายการ`}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/90 transition-colors hover:border-white/25 hover:bg-white/10 sm:w-auto sm:gap-2 sm:px-3"
            >
              <Heart className="size-4.5 text-brand-400" />
              <span className="hidden text-xs font-medium lg:inline">ที่ชอบ</span>
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-brand px-1 text-center text-[10px] font-bold leading-[18px] text-white ring-2 ring-ink">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label={`ตะกร้าสินค้า ${totalCartItems} ชิ้น`}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition-colors hover:border-white/25 hover:bg-white/10 sm:w-auto sm:gap-2 sm:px-3.5"
            >
              <ShoppingCart className="size-4.5" />
              <span className="hidden text-xs font-semibold md:inline">ตะกร้า</span>
              {totalCartItems > 0 && (
                <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-brand px-1 text-center text-[10px] font-bold leading-[18px] text-white ring-2 ring-ink">
                  {totalCartItems > 99 ? "99+" : totalCartItems}
                </span>
              )}
            </Link>

            {isSessionLoading ? (
              <span className="h-10 w-10 animate-pulse rounded-xl bg-white/15 sm:w-28" />
            ) : user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                  aria-label="เมนูบัญชีผู้ใช้"
                  className="flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-2 transition-colors hover:border-white/30 hover:bg-white/15 sm:px-3"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="size-6 rounded-full object-cover ring-1 ring-white/30"
                    />
                  ) : (
                    <span className="flex size-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white ring-1 ring-white/30">
                      {userInitial}
                    </span>
                  )}
                  <span className="hidden max-w-[110px] truncate text-xs font-medium sm:inline">
                    {user.name}
                  </span>
                  <ChevronDown
                    className={`size-3.5 text-white/70 transition-transform duration-200 ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl ring-1 ring-black/5">
                    <div className="border-b border-slate-100 px-3 py-2.5">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {user.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/account/orders"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-brand"
                      >
                        <Package className="size-4 text-slate-400" />
                        <span>การซื้อของฉัน</span>
                      </Link>

                      {user.roles.includes("admin") && (
                        <Link
                          href="/dashboard"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-brand"
                        >
                          <LayoutDashboard className="size-4 text-slate-400" />
                          <span>จัดการระบบ (แอดมิน)</span>
                        </Link>
                      )}

                      {user.roles.some((r) => r !== "customer") && (
                        <Link
                          href="/staff"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-brand"
                        >
                          <UserCheck className="size-4 text-slate-400" />
                          <span>ระบบพนักงาน</span>
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        disabled={isLoggingOut}
                        onClick={async () => {
                          setMenuOpen(false);
                          await logout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                      >
                        <LogOut className="size-4" />
                        <span>
                          {isLoggingOut ? "กำลังออกจากระบบ..." : "ออกจากระบบ"}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-brand-dark"
              >
                <User className="size-4" />
                <span>เข้าสู่ระบบ</span>
              </Link>
            )}
          </div>
        </div>

        {/* Search Bar (Mobile) */}
        <Suspense
          fallback={
            <div className="mt-2.5 h-10 w-full rounded-xl bg-white/95 sm:hidden" />
          }
        >
          <HeaderSearchForm isMobile />
        </Suspense>
      </div>
    </header>
  );
}