"use client";

import { Check, Copy, Eye, EyeOff, RefreshCw } from "lucide-react";
import { useId, useState } from "react";
import { generatePassword } from "@/lib/password";

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  defaultVisible?: boolean;
}

export function PasswordField({ label, value, onChange, error, defaultVisible }: PasswordFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(Boolean(defaultVisible));
  const [copied, setCopied] = useState(false);

  const generate = () => {
    onChange(generatePassword());
    setVisible(true);
    setCopied(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard ใช้ไม่ได้ (เช่นไม่ใช่ https) — ผู้ใช้ยังเลือกคัดลอกเองได้ */
    }
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="new-password"
          aria-invalid={Boolean(error)}
          className="field font-mono"
          style={{ paddingRight: "2.75rem" }}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-muted transition hover:text-brand-600"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-brand-600">{error}</p>}
      <div className="mt-2 flex gap-4 text-xs font-semibold">
        <button
          type="button"
          onClick={generate}
          className="inline-flex items-center gap-1 text-brand-600 transition hover:text-brand-700"
        >
          <RefreshCw className="size-3.5" aria-hidden /> สุ่มรหัสผ่าน
        </button>
        <button
          type="button"
          onClick={copy}
          disabled={!value}
          className="inline-flex items-center gap-1 text-ink-muted transition hover:text-brand-600 disabled:opacity-40"
        >
          {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copied ? "คัดลอกแล้ว" : "คัดลอก"}
        </button>
      </div>
    </div>
  );
}
