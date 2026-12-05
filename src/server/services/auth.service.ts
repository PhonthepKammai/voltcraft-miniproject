import bcrypt from "bcryptjs";
import { connectDB } from "@/server/db/connect";
import { User } from "@/server/models";
import type { LoginApiInput, RegisterApiInput } from "@/lib/validations/auth.schema";

export type RegisteredUser = {
  id: string;
  name: string;
  email: string;
  roles: string[];
};

export type loginUser = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  roles: string[];
};

export class AuthServiceError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "AuthServiceError";
    this.status = status;
  }
}

export async function registerUser(input: RegisterApiInput): Promise<RegisteredUser> {
  await connectDB();

  const existingUser = await User.findOne({ email: input.email }).lean();
  if (existingUser) {
    throw new AuthServiceError("อีเมลนี้ถูกใช้งานแล้ว", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  try {
    const createdUser = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      roles: ["customer"],
    });

    return {
      id: String(createdUser._id),
      name: createdUser.name,
      email: createdUser.email,
      roles: createdUser.roles,
    };
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      throw new AuthServiceError("อีเมลนี้ถูกใช้งานแล้ว", 409);
    }
    throw error;
  }
}


export async function LoginUser(input: LoginApiInput): Promise<loginUser> {
  await connectDB();

  const user = await User.findOne({ email: input.email }).select("+passwordHash");

  if (!user || !user.passwordHash) {
    throw new AuthServiceError("อีเมลหรือรหัสผ่านไม่ถูกต้อง", 401);
  }

  if (user.status === "suspended") {
    throw new AuthServiceError("บัญชีนี้ถูกระงับชั่วคราว กรุณาติดต่อผู้ดูแลระบบ", 403);
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AuthServiceError("อีเมลหรือรหัสผ่านไม่ถูกต้อง", 401);
  }

  user.lastLoginAt = new Date();
  await user.save();

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    avatar: user.avatar ?? undefined,
    roles: user.roles,
  };
}