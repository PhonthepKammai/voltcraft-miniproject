export const ORDER_STATUS = [
  "pending",
  "paid",
  "processing",
  "completed",
  "cancelled",
] as const;

export const SHIPMENT_STEPS = [
  "ordered",
  "confirmed",
  "packed",
  "shipped",
  "sorting",
  "hub",
  "out_for_delivery",
  "delivered",
] as const;

export const PAYMENT_METHODS = ["cod", "stripe"] as const;
export const PAYMENT_STATUS = ["unpaid", "paid", "refunded"] as const;

export type OrderStatus = (typeof ORDER_STATUS)[number];
export type ShipmentStep = (typeof SHIPMENT_STEPS)[number];
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type PaymentStatus = (typeof PAYMENT_STATUS)[number];

export interface OrderItem {
  productId: string;
  sku?: string;
  name: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ShipmentEvent {
  step: ShipmentStep;
  at: string; // ISO string
  location?: string;
  note?: string;
  updatedBy?: string;
}

export interface OrderShipment {
  step: ShipmentStep;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  shippedAt?: string;
  deliveredAt?: string;
  recipientName?: string;
  events: ShipmentEvent[];
}

export interface OrderPayment {
  method: PaymentMethod;
  status: PaymentStatus;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  paidAt?: string;
}

export interface ShippingAddress {
  label?: string;
  name: string;
  phone: string;
  line: string;
  subdistrict: string;
  district: string;
  province: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface Order {
  _id: string;
  orderNo: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  payment: OrderPayment;
  shipment: OrderShipment;
  shippingAddress: ShippingAddress;
  note?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateOrderFulfillmentPayload {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shipmentStep: ShipmentStep;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  recipientName?: string;
  eventLocation?: string;
  eventNote?: string;
  updatedBy?: string;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "รอชำระเงิน",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  paid: {
    label: "ชำระเงินแล้ว (รอจัดส่ง)",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  processing: {
    label: "กำลังจัดส่ง",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  completed: {
    label: "สำเร็จแล้ว",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  cancelled: {
    label: "ยกเลิกแล้ว",
    badgeClass: "bg-brand-50 text-brand-700 border-brand-200",
  },
};

export const SHIPMENT_STEP_LABELS: Record<ShipmentStep, string> = {
  ordered: "รับคำสั่งซื้อแล้ว",
  confirmed: "ยืนยันรายการแล้ว",
  packed: "แพ็กสินค้าเรียบร้อย",
  shipped: "ออกจากคลัง / ขึ้นรถจัดส่งแล้ว",
  sorting: "คัดแยกตามเส้นทางจัดส่ง",
  hub: "ถึงจุดกระจายสินค้าย่อย",
  out_for_delivery: "กำลังนำส่งถึงบ้านลูกค้า",
  delivered: "จัดส่งสำเร็จ",
};