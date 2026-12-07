"use client";

import { Search } from "lucide-react";
import { ROLE_LABELS, STATUS_LABELS } from "@/constants/user";
import { ROLES, USER_STATUSES, type Role, type UserStatus } from "@/types/user";

interface UserToolbarProps {
  search: string;
  role: Role | "";
  status: UserStatus | "";
  onSearchChange: (value: string) => void;
  onRoleChange: (value: Role | "") => void;
  onStatusChange: (value: UserStatus | "") => void;
}

export function UserToolbar({
  search,
  role,
  status,
  onSearchChange,
  onRoleChange,
  onStatusChange,
}: UserToolbarProps) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ค้นหาชื่อ อีเมล หรือเบอร์โทร"
          aria-label="ค้นหาผู้ใช้"
          className="field"
          style={{ paddingLeft: "2.25rem" }}
        />
      </div>
      <div className="sm:w-44">
        <select
          value={role}
          onChange={(e) => onRoleChange(e.target.value as Role | "")}
          aria-label="กรองตามสิทธิ์"
          className="field"
        >
          <option value="">ทุกสิทธิ์</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:w-40">
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as UserStatus | "")}
          aria-label="กรองตามสถานะ"
          className="field"
        >
          <option value="">ทุกสถานะ</option>
          {USER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
