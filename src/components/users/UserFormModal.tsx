"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import type { Role, User } from "@/types/user";
import { PasswordField } from "./PasswordField";
import { RoleSelector } from "./RoleSelector";

export interface UserFormValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  roles: Role[];
}

type FormErrors = Partial<Record<keyof UserFormValues, string>>;

function validate(values: UserFormValues, isEdit: boolean): FormErrors {
  const errors: FormErrors = {};
  if (!values.name.trim()) errors.name = "กรุณากรอกชื่อ";
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "รูปแบบอีเมลไม่ถูกต้อง";
  if (values.phone.trim() && !/^[0-9+\-\s]{9,15}$/.test(values.phone.trim())) {
    errors.phone = "เบอร์โทรไม่ถูกต้อง";
  }
  if (!isEdit) {
    if (values.password.length < 8) errors.password = "รหัสผ่านอย่างน้อย 8 ตัวอักษร";
    if (values.roles.length === 0) errors.roles = "เลือกอย่างน้อย 1 สิทธิ์";
  }
  return errors;
}

interface UserFormModalProps {
  /** ส่ง user = โหมดแก้ไข, ไม่ส่ง = โหมดเพิ่มผู้ใช้ใหม่ */
  user?: User;
  pending: boolean;
  error: string | null;
  onSubmit: (values: UserFormValues) => void;
  onClose: () => void;
}

export function UserFormModal({ user, pending, error, onSubmit, onClose }: UserFormModalProps) {
  const isEdit = Boolean(user);
  const [values, setValues] = useState<UserFormValues>({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    password: "",
    roles: user?.roles ?? ["customer"],
  });
  const [errors, setErrors] = useState<FormErrors>({});

  function set<K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(values, isEdit);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({
      ...values,
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
    });
  }

  return (
    <Modal
      title={isEdit ? "แก้ไขข้อมูลผู้ใช้" : "เพิ่มผู้ใช้"}
      description={isEdit ? "แก้ไขสิทธิ์และรหัสผ่านได้จากปุ่มในตาราง" : undefined}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextField
          label="ชื่อ"
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          error={errors.name}
          autoComplete="off"
          data-autofocus
        />
        <TextField
          label="อีเมล"
          type="email"
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          error={errors.email}
          autoComplete="off"
        />
        <TextField
          label="เบอร์โทร (ไม่บังคับ)"
          type="tel"
          inputMode="tel"
          value={values.phone}
          onChange={(e) => set("phone", e.target.value)}
          error={errors.phone}
          autoComplete="off"
        />

        {!isEdit && (
          <>
            <PasswordField
              label="รหัสผ่านเริ่มต้น"
              value={values.password}
              onChange={(v) => set("password", v)}
              error={errors.password}
            />
            <RoleSelector
              value={values.roles}
              onChange={(roles) => set("roles", roles)}
              error={errors.roles}
            />
          </>
        )}

        <Alert>{error}</Alert>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="neutral" onClick={onClose} disabled={pending}>
            ยกเลิก
          </Button>
          <Button type="submit" loading={pending}>
            {isEdit ? "บันทึก" : "เพิ่มผู้ใช้"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
