import { Schema } from "mongoose";
import { opts, ref, registerModel } from "../helpers";
import { AddressSchema } from "../user/User";

export const ORDER_STATUS = [
  "pending",    // รอชำระเงิน
  "paid",       // ชำระเงินผ่าน Stripe สำเร็จ (รอ Admin จัดส่ง)
  "processing",    // Admin จัดส่งแล้ว (มีเลขพัสดุ)
  "completed",  // ลูกค้าได้รับสินค้าแล้ว
  "cancelled",  // ยกเลิกออเดอร์
] as const;

export const SHIPMENT_STEPS = [
  "ordered",          // รับคำสั่งซื้อแล้ว
  "confirmed",        // ยืนยันรายการแล้ว
  "packed",           // แพ็กสินค้าเรียบร้อย
  "shipped",          // ออกจากคลัง / ขึ้นรถจัดส่งแล้ว
  "sorting",          // คัดแยกตามเส้นทางจัดส่ง
  "hub",              // ถึงจุดกระจายสินค้าย่อย
  "out_for_delivery", // รถบริษัทกำลังนำส่งถึงบ้านลูกค้า
  "delivered",        // จัดส่งสำเร็จ
] as const;

export const PAYMENT_METHODS = ["cod", "stripe"] as const;
export const PAYMENT_STATUS = ["unpaid", "paid", "refunded"] as const;

const OrderItemSchema = new Schema(
  {
    productId: { ...ref("Product"), required: true },
    sku: { type: String, trim: true, uppercase: true },                                   // snapshot รหัสสินค้า
    name: { type: String, required: true, trim: true },        // snapshot ชื่อสินค้า
    image: { type: String, default: "" },                                 // snapshot รูปปก (ช่วยให้หน้าประวัติสั่งซื้อแสดงรูปได้ทันทีโดยไม่ต้อง populate)
    unitPrice: { type: Number, required: true, min: 0 },   // snapshot ราคาตอนสั่งซื้อ
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const ShipmentEventSchema = new Schema(
  {
    step: { type: String, enum: SHIPMENT_STEPS, required: true },
    at: { type: Date, required: true, default: () => new Date() },
    location: { type: String, trim: true }, // เช่น "คลังสินค้าหลัก", "จุดกระจายสินค้านนทบุรี"
    note: { type: String, trim: true },     // เช่น "พนักงานโทรนัดลูกค้าแล้ว"
    updatedBy: { type: String, trim: true }, // ชื่อ/รหัสแอดมินหรือคนขับ
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    orderNo: { type: String, required: true, unique: true },
    customerId: { ...ref("User"), required: true, index: true },
    
    items: { 
      type: [OrderItemSchema], 
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length > 0,
        message: "Order must have at least 1 item",
      },
    },

    shippingAddress: { type: AddressSchema, required: true },

    // สรุปยอดเงิน
    subtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },

    // สถานะหลักของออเดอร์
    status: { 
      type: String, 
      enum: ORDER_STATUS, 
      default: "pending", 
      index: true 
    },

    payment: {
      method: { type: String, enum: PAYMENT_METHODS, default: "cod" },
      status: { 
        type: String, 
        enum: PAYMENT_STATUS, 
        default: "unpaid" 
      },
      stripeSessionId: { type: String, trim: true, unique: true, sparse: true },
      stripePaymentIntentId: { type: String, trim: true, sparse: true },
      paidAt: Date,
    },

    

    // ข้อมูลการจัดส่ง (ยุบจาก Shipment.ts ให้ Admin กรอกได้เลย)
    shipment: {
      step: {
        type: String,
        enum: SHIPMENT_STEPS,
        default: "ordered",
        index: true,
      },
      deliveryCode: { type: String, trim: true, unique: true, sparse: true },

      driverId: { ...ref("User"), index: true },

      driverName: { type: String, trim: true },
      driverPhone: { type: String, trim: true },
      vehiclePlate: { type: String, trim: true },
      
      scheduledDate: Date,
      scheduledSlot: { type: String, trim: true },
      shippedAt: Date,
      deliveredAt: Date,
      proofImage: { type: String, trim: true },
      recipientName: { type: String, trim: true },
      events: { type: [ShipmentEventSchema], default: [] },
    },

    note: { type: String, trim: true, default: "" },
    idempotencyKey: { type: String, trim: true, unique: true, sparse: true },
  },
  opts
);

OrderSchema.index({ customerId: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });
OrderSchema.index({ "shipment.scheduledDate": 1, "shipment.step": 1 });

export const Order = registerModel("Order", OrderSchema);