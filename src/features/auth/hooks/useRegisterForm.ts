"use client";

import { useState, type SubmitEvent } from "react";
import { registerSchema, type RegisterInput } from "@/server/auth/schema";
import { authApi } from "../api/auth.api";
import { useRouter } from "next/navigation";

const INITIAL_VALUES: RegisterInput = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

type FieldErrors = Partial<Record<keyof RegisterInput, string>>;

interface UseRegisterFormOptions {
  redirectTo?: string;
  onSuccess?: () => void;
}

export function useRegisterForm(options?: UseRegisterFormOptions | (() => void)) {
  const router = useRouter();
  const [values, setValues] = useState<RegisterInput>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizedOptions =
    typeof options === "function" ? { onSuccess: options } : options;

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
      await authApi.register({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      });

      setValues(INITIAL_VALUES);
      normalizedOptions?.onSuccess?.();
      router.replace(normalizedOptions?.redirectTo ?? "/");
      router.refresh();
    } catch(err) {
      setFormError(
        err instanceof Error ? err.message : "สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"
      );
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