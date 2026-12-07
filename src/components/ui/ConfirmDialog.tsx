"use client";

import type { ReactNode } from "react";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  title: string;
  message: ReactNode;
  confirmLabel: string;
  tone?: "primary" | "dark";
  pending?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  tone = "dark",
  pending,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal title={title} size="sm" onClose={onCancel}>
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-ink-muted">{message}</p>
        <Alert>{error}</Alert>
        <div className="flex justify-end gap-2">
          <Button variant="neutral" onClick={onCancel} disabled={pending}>
            ยกเลิก
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={pending} data-autofocus>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
