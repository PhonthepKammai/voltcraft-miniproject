"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { Role, User } from "@/types/user";
import { RoleSelector } from "./RoleSelector";

interface RolesModalProps {
  user: User;
  /** แก้สิทธิ์ของตัวเอง — ล็อก admin ไว้ กันตัวเองหลุดจากระบบ */
  isSelf: boolean;
  pending: boolean;
  error: string | null;
  onSubmit: (roles: Role[]) => void;
  onClose: () => void;
}

export function RolesModal({ user, isSelf, pending, error, onSubmit, onClose }: RolesModalProps) {
  const [roles, setRoles] = useState<Role[]>(user.roles);

  const empty = roles.length === 0;
  const changed = roles.length !== user.roles.length || roles.some((r) => !user.roles.includes(r));

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!empty && changed) onSubmit(roles);
  }

  return (
    <Modal
      title="แก้ไขสิทธิ์"
      description={`${user.name} (${user.email}) — เลือกได้หลายสิทธิ์`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <RoleSelector
          value={roles}
          onChange={setRoles}
          lockedRoles={isSelf && user.roles.includes("admin") ? ["admin"] : []}
          error={empty ? "เลือกอย่างน้อย 1 สิทธิ์" : undefined}
        />
        {isSelf && (
          <p className="text-xs text-ink-muted">ไม่สามารถถอนสิทธิ์ผู้ดูแลระบบของบัญชีตัวเองได้</p>
        )}
        <Alert>{error}</Alert>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="neutral" onClick={onClose} disabled={pending}>
            ยกเลิก
          </Button>
          <Button type="submit" loading={pending} disabled={empty || !changed} data-autofocus>
            บันทึกสิทธิ์
          </Button>
        </div>
      </form>
    </Modal>
  );
}
