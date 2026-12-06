"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { loginSchema, type LoginInput } from "@/server/auth/schema";
import { authApi } from "../api/auth.api";

const INITIAL_VALUES: LoginInput = {
  email: "",
  password: "",
};

type FieldErrors = Partial<Record<keyof LoginInput, string>>;

interface UseLoginFormOptions {
  redirectTo?: string;
  onSuccess?: () => void;
}

export function useLoginForm(options?: UseLoginFormOptions | (() => void)) {
  const router = useRouter();
  const [values, setValues] = useState<LoginInput>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizedOptions =
    typeof options === "function" ? { onSuccess: options } : options;

  const setField = <K extends keyof LoginInput>(field: K, value: LoginInput[K]) => {
    setFormError(null);
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof LoginInput | undefined;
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
      await authApi.login({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      setValues(INITIAL_VALUES);
      normalizedOptions?.onSuccess?.();
      router.replace(normalizedOptions?.redirectTo ?? "/");
      router.refresh();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"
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