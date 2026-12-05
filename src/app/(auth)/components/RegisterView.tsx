"use client";

import { useState } from "react";
import { INPUT_CLASS } from "../constants";
import { useRegisterForm } from "../hooks/useRegisterForm";
import GoogleButton from "./GoogleButton";
import PasswordToggle from "./ui/PasswordToggle";

interface RegisterViewProps {
  onSuccess?: () => void;
  switchView: () => void;
}

export default function RegisterView({ onSuccess, switchView }: RegisterViewProps) {
  const {
    values,
    fieldErrors,
    formError,
    isSubmitting,
    setField,
    handleSubmit,
  } = useRegisterForm(onSuccess)

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const mismatch =
    values.confirmPassword.length > 0 &&
    values.confirmPassword !== values.password;

  return (
    <section className="rounded-md bg-white p-7 shadow-xl">
      <h2 className="mb-6 text-xl text-slate-900">สมัครใหม่</h2>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="reg-name" className="sr-only">ชื่อ-นามสกุล</label>
          <input 
            id="reg-name"
            value={values.name} 
            onChange={(e) => setField("name", e.target.value)}
            placeholder="ชื่อ-นามสกุล" 
            autoComplete="name" 
            maxLength={100} 
            className={INPUT_CLASS} 
            required 
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-red-500">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-email" className="sr-only">อีเมล</label>
          <input 
            id="reg-email" 
            type="email" 
            value={values.email} 
            onChange={(e) => setField("email", e.target.value)}
            placeholder="อีเมล" 
            autoComplete="email" 
            className={INPUT_CLASS} 
            required 
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <div className="relative">
            <label htmlFor="reg-password" className="sr-only">รหัสผ่าน</label>
            <input 
              id="reg-password" 
              type={showPassword ? "text" : "password"} 
              value={values.password}
              onChange={(e) => setField("password", e.target.value)} 
              placeholder="รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)"
              autoComplete="new-password" 
              className={`${INPUT_CLASS} pr-11 ${fieldErrors.password ? "border-red-400" : ""}`}
              required 
            />
            <PasswordToggle 
              visible={showPassword} 
              onToggle={() => setShowPassword((prev) => !prev)} />
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-500">{fieldErrors.password}</p>
          )}
        </div>

        <div>
          <div className="relative">
            <label htmlFor="reg-confirm" className="sr-only">ยืนยันรหัสผ่าน</label>
            <input
              id="reg-confirm"
              type={showConfirmPassword ? "text" : "password"}
              value={values.confirmPassword}
              onChange={(e) => setField("confirmPassword", e.target.value)}
              placeholder="ยืนยันรหัสผ่าน"
              autoComplete="new-password"
              className={`${INPUT_CLASS} pr-11 ${
                mismatch || fieldErrors.confirmPassword ? "border-red-400" : ""
              }`}
              required
            />
            <PasswordToggle
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((prev) => !prev)}
            />
          </div>
          {(mismatch || fieldErrors.confirmPassword) && (
            <p className="mt-1 text-xs text-red-500">
              {fieldErrors.confirmPassword || "รหัสผ่านไม่ตรงกัน"}
            </p>
          )}
        </div>

        {formError && (
          <p role="alert" className="rounded-sm bg-red-50 px-3 py-2 text-xs text-red-600">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-brand text-sm font-medium uppercase text-white shadow-sm transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              กำลังสมัคร...
            </>
          ) : (
            "สมัครใหม่"
          )}
        </button>

        <p className="text-center text-xs leading-relaxed text-slate-500">
          การสมัครสมาชิกถือว่าคุณยอมรับ <span className="text-brand">เงื่อนไขการให้บริการ</span> และ{" "}
          <span className="text-brand">นโยบายความเป็นส่วนตัว</span> ของ VoltCraft
        </p>
      </form>

      <GoogleButton label="สมัครด้วย Google" />

      <p className="mt-6 text-center text-sm text-slate-400">
        มีบัญชีแล้วใช่หรือไม่?{" "}
        <button
          type="button"
          onClick={() => switchView()}
          className="font-medium text-brand hover:underline"
        >
          เข้าสู่ระบบ
        </button>
      </p>
    </section>
  );
}
