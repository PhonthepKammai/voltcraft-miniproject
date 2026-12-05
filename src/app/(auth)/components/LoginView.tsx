"use client";

import { useState } from "react";
import { INPUT_CLASS } from "../constants";
import GoogleButton from "./GoogleButton";
import PasswordToggle from "./ui/PasswordToggle";
import { useLoginForm } from "../hooks/useLoginForm";
import { useToast } from "@/components/ui/ToastProvider";

interface RegisterViewProps {
  onSuccess?: () => void;
  switchView: () => void;
}


export default function LoginView({ onSuccess, switchView }: RegisterViewProps) {
  const {
    values,
    fieldErrors,
    formError,
    isSubmitting,
    setField,
    handleSubmit,
  } = useLoginForm(onSuccess)

  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <section className="rounded-md bg-white p-7 shadow-xl">

      <h2 className="mb-6 text-xl text-slate-900">เข้าสู่ระบบ</h2>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="sr-only">อีเมล</label>
          <input
            id="login-email"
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

        <div className="relative">
          <label htmlFor="login-password" className="sr-only">รหัสผ่าน</label>
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            value={values.password}
            onChange={(e) => setField("password", e.target.value)}
            placeholder="รหัสผ่าน"
            autoComplete="current-password"
            className={`${INPUT_CLASS} pr-11`}
            required
          />
          <PasswordToggle 
            visible={showPassword} 
            onToggle={() => setShowPassword((prev) => !prev)} 
          />
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-500">{fieldErrors.password}</p>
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
              กำลังเข้าสู่ระบบ...
            </>
          ) : (
            "เข้าสู่ระบบ"
          )}
        </button>

        <div className="flex justify-between text-xs">
          <button
            type="button"
            onClick={() => toast.info("กรุณาติดต่อฝ่ายบริการลูกค้าเพื่อรีเซ็ตรหัสผ่าน")}
            className="text-sky-700 hover:underline"
          >
            ลืมรหัสผ่าน
          </button>
        </div>
      </form>

      <GoogleButton label="เข้าสู่ระบบด้วย Google" />

      <p className="mt-8 text-center text-sm text-slate-400">
        เพิ่งเคยเข้ามาใน VoltCraft ใช่หรือไม่?{" "}
        <button type="button" onClick={() => switchView()} className="font-medium text-brand hover:underline">
          สมัครใหม่
        </button>
      </p>
    </section>
  );
}
