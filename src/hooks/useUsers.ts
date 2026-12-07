import { useCallback, useEffect, useState } from "react";
import { userService } from "@/server/services/user.service";
import type { Paginated, Role, User, UserStatus } from "@/types/user";
import { useDebounce } from "./useDebounce";
import { usePagination } from "./usePagination";

const EMPTY: Paginated<User> = { items: [], total: 0, page: 1, pageSize: 10 };

/** โหลดรายชื่อผู้ใช้ + ค้นหา/กรอง/แบ่งหน้า */
export function useUsers() {
  const { page, pageSize, setPage, setPageSize } = usePagination();
  const [search, setSearchState] = useState("");
  const [role, setRoleState] = useState<Role | "">("");
  const [status, setStatusState] = useState<UserStatus | "">("");

  const [data, setData] = useState<Paginated<User>>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const q = useDebounce(search.trim());

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    userService
      .list({ page, pageSize, q, role, status }, controller.signal)
      .then((res) => {
        setData(res);
        // ลบแถวสุดท้ายของหน้าสุดท้าย -> ถอยกลับไปหน้าที่ยังมีข้อมูล
        const lastPage = Math.max(1, Math.ceil(res.total / pageSize));
        if (page > lastPage) setPage(lastPage);
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : "โหลดข้อมูลไม่สำเร็จ");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, pageSize, q, role, status, reloadKey, setPage]);

  // เปลี่ยนเงื่อนไขค้นหา/กรองแล้วต้องกลับไปหน้า 1
  const setSearch = (value: string) => {
    setSearchState(value);
    setPage(1);
  };
  const setRole = (value: Role | "") => {
    setRoleState(value);
    setPage(1);
  };
  const setStatus = (value: UserStatus | "") => {
    setStatusState(value);
    setPage(1);
  };

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    users: data.items,
    total: data.total,
    loading,
    error,
    page,
    pageSize,
    setPage,
    setPageSize,
    search,
    role,
    status,
    setSearch,
    setRole,
    setStatus,
    reload,
  };
}
