import { useCallback, useEffect, useRef, useState } from "react";

export type ToastTone = "success" | "error";
export interface ToastState {
  id: number;
  message: string;
  tone: ToastTone;
}

export function useToast(duration = 3500) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback(
    (message: string, tone: ToastTone = "success") => {
      clearTimeout(timer.current);
      setToast({ id: Date.now(), message, tone });
      timer.current = setTimeout(() => setToast(null), duration);
    },
    [duration],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return { toast, show, dismiss };
}
