// ไฟล์นี้ต้องไม่ import mongoose — Client Component ใช้ร่วมกันได้
// ให้ models/User.ts import ROLES จากที่นี่แทนการประกาศซ้ำ

export const ROLES = ["customer", "admin", "driver"] as const;
export type Role = (typeof ROLES)[number];

export const USER_STATUSES = ["active", "suspended"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  roles: Role[];
  status: UserStatus;
  lastLoginAt?: string; // ISO string
  createdAt?: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface UserListQuery {
  page: number;
  pageSize: number;
  q?: string;
  role?: Role | "";
  status?: UserStatus | "";
}

export interface CreateUserInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
  roles: Role[];
}

export type UpdateUserInput = Partial<Pick<User, "name" | "email" | "phone" | "roles" | "status">>;
