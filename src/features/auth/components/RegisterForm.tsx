"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Mail, User } from "lucide-react";
import { INPUT_CLASS } from "../constants";
import { useRegisterForm } from "../hooks/useRegisterForm";
import PasswordToggle from "./ui/PasswordToggle";
import { Field } from "@/shared/ui/Field";
import { GoogleButton } from "./GoogleButton";

export function RegisterForm() {
  const {
    values,
    fieldErrors,
    formError,
    isSubmitting,
    setField,
    handleSubmit,
  } = useRegisterForm({ redirectTo: "/" });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const mismatch =
    values.confirmPassword.length > 0 &&
    values.confirmPassword !== values.password;

  const confirmError =
    fieldErrors.confirmPassword || (mismatch ? "รหัสผ่านไม่ตรงกัน" : undefined);

  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-2xl sm:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-extrabold text-ink sm:text-2xl">
          สมัครสมาชิกใหม่
        </h2>
        <p className="mt-1 text-xs text-ink-muted sm:text-sm">
          สร้างบัญชี VoltCraft เพื่อรับสิทธิพิเศษและเก็บคูปองส่วนลด
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field
          label="ชื่อ-นามสกุล"
          htmlFor="reg-name"
          error={fieldErrors.name}
          required
        >
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="reg-name"
              value={values.name}
              onChange={(e) => setField("name", e.target.value)}
              placeholder="กรอกชื่อ-นามสกุล"
              autoComplete="name"
              maxLength={100}
              aria-invalid={Boolean(fieldErrors.name)}
              className={`${INPUT_CLASS} rounded-xl pl-10 ${
                fieldErrors.name
                  ? "border-brand-400 focus:border-brand focus:ring-brand/20"
                  : ""
              }`}
              required
            />
          </div>
        </Field>

        <Field
          label="อีเมล"
          htmlFor="reg-email"
          error={fieldErrors.email}
          required
        >
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="reg-email"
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
          htmlFor="reg-password"
          error={fieldErrors.password}
          required
        >
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              value={values.password}
              onChange={(e) => setField("password", e.target.value)}
              placeholder="อย่างน้อย 8 ตัวอักษร"
              autoComplete="new-password"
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

        <Field
          label="ยืนยันรหัสผ่าน"
          htmlFor="reg-confirm"
          error={confirmError}
          required
        >
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="reg-confirm"
              type={showConfirmPassword ? "text" : "password"}
              value={values.confirmPassword}
              onChange={(e) => setField("confirmPassword", e.target.value)}
              placeholder="กรอกรหัสผ่านอีกครั้ง"
              autoComplete="new-password"
              aria-invalid={Boolean(confirmError)}
              className={`${INPUT_CLASS} rounded-xl pl-10 pr-11 ${
                confirmError
                  ? "border-brand-400 focus:border-brand focus:ring-brand/20"
                  : ""
              }`}
              required
            />
            <PasswordToggle
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((prev) => !prev)}
            />
          </div>
        </Field>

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
              <span>กำลังสมัครสมาชิก...</span>
            </>
          ) : (
            "สมัครสมาชิก"
          )}
        </button>

        <p className="text-center text-[11px] leading-relaxed text-ink-muted">
          การสมัครสมาชิกถือว่าคุณยอมรับ{" "}
          <span className="font-semibold text-brand">เงื่อนไขการให้บริการ</span> และ{" "}
          <span className="font-semibold text-brand">นโยบายความเป็นส่วนตัว</span>{" "}
          ของ VoltCraft
        </p>
      </form>

      <GoogleButton label="สมัครด้วย Google" />

      <p className="mt-6 text-center text-xs text-ink-muted sm:text-sm">
        มีบัญชีอยู่แล้วใช่หรือไม่?{" "}
        <Link
          href="/login"
          className="font-bold text-brand transition-colors hover:text-brand-dark hover:underline"
        >
          เข้าสู่ระบบ
        </Link>
      </p>
    </section>
  );
}