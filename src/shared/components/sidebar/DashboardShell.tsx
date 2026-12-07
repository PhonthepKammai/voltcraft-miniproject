"use client";

import type { ReactNode } from "react";
import { Zap } from "lucide-react";
import { Sidebar, type SidebarUser } from "./Sidebar";
import { SidebarProvider, SidebarTrigger } from "./SidebarProvider";
import type { Role } from "./nav-config";
import { PageTransition } from "../page-transition/PageTransition";

type DashboardShellProps = {
  role: Role;
  user: SidebarUser;
  onLogout: () => void | Promise<void>;
  children: ReactNode;
};

export function DashboardShell({ role, user, onLogout, children }: DashboardShellProps) {
  return (
    <SidebarProvider>
      <div className="min-h-dvh bg-slate-50 lg:flex">
        <Sidebar role={role} user={user} onLogout={onLogout} />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* top bar (mobile เท่านั้น) */}
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-red-100 bg-white/80 px-3 pt-[env(safe-area-inset-top)] backdrop-blur-md lg:hidden">
            <SidebarTrigger />
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-red-600 text-white">
                <Zap className="size-4" />
              </span>
              <span className="font-bold text-slate-900">VoltCraft</span>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}