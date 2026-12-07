"use client";

import { ROLE_HINTS, ROLE_LABELS } from "@/constants/user";
import { cn } from "@/lib/cn";
import { ROLES, type Role } from "@/types/user";

interface RoleSelectorProps {
  value: Role[];
  onChange: (roles: Role[]) => void;
  /** role ที่แก้ไม่ได้ (เช่น ห้ามถอดสิทธิ์ admin ของตัวเอง) */
  lockedRoles?: Role[];
  error?: string;
}

export function RoleSelector({ value, onChange, lockedRoles = [], error }: RoleSelectorProps) {
  const toggle = (role: Role) => {
    const next = value.includes(role) ? value.filter((r) => r !== role) : [...value, role];
    onChange(ROLES.filter((r) => next.includes(r))); // เรียงตามลำดับ ROLES เสมอ
  };

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">สิทธิ์การใช้งาน</legend>
      <div className="space-y-2">
        {ROLES.map((role) => {
          const checked = value.includes(role);
          const locked = lockedRoles.includes(role);
          return (
            <label
              key={role}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-3 transition",
                locked ? "cursor-not-allowed opacity-70" : "cursor-pointer",
                checked ? "border-brand-300 bg-brand-50" : "border-line bg-surface hover:border-brand-200",
              )}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={locked}
                onChange={() => toggle(role)}
                className="mt-0.5 size-4"
              />
              <span>
                <span className="block text-sm font-semibold">{ROLE_LABELS[role]}</span>
                <span className="block text-xs text-ink-muted">{ROLE_HINTS[role]}</span>
              </span>
            </label>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-xs text-brand-600">{error}</p>}
    </fieldset>
  );
}
