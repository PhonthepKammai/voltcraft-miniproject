import type {
  CreateUserInput,
  Paginated,
  UpdateUserInput,
  User,
  UserListQuery,
} from "@/types/user";

/**
 * API contract ที่หน้านี้คาดหวัง (ฝั่ง server ต้องตรวจสิทธิ์ admin ทุก endpoint)
 *
 * GET    /api/admin/users?page&pageSize&q&role&status  -> Paginated<User>
 * POST   /api/admin/users                              -> User
 * PATCH  /api/admin/users/:id                          -> User
 * DELETE /api/admin/users/:id                          -> 204
 * POST   /api/admin/users/:id/reset-password {password} -> 204
 *
 * error: ตอบ { message: string } พร้อม status ที่ไม่ใช่ 2xx — message จะถูกแสดงใน UI
 */
const BASE = "/api/admin/users";

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: init.body ? { "Content-Type": "application/json", ...init.headers } : init.headers,
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message ?? `เกิดข้อผิดพลาด (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export const userService = {
  list(query: UserListQuery, signal?: AbortSignal) {
    const params = new URLSearchParams({
      page: String(query.page),
      pageSize: String(query.pageSize),
    });
    if (query.q) params.set("q", query.q);
    if (query.role) params.set("role", query.role);
    if (query.status) params.set("status", query.status);
    return request<Paginated<User>>(`${BASE}?${params}`, { signal });
  },

  create(input: CreateUserInput) {
    return request<User>(BASE, { method: "POST", body: JSON.stringify(input) });
  },

  update(id: string, patch: UpdateUserInput) {
    return request<User>(`${BASE}/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
  },

  remove(id: string) {
    return request<void>(`${BASE}/${id}`, { method: "DELETE" });
  },

  resetPassword(id: string, password: string) {
    return request<void>(`${BASE}/${id}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ password }),
    });
  },
};
