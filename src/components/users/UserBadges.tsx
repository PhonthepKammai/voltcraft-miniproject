import { ROLE_LABELS, STATUS_LABELS } from "@/constants/user";
import { cn } from "@/lib/cn";
import type { Role, UserStatus } from "@/types/user";

const ROLE_STYLES: Record<Role, string> = {
  customer: "bg-slate-100 text-slate-700",
  admin: "bg-brand-100 text-brand-700",
  driver: "bg-slate-800 text-white",
};

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        ROLE_STYLES[role],
      )}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}

export function StatusBadge({ status }: { status: UserStatus }) {
  const active = status === "active";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        active ? "bg-emerald-50 text-emerald-700" : "bg-brand-50 text-brand-700",
      )}
    >
      <span
        aria-hidden
        className={cn("size-1.5 rounded-full", active ? "bg-emerald-500" : "bg-brand-500")}
      />
      {STATUS_LABELS[status]}
    </span>
  );
}
