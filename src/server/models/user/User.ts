import { Schema } from "mongoose";
import { opts, registerModel } from "../helpers";

export const ROLES = [
    "customer",
    "admin",
    "driver"
] as const;


export const AddressSchema = new Schema(
  {
    label: String,
    name: { type: String, required: true },
    phone: { type: String, required: true },
    line: { type: String, required: true },
    subdistrict: { type: String, required: true },
    district: { type: String, required: true },
    province: { type: String, required: true },
    postalCode: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, select: false },
    googleId: { type: String, sparse: true, index: true },
    avatar: String,
    roles: {
      type: [{ type: String, enum: ROLES }],
      default: ["customer"],
      validate: [(v: string[]) => v.length > 0, "Must have at least 1 role"],
      index: true,
    },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
    addresses: [AddressSchema], // ใช้กับ customer

    driverProfile: {
      vehiclePlate: { type: String, trim: true }, // เช่น "1กข-1234"
      // vehicleType: { type: String, trim: true },  // เช่น "กระบะตู้ทึบ", "มอเตอร์ไซค์"
      isAvailable: { type: Boolean, default: false },
    },

    lastLoginAt: Date,
  },
  opts
);

export const User = registerModel("User", UserSchema);