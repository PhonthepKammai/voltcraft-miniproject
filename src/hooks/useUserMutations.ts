import { useCallback, useMemo, useState } from "react";
import { userService } from "@/server/services/user.service";
import type { CreateUserInput, UpdateUserInput } from "@/types/user";

/**
 * ทุก action คืนค่า Promise<boolean> (สำเร็จ/ไม่สำเร็จ)
 * error และ pending เป็น state ร่วม เพราะเปิด dialog ได้ทีละอัน
 */
export function useUserMutations() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (task: () => Promise<unknown>) => {
    setPending(true);
    setError(null);
    try {
      await task();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "เกิดข้อผิดพลาด ลองใหม่อีกครั้ง");
      return false;
    } finally {
      setPending(false);
    }
  }, []);

  const reset = useCallback(() => setError(null), []);

  return useMemo(
    () => ({
      pending,
      error,
      reset,
      create: (input: CreateUserInput) => run(() => userService.create(input)),
      update: (id: string, patch: UpdateUserInput) => run(() => userService.update(id, patch)),
      remove: (id: string) => run(() => userService.remove(id)),
      resetPassword: (id: string, password: string) =>
        run(() => userService.resetPassword(id, password)),
    }),
    [pending, error, reset, run],
  );
}
