"use client";

import { KeyRound, Pencil, ShieldCheck, Trash2, UserCheck, UserX, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import type { User } from "@/types/user";
import { RoleBadge, StatusBadge } from "./UserBadges";

interface UserTableProps {
  users: User[];
  loading: boolean;
  error: string | null;
  currentUserId?: string;
  /** แสดงปุ่มลบ — เปิดเฉพาะตอนทดสอบ */
  canDelete: boolean;
  onRetry: () => void;
  onEdit: (user: User) => void;
  onEditRoles: (user: User) => void;
  onResetPassword: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onDelete: (user: User) => void;
}

function Avatar({ user }: { user: User }) {
  if (user.avatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.avatar}
        alt=""
        referrerPolicy="no-referrer"
        className="size-9 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700"
    >
      {user.name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

function SkeletonRows() {
  return (
    <div className="divide-y divide-line border-t border-line" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-4">
          <div className="size-9 animate-pulse rounded-full bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-40 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-56 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Notice({ title, hint, action }: { title: string; hint: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 border-t border-line px-4 py-16 text-center">
      <Users className="size-8 text-slate-300" aria-hidden />
      <p className="font-semibold">{title}</p>
      <p className="text-sm text-ink-muted">{hint}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function UserTable({
  users,
  loading,
  error,
  currentUserId,
  canDelete,
  onRetry,
  onEdit,
  onEditRoles,
  onResetPassword,
  onToggleStatus,
  onDelete,
}: UserTableProps) {
  if (error) {
    return (
      <Notice
        title="โหลดรายชื่อผู้ใช้ไม่สำเร็จ"
        hint={error}
        action={
          <Button variant="outline" onClick={onRetry}>
            ลองใหม่
          </Button>
        }
      />
    );
  }
  if (loading && users.length === 0) return <SkeletonRows />;
  if (users.length === 0) {
    return <Notice title="ไม่พบผู้ใช้" hint="ลองเปลี่ยนคำค้นหาหรือตัวกรอง" />;
  }

  return (
    <div className={cn("overflow-x-auto transition-opacity", loading && "opacity-60")} aria-busy={loading}>
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-y border-line bg-canvas text-xs font-semibold text-ink-muted">
          <tr>
            <th className="px-4 py-3">ผู้ใช้</th>
            <th className="hidden px-4 py-3 md:table-cell">เบอร์โทร</th>
            <th className="px-4 py-3">สิทธิ์</th>
            <th className="px-4 py-3">สถานะ</th>
            <th className="hidden px-4 py-3 lg:table-cell">เข้าสู่ระบบล่าสุด</th>
            <th className="px-4 py-3">
              <span className="sr-only">จัดการ</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((user) => {
            const isSelf = user.id === currentUserId;
            const suspended = user.status === "suspended";
            return (
              <tr key={user.id} className="transition-colors hover:bg-canvas/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar user={user} />
                    <div className="min-w-0 max-w-56">
                      <p className="truncate font-semibold">
                        {user.name}
                        {isSelf && (
                          <span className="ml-2 text-xs font-medium text-ink-muted">(คุณ)</span>
                        )}
                      </p>
                      <p className="truncate text-xs text-ink-muted">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="hidden px-4 py-3 text-ink-muted md:table-cell">{user.phone || "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {user.roles.map((role) => (
                      <RoleBadge key={role} role={role} />
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={user.status} />
                </td>
                <td className="hidden px-4 py-3 text-ink-muted lg:table-cell">
                  {formatDateTime(user.lastLoginAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-0.5">
                    <IconButton label="แก้ไขข้อมูล" onClick={() => onEdit(user)}>
                      <Pencil className="size-4" />
                    </IconButton>
                    <IconButton label="แก้ไขสิทธิ์" onClick={() => onEditRoles(user)}>
                      <ShieldCheck className="size-4" />
                    </IconButton>
                    <IconButton label="รีเซ็ตรหัสผ่าน" onClick={() => onResetPassword(user)}>
                      <KeyRound className="size-4" />
                    </IconButton>
                    <IconButton
                      label={suspended ? "เปิดใช้งานบัญชี" : "ระงับการใช้งาน"}
                      onClick={() => onToggleStatus(user)}
                      disabled={isSelf}
                    >
                      {suspended ? <UserCheck className="size-4" /> : <UserX className="size-4" />}
                    </IconButton>
                    {canDelete && (
                      <IconButton
                        label="ลบผู้ใช้ (ทดสอบเท่านั้น)"
                        onClick={() => onDelete(user)}
                        disabled={isSelf}
                      >
                        <Trash2 className="size-4" />
                      </IconButton>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
