"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, LoaderCircle, LogOut, X, Zap } from "lucide-react";
import { useConfirm } from "@/shared/ui/ConfirmProvider";
import { useToast } from "@/shared/ui/ToastProvider";
import { useSidebar } from "./SidebarProvider";
import { ACCOUNT_HREF, ROLE_LABEL, getNavForRole, type NavGroup, type NavItem, type Role } from "./nav-config";

export type SidebarUser = { name: string; image?: string | null };

type SidebarProps = {
  role: Role;
  user: SidebarUser;
  onLogout: () => void | Promise<void>;
};

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function Sidebar({ role, user, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const { open, close } = useSidebar();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  // offset ใช้ทำ stagger animation ต่อเนื่องข้ามกลุ่ม
  const sections = useMemo(() => {
    let offset = 0;
    return getNavForRole(role).map((group) => {
      const section = { group, offset };
      offset += group.items.length + 1;
      return section;
    });
  }, [role]);

  return (
    <>
      {/* overlay (mobile) */}
      <div
        aria-hidden
        onClick={close}
        className={`fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        id="app-sidebar"
        aria-label="เมนูหลัก"
        className={`fixed left-0 top-0 z-50 flex h-dvh w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl transition-[translate,visibility] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] lg:sticky lg:z-auto lg:shrink-0 lg:visible lg:translate-x-0 lg:shadow-none ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        {/* ---------- brand ---------- */}
        <div className="relative overflow-hidden bg-linear-to-br from-red-600 via-red-600 to-red-700 px-4 pb-5 pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
          <span className="pointer-events-none absolute -right-8 -top-8 size-32 animate-float-soft rounded-full bg-white/10" />
          <span className="pointer-events-none absolute -bottom-10 left-12 size-24 animate-float-soft rounded-full bg-white/10 [animation-delay:-3s]" />

          <div className="relative flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-white text-red-600 shadow-lg shadow-red-900/20">
              <Zap className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold leading-tight">VoltCraft</p>
              <p className="text-xs text-red-100">{ROLE_LABEL[role]}</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="ปิดเมนู"
              className="-mr-1 inline-flex size-9 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-90 lg:hidden"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* ---------- navigation ---------- */}
        <nav className="flex-1 space-y-3 overflow-y-auto scrollbar-hover overscroll-contain  px-3 py-4">
          {sections.map(({ group, offset }) => (
            <NavSection
              key={group.id}
              group={group}
              offset={offset}
              pathname={pathname}
              drawerOpen={open}
              collapsed={!!collapsed[group.id]}
              onToggle={() => setCollapsed((c) => ({ ...c, [group.id]: !c[group.id] }))}
              onNavigate={close}
            />
          ))}
        </nav>

        {/* ---------- user + logout ---------- */}
        <div className="space-y-2 border-t border-slate-100 bg-slate-50/60 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <UserCard role={role} user={user} active={pathname.startsWith(ACCOUNT_HREF)} onNavigate={close} />
          <LogoutButton onLogout={onLogout} />
        </div>
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------ */

function NavSection({
  group,
  offset,
  pathname,
  drawerOpen,
  collapsed,
  onToggle,
  onNavigate,
}: {
  group: NavGroup;
  offset: number;
  pathname: string;
  drawerOpen: boolean;
  collapsed: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const listId = `nav-group-${group.id}`;
  const collapsible = !!group.label;
  const isCollapsed = collapsible && collapsed;

  // mobile: เล่นตอนเปิด drawer / desktop: เล่นตอนโหลดหน้า
  const animateCls = drawerOpen ? "animate-nav-item" : "lg:animate-nav-item";

  return (
    <div>
      {collapsible && (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={!isCollapsed}
          aria-controls={listId}
          style={{ animationDelay: `${offset * 45 + 40}ms` }}
          className={`mb-1 flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 transition-colors hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${animateCls}`}
        >
          {group.label}
          <ChevronDown className={`size-4 transition-transform duration-300 ${isCollapsed ? "-rotate-90" : ""}`} />
        </button>
      )}

      {/* ยุบด้วย grid rows 1fr → 0fr (animate ความสูงได้โดยไม่ต้องรู้ค่าจริง) */}
      <div
        id={listId}
        inert={isCollapsed}
        className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
        style={{ gridTemplateRows: isCollapsed ? "0fr" : "1fr" }}
      >
        <ul className="min-h-0 space-y-1 overflow-hidden">
          {group.items.map((item, i) => {
            const active = isActive(pathname, item);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  style={{ animationDelay: `${(offset + i + 1) * 45 + 40}ms` }}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium outline-none transition-[background-color,color,translate] duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500 ${animateCls} ${
                    active
                      ? "bg-red-50 text-red-700"
                      : "text-slate-600 hover:translate-x-1 hover:bg-slate-50 hover:text-red-600"
                  }`}
                >
                  {/* แถบสีแดงด้านซ้าย (เด้งเข้าเมื่อ active) */}
                  {active && (
                    <span className="absolute inset-y-2 left-0 w-1 origin-center animate-nav-indicator rounded-r-full bg-red-600" />
                  )}

                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200 ${
                      active
                        ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                        : "bg-slate-100 text-slate-500 group-hover:scale-110 group-hover:bg-red-100 group-hover:text-red-600"
                    }`}
                  >
                    <Icon className="size-[18px]" />
                  </span>

                  <span className="min-w-0 flex-1 truncate">{item.label}</span>

                  {item.badge && (
                    <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white motion-safe:animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function UserCard({
  role,
  user,
  active,
  onNavigate,
}: {
  role: Role;
  user: SidebarUser;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={ACCOUNT_HREF}
      onClick={onNavigate}
      aria-label={`บัญชีของ ${user.name}`}
      aria-current={active ? "page" : undefined}
      className={`group/user flex items-center gap-3 rounded-xl border p-2.5 outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-red-500 active:scale-[0.98] ${
        active
          ? "border-red-200 bg-red-50"
          : "border-slate-200 bg-white hover:border-red-200 hover:bg-red-50/60 hover:shadow-sm"
      }`}
    >
      <Avatar key={user.image ?? "none"} name={user.name} image={user.image} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
        <span className="mt-0.5 inline-block rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
          {ROLE_LABEL[role]}
        </span>
      </div>

      <ChevronRight className="size-4 shrink-0 text-slate-300 transition-all duration-200 group-hover/user:translate-x-0.5 group-hover/user:text-red-500" />
    </Link>
  );
}

function Avatar({ name, image }: { name: string; image?: string | null }) {
  const [failed, setFailed] = useState(false);
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "U";

  return (
    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-red-500 to-red-700 text-sm font-semibold text-white shadow-md shadow-red-600/20 ring-2 ring-white transition-transform duration-300 group-hover/user:scale-105">
      {image && !failed ? (
        <Image
          src={image}
          alt=""
          width={44}
          height={44}
          unoptimized
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        initials
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */

function LogoutButton({ onLogout }: { onLogout: () => void | Promise<void> }) {
  const confirm = useConfirm();
  const toast = useToast();
  const [pending, setPending] = useState(false);

  async function handleClick() {
    const ok = await confirm({
      title: "ออกจากระบบ?",
      description: "คุณต้องเข้าสู่ระบบใหม่เพื่อใช้งานต่อ",
      confirmText: "ออกจากระบบ",
      cancelText: "ยกเลิก",
      variant: "warning",
    });
    if (!ok) return;

    setPending(true);
    try {
      await onLogout();
    } catch {
      toast.error("ออกจากระบบไม่สำเร็จ", { description: "กรุณาลองใหม่อีกครั้ง" });
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="group/logout flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition-all duration-200 hover:border-red-600 hover:bg-red-600 hover:text-white hover:shadow-lg hover:shadow-red-600/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
    >
      {pending ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : (
        <LogOut className="size-4 transition-transform duration-200 group-hover/logout:translate-x-0.5" />
      )}
      {pending ? "กำลังออกจากระบบ..." : "ออกจากระบบ"}
    </button>
  );
}