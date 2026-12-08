"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Mail } from "lucide-react";
import { INPUT_CLASS } from "../constants";
import PasswordToggle from "./ui/PasswordToggle";
import { useLoginForm } from "../hooks/useLoginForm";
import { useToast } from "@/shared/ui/ToastProvider";
import { Field } from "@/shared/ui/Field";
import { GoogleButton } from "./GoogleButton";

export function LoginForm() {
  const {
    values,
    fieldErrors,
    formError,
    isSubmitting,
    setField,
    handleSubmit,
  } = useLoginForm({ redirectTo: "/" });

  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-2xl sm:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-extrabold text-ink sm:text-2xl">
          เข้าสู่ระบบ
        </h2>
        <p className="mt-1 text-xs text-ink-muted sm:text-sm">
          ยินดีต้อนรับกลับมา กรอกข้อมูลบัญชี VoltCraft ของคุณ
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="อีเมล" htmlFor="login-email" error={fieldErrors.email} required>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="login-email"
              type="email"
              value={values.email}
              onChange={(e) => setField("email", e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              aria-invalid={Boolean(fieldErrors.email)}
              className={`${INPUT_CLASS} rounded-xl pl-10 ${
                fieldErrors.email
                  ? "border-brand-400 focus:border-brand focus:ring-brand/20"
                  : ""
              }`}
              required
            />
          </div>
        </Field>

        <Field
          label="รหัสผ่าน"
          htmlFor="login-password"
          error={fieldErrors.password}
          required
        >
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={values.password}
              onChange={(e) => setField("password", e.target.value)}
              placeholder="กรอกรหัสผ่านของคุณ"
              autoComplete="current-password"
              aria-invalid={Boolean(fieldErrors.password)}
              className={`${INPUT_CLASS} rounded-xl pl-10 pr-11 ${
                fieldErrors.password
                  ? "border-brand-400 focus:border-brand focus:ring-brand/20"
                  : ""
              }`}
              required
            />
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((prev) => !prev)}
            />
          </div>
        </Field>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() =>
              toast.info("กรุณาติดต่อฝ่ายบริการลูกค้าเพื่อรีเซ็ตรหัสผ่าน")
            }
            className="text-xs font-semibold text-brand transition-colors hover:text-brand-dark hover:underline"
          >
            ลืมรหัสผ่าน?
          </button>
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs font-medium text-brand-700 animate-dropdown-in"
          >
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              <span>กำลังเข้าสู่ระบบ...</span>
            </>
          ) : (
            "เข้าสู่ระบบ"
          )}
        </button>
      </form>

      <GoogleButton label="เข้าสู่ระบบด้วย Google" />

      <p className="mt-6 text-center text-xs text-ink-muted sm:text-sm">
        เพิ่งเคยเข้ามาใน VoltCraft ใช่หรือไม่?{" "}
        <Link
          href="/register"
          className="font-bold text-brand transition-colors hover:text-brand-dark hover:underline"
        >
          สมัครสมาชิกใหม่
        </Link>
      </p>
    </section>
  );
}