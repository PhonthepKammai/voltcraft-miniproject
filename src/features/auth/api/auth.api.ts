// src/features/auth/api/auth.api.ts
"use client";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  roles: string[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === "string"
        ? data.error
        : typeof data?.message === "string"
          ? data.message
          : `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data as T;
}

export const authApi = {
  getMe: () => requestJson<{ user: AuthUser | null }>("/api/auth/me"),
  login: (payload: LoginPayload) =>
    requestJson<{ user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  register: (payload: RegisterPayload) =>
    requestJson<{ user: AuthUser }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () =>
    requestJson<{ ok: boolean }>("/api/auth/logout", {
      method: "POST",
    }),
};