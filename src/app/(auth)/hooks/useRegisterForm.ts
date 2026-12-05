"use client";

import { useState, type SubmitEvent } from "react";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth.schema";

const INITIAL_VALUES: RegisterInput = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

type FieldErrors = Partial<Record<keyof RegisterInput, string>>;

export function useRegisterForm(onSuccess?: () => void) {
  const [values, setValues] = useState<RegisterInput>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = <K extends keyof RegisterInput>(field: K, value: RegisterInput[K]) => {
    setFormError(null);
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof RegisterInput | undefined;
        if (field && !errors[field]) {
          errors[field] = issue.message;
        }
      }
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: parsed.data.name,
          email: parsed.data.email,
          password: parsed.data.password,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || "สมัครสมาชิกไม่สำเร็จ");
        return;
      }

      setValues(INITIAL_VALUES);
      onSuccess?.();
    } catch {
      setFormError("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    values,
    fieldErrors,
    formError,
    isSubmitting,
    setField,
    handleSubmit,
  };
}