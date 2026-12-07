"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { generatePassword } from "@/lib/password";
import type { User } from "@/types/user";
import { PasswordField } from "./PasswordField";

interface ResetPasswordModalProps {
  user: User;
  pending: boolean;
  error: string | null;
  onSubmit: (password: string) => void;
  onClose: () => void;
}

export function ResetPasswordModal({ user, pending, error, onSubmit, onClose }: ResetPasswordModalProps) {
  // สุ่มรหัสให้ตั้งแต่เปิด — แอดมินคัดลอกส่งให้ผู้ใช้ก่อนกดบันทึกได้เลย
  const [password, setPassword] = useState(() => generatePassword());
  const [fieldError, setFieldError] = useState<string>();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setFieldError("รหัสผ่านอย่างน้อย 8 ตัวอักษร");
      return;
    }
    onSubmit(password);
  }

  return (
    <Modal
      title="รีเซ็ตรหัสผ่าน"
      description={`ตั้งรหัสผ่านใหม่ให้ ${user.name} (${user.email}) — คัดลอกไว้ก่อนกดบันทึก เพราะระบบจะไม่แสดงรหัสนี้อีก`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <PasswordField
          label="รหัสผ่านใหม่"
          value={password}
          onChange={(v) => {
            setPassword(v);
            setFieldError(undefined);
          }}
          error={fieldError}
          defaultVisible
        />
        <Alert>{error}</Alert>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="neutral" onClick={onClose} disabled={pending}>
            ยกเลิก
          </Button>
          <Button type="submit" loading={pending}>
            รีเซ็ตรหัสผ่าน
          </Button>
        </div>
      </form>
    </Modal>
  );
}
