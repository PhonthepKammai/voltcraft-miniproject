import bcrypt from "bcryptjs";
import { isValidObjectId, type Types } from "mongoose";
import { HttpError } from "@/lib/http";
import { connectDB } from "@/server/db/connect";
import { User } from "@/server/models";
import {
  ROLES,
  USER_STATUSES,
  type Paginated,
  type Role,
  type User as UserDTO,
  type UserListQuery,
  type UserStatus,
} from "@/types/user";

interface UserDoc {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  roles: Role[];
  status: UserStatus;
  lastLoginAt?: Date;
  createdAt?: Date;
}

const BCRYPT_COST = 12;
const MAX_PAGE_SIZE = 100;

/* ---------------- parsing / validation (เขียนเอง ไม่ใช้ zod) ---------------- */

function parseName(v: unknown) {
  const name = typeof v === "string" ? v.trim() : "";
  if (!name || name.length > 100) throw new HttpError(400, "ชื่อไม่ถูกต้อง");
  return name;
}

function parseEmail(v: unknown) {
  const email = typeof v === "string" ? v.trim().toLowerCase() : "";
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, "รูปแบบอีเมลไม่ถูกต้อง");
  return email;
}

function parsePhone(v: unknown) {
  const phone = typeof v === "string" ? v.trim() : "";
  if (phone && !/^[0-9+\-\s]{9,15}$/.test(phone)) throw new HttpError(400, "เบอร์โทรไม่ถูกต้อง");
  return phone;
}

function parsePassword(v: unknown) {
  // bcrypt อ่านแค่ 72 ไบต์แรก จึงจำกัดไม่ให้ยาวเกินนี้
  if (typeof v !== "string" || v.length < 8 || Buffer.byteLength(v) > 72) {
    throw new HttpError(400, "รหัสผ่านต้องยาว 8–72 ตัวอักษร");
  }
  return v;
}

function parseRoles(v: unknown): Role[] {
  const valid =
    Array.isArray(v) && v.length > 0 && v.every((r) => (ROLES as readonly unknown[]).includes(r));
  if (!valid) throw new HttpError(400, "สิทธิ์ไม่ถูกต้อง (ต้องมีอย่างน้อย 1 สิทธิ์)");
  return ROLES.filter((r) => (v as Role[]).includes(r)); // dedupe + เรียงตาม ROLES
}

function parseStatus(v: unknown): UserStatus {
  if (!(USER_STATUSES as readonly unknown[]).includes(v)) throw new HttpError(400, "สถานะไม่ถูกต้อง");
  return v as UserStatus;
}

export function parseListQuery(sp: URLSearchParams): UserListQuery {
  const page = Math.max(1, parseInt(sp.get("page") ?? "1", 10) || 1);
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(sp.get("pageSize") ?? "10", 10) || 10));
  const role = sp.get("role") ?? "";
  const status = sp.get("status") ?? "";
  if (role && !(ROLES as readonly string[]).includes(role)) throw new HttpError(400, "role ไม่ถูกต้อง");
  if (status && !(USER_STATUSES as readonly string[]).includes(status)) {
    throw new HttpError(400, "status ไม่ถูกต้อง");
  }
  return { page, pageSize, q: sp.get("q")?.trim() ?? "", role: role as Role | "", status: status as UserStatus | "" };
}

/* ---------------- helpers ---------------- */

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function toDTO(d: UserDoc): UserDTO {
  return {
    id: d._id.toString(),
    name: d.name,
    email: d.email,
    phone: d.phone || undefined,
    avatar: d.avatar,
    roles: d.roles,
    status: d.status,
    lastLoginAt: d.lastLoginAt?.toISOString(),
    createdAt: d.createdAt?.toISOString(),
  };
}

async function findOrThrow(id: string) {
  if (!isValidObjectId(id)) throw new HttpError(404, "ไม่พบผู้ใช้");
  const doc = await User.findById(id).lean<UserDoc>();
  if (!doc) throw new HttpError(404, "ไม่พบผู้ใช้");
  return doc;
}

