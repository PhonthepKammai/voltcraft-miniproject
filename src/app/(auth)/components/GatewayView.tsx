import { ChevronRight, LogOut, UserCircle2 } from "lucide-react";
import type { Role, UserAccount } from "../types";

interface GatewayViewProps {
  currentUser: UserAccount | null;
  enterRole: (role: Role, user: UserAccount) => void;
  handleSignOut: () => void;
}

/** Shown when the user is already signed in, or has several roles to pick from. */
export default function GatewayView({ currentUser, enterRole, handleSignOut }: GatewayViewProps) {
  if (!currentUser) return null;

  return (
    <section className="rounded-md bg-white p-6 shadow-xl">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <UserCircle2 className="h-12 w-12 text-slate-300" />
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900">สวัสดี, {currentUser.name}</p>
          <p className="truncate text-sm text-slate-500">{currentUser.email}</p>
        </div>
      </div>

      <p className="mt-4 mb-2 text-sm text-slate-500">
        {currentUser.roles.length > 1 ? "เลือกส่วนที่ต้องการใช้งาน" : "คุณเข้าสู่ระบบอยู่แล้ว"}
      </p>

      <div className="space-y-2">
        {currentUser.roles.map((role) => {
          const config = role;
          return (
            <button
              key={role}
              type="button"
              onClick={() => enterRole(role, currentUser)}
              className="flex w-full items-center gap-3 rounded-sm border border-slate-200 p-3 text-left transition hover:border-brand hover:bg-brand-soft"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                {config}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-slate-900">{config.title}</span>
                <span className="block truncate text-xs text-slate-500">{config.description}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleSignOut}
        className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-sm border border-slate-300 text-sm text-slate-700 transition hover:bg-slate-50"
      >
        <LogOut className="h-4 w-4" />
        ออกจากระบบ / เปลี่ยนบัญชี
      </button>
    </section>
  );
}