/** กันระบบไม่เหลือแอดมินที่ใช้งานได้เลย */
async function assertOtherActiveAdmin(excludeId: string) {
  const others = await User.countDocuments({ _id: { $ne: excludeId }, roles: "admin", status: "active" });
  if (others === 0) throw new HttpError(409, "ต้องมีผู้ดูแลระบบที่ใช้งานอยู่อย่างน้อย 1 คน");
}

const isActiveAdmin = (u: { roles: Role[]; status: UserStatus }) =>
  u.roles.includes("admin") && u.status === "active";

/* ---------------- use cases ---------------- */

export async function listUsers(query: UserListQuery): Promise<Paginated<UserDTO>> {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }
  if (query.role) filter.roles = query.role;
  if (query.status) filter.status = query.status;

  const [docs, total] = await Promise.all([
    User.find(filter)
      .sort({ _id: -1 })
      .skip((query.page - 1) * query.pageSize)
      .limit(query.pageSize)
      .lean<UserDoc[]>(),
    User.countDocuments(filter),
  ]);

  return { items: docs.map(toDTO), total, page: query.page, pageSize: query.pageSize };
}

export async function createUser(body: Record<string, unknown>) {
  await connectDB();
  const phone = parsePhone(body.phone);
  const doc = await User.create({
    name: parseName(body.name),
    email: parseEmail(body.email),
    ...(phone && { phone }),
    passwordHash: await bcrypt.hash(parsePassword(body.password), BCRYPT_COST),
    roles: parseRoles(body.roles),
  });
  return toDTO(doc.toObject() as UserDoc);
}

export async function updateUser(actorId: string, id: string, body: Record<string, unknown>) {
  await connectDB();
  const target = await findOrThrow(id);

  const set: Record<string, unknown> = {};
  const unset: Record<string, 1> = {};
  if ("name" in body) set.name = parseName(body.name);
  if ("email" in body) set.email = parseEmail(body.email);
  if ("roles" in body) set.roles = parseRoles(body.roles);
  if ("status" in body) set.status = parseStatus(body.status);
  if ("phone" in body) {
    const phone = parsePhone(body.phone);
    if (phone) set.phone = phone;
    else unset.phone = 1;
  }
  if (Object.keys(set).length === 0 && Object.keys(unset).length === 0) {
    throw new HttpError(400, "ไม่มีข้อมูลที่ต้องแก้ไข");
  }

  const next = {
    roles: (set.roles as Role[] | undefined) ?? target.roles,
    status: (set.status as UserStatus | undefined) ?? target.status,
  };

  if (id === actorId) {
    if (next.status !== "active") throw new HttpError(400, "ไม่สามารถระงับบัญชีตัวเองได้");
    if (!next.roles.includes("admin")) {
      throw new HttpError(400, "ไม่สามารถถอนสิทธิ์ผู้ดูแลระบบของตัวเองได้");
    }
  }
  if (isActiveAdmin(target) && !isActiveAdmin(next)) await assertOtherActiveAdmin(id);

  const updated = await User.findByIdAndUpdate(
    id,
    { ...(Object.keys(set).length && { $set: set }), ...(Object.keys(unset).length && { $unset: unset }) },
    { new: true, runValidators: true },
  ).lean<UserDoc>();
  if (!updated) throw new HttpError(404, "ไม่พบผู้ใช้");
  return toDTO(updated);
}

export async function deleteUser(actorId: string, id: string) {
  // ใช้ flag ตัวเดียวกับปุ่มใน UI — production ไม่ตั้ง = ลบไม่ได้แม้ยิง API ตรง
  if (process.env.NEXT_PUBLIC_ENABLE_USER_DELETE !== "true") {
    throw new HttpError(403, "ปิดการลบผู้ใช้ในสภาพแวดล้อมนี้");
  }
  if (id === actorId) throw new HttpError(400, "ไม่สามารถลบบัญชีตัวเองได้");
  await connectDB();
  const target = await findOrThrow(id);
  if (isActiveAdmin(target)) await assertOtherActiveAdmin(id);
  await User.deleteOne({ _id: id });
}

export async function resetUserPassword(id: string, body: Record<string, unknown>) {
  const password = parsePassword(body.password);
  await connectDB();
  await findOrThrow(id);
  await User.updateOne({ _id: id }, { $set: { passwordHash: await bcrypt.hash(password, BCRYPT_COST) } });
}
