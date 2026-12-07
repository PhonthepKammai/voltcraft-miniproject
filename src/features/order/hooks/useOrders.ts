import { useState, useMemo, useCallback } from "react";
import {
  Order,
  OrderStatus,
  PaymentMethod,
  UpdateOrderFulfillmentPayload,
} from "@/features/order/types";

const INITIAL_MOCK_ORDERS: Order[] = [
  {
    _id: "ord1",
    orderNo: "ORD-20261207-0018",
    customerId: "u101",
    customerName: "สมชาย ใจดี",
    customerEmail: "somchai@example.com",
    items: [
      {
        productId: "p1",
        sku: "RL-TOOL-48",
        name: "ชุดเครื่องมือช่าง RedLine 48 ชิ้น",
        image: "",
        unitPrice: 1890,
        quantity: 1,
        lineTotal: 1890,
      },
      {
        productId: "p2",
        sku: "SC-BOX-XL",
        name: "กล่องเก็บอะไหล่กันกระแทก XL",
        image: "",
        unitPrice: 1250,
        quantity: 1,
        lineTotal: 1250,
      },
    ],
    subtotal: 3140,
    shippingFee: 60,
    total: 3200,
    status: "paid",
    payment: {
      method: "stripe",
      status: "paid",
      stripeSessionId: "cs_test_a1b2c3d4",
      paidAt: "2026-12-07T04:10:00.000Z",
    },
    shipment: {
      step: "packed",
      carrier: "Flash Express",
      trackingNumber: "TH0123456789A",
      recipientName: "สมชาย ใจดี",
      events: [
        {
          step: "ordered",
          at: "2026-12-07T04:05:00.000Z",
          location: "ระบบออนไลน์",
          note: "รับคำสั่งซื้อเรียบร้อย",
          updatedBy: "system",
        },
        {
          step: "confirmed",
          at: "2026-12-07T04:12:00.000Z",
          location: "คลังสินค้าหลัก",
          note: "ยืนยันยอดชำระและรายการสินค้า",
          updatedBy: "admin",
        },
        {
          step: "packed",
          at: "2026-12-07T04:45:00.000Z",
          location: "คลังสินค้าหลัก",
          note: "แพ็กสินค้าและติดใบปะหน้าพัสดุแล้ว",
          updatedBy: "admin",
        },
      ],
    },
    shippingAddress: {
      label: "บ้าน",
      name: "สมชาย ใจดี",
      phone: "081-234-5678",
      line: "88/12 ซอยแจ้งวัฒนะ 28",
      subdistrict: "บางตลาด",
      district: "ปากเกร็ด",
      province: "นนทบุรี",
      postalCode: "11120",
      isDefault: true,
    },
    note: "โทรก่อนเข้าส่ง",
    createdAt: "2026-12-07T04:05:00.000Z",
  },
  {
    _id: "ord2",
    orderNo: "ORD-20261207-0017",
    customerId: "u102",
    customerName: "กัญญา รักช้อป",
    customerEmail: "kanya@example.com",
    items: [
      {
        productId: "p1",
        sku: "RL-TOOL-48",
        name: "ชุดเครื่องมือช่าง RedLine 48 ชิ้น",
        image: "",
        unitPrice: 1890,
        quantity: 1,
        lineTotal: 1890,
      },
    ],
    subtotal: 1890,
    shippingFee: 0,
    total: 1890,
    status: "processing",
    payment: {
      method: "cod",
      status: "unpaid",
    },
    shipment: {
      step: "out_for_delivery",
      carrier: "Kerry",
      trackingNumber: "KRY99887766",
      shippedAt: "2026-12-06T15:00:00.000Z",
      recipientName: "กัญญา รักช้อป",
      events: [
        {
          step: "shipped",
          at: "2026-12-06T15:00:00.000Z",
          location: "คลังสินค้าหลัก",
          note: "ขนส่งเข้ารับพัสดุแล้ว",
          updatedBy: "admin",
        },
        {
          step: "out_for_delivery",
          at: "2026-12-07T03:30:00.000Z",
          location: "จุดกระจายสินค้านนทบุรี",
          note: "พนักงานนำส่งกำลังเดินทางไปหาลูกค้า",
          updatedBy: "carrier",
        },
      ],
    },
    shippingAddress: {
      label: "ที่ทำงาน",
      name: "กัญญา รักช้อป",
      phone: "089-111-2233",
      line: "199 อาคารสำนักงาน ชั้น 5",
      subdistrict: "ทุ่งสองห้อง",
      district: "หลักสี่",
      province: "กรุงเทพมหานคร",
      postalCode: "10210",
    },
    note: "",
    createdAt: "2026-12-06T11:20:00.000Z",
  },
  {
    _id: "ord3",
    orderNo: "ORD-20261206-0095",
    customerId: "u103",
    customerName: "ธนา เติมสุข",
    customerEmail: "thana@example.com",
    items: [
      {
        productId: "p2",
        sku: "SC-BOX-XL",
        name: "กล่องเก็บอะไหล่กันกระแทก XL",
        image: "",
        unitPrice: 1250,
        quantity: 2,
        lineTotal: 2500,
      },
    ],
    subtotal: 2500,
    shippingFee: 50,
    total: 2550,
    status: "pending",
    payment: {
      method: "stripe",
      status: "unpaid",
    },
    shipment: {
      step: "ordered",
      events: [
        {
          step: "ordered",
          at: "2026-12-06T17:10:00.000Z",
          location: "ระบบออนไลน์",
          note: "รอชำระเงินผ่าน Stripe",
          updatedBy: "system",
        },
      ],
    },
    shippingAddress: {
      name: "ธนา เติมสุข",
      phone: "065-444-7788",
      line: "45/9 หมู่ 4",
      subdistrict: "บางพูด",
      district: "ปากเกร็ด",
      province: "นนทบุรี",
      postalCode: "11120",
    },
    createdAt: "2026-12-06T17:10:00.000Z",
  },
];

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_MOCK_ORDERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [methodFilter, setMethodFilter] = useState<PaymentMethod | "all">("all");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return orders.filter((ord) => {
      const matchStatus = statusFilter === "all" || ord.status === statusFilter;
      const matchMethod = methodFilter === "all" || ord.payment.method === methodFilter;
      const matchQuery =
        !q ||
        ord.orderNo.toLowerCase().includes(q) ||
        (ord.customerName && ord.customerName.toLowerCase().includes(q)) ||
        ord.shippingAddress.name.toLowerCase().includes(q) ||
        ord.shippingAddress.phone.includes(q) ||
        (ord.shipment.trackingNumber &&
          ord.shipment.trackingNumber.toLowerCase().includes(q));

      return matchStatus && matchMethod && matchQuery;
    });
  }, [orders, searchQuery, statusFilter, methodFilter]);

  const updateOrderFulfillment = useCallback(
    async (orderId: string, payload: UpdateOrderFulfillmentPayload) => {
      setIsSubmitting(true);
      try {
        // TODO: แทนที่ด้วย await fetch(`/api/orders/${orderId}`, { method: "PATCH", body: JSON.stringify(payload) })
        await new Promise((r) => setTimeout(r, 350));

        const nowIso = new Date().toISOString();

        setOrders((prev) =>
          prev.map((ord) => {
            if (ord._id !== orderId) return ord;

            const stepChanged = ord.shipment.step !== payload.shipmentStep;
            const hasEventInput = Boolean(
              payload.eventLocation?.trim() || payload.eventNote?.trim()
            );

            const nextEvents =
              stepChanged || hasEventInput
                ? [
                    ...ord.shipment.events,
                    {
                      step: payload.shipmentStep,
                      at: nowIso,
                      location: payload.eventLocation?.trim() || undefined,
                      note:
                        payload.eventNote?.trim() ||
                        (stepChanged ? "อัปเดตสถานะการจัดส่ง" : undefined),
                      updatedBy: payload.updatedBy?.trim() || "admin",
                    },
                  ]
                : ord.shipment.events;

            const isShippedNow =
              payload.shipmentStep === "shipped" ||
              payload.shipmentStep === "out_for_delivery" ||
              payload.shipmentStep === "delivered";

            const isDeliveredNow =
              payload.shipmentStep === "delivered" || payload.status === "completed";

            const isPaidNow = payload.paymentStatus === "paid";

            return {
              ...ord,
              status: payload.status,
              payment: {
                ...ord.payment,
                status: payload.paymentStatus,
                paidAt: isPaidNow ? ord.payment.paidAt || nowIso : ord.payment.paidAt,
              },
              shipment: {
                ...ord.shipment,
                step: payload.shipmentStep,
                carrier: payload.carrier?.trim() || undefined,
                trackingNumber: payload.trackingNumber?.trim() || undefined,
                trackingUrl: payload.trackingUrl?.trim() || undefined,
                recipientName:
                  payload.recipientName?.trim() || ord.shippingAddress.name,
                shippedAt: isShippedNow
                  ? ord.shipment.shippedAt || nowIso
                  : ord.shipment.shippedAt,
                deliveredAt: isDeliveredNow
                  ? ord.shipment.deliveredAt || nowIso
                  : ord.shipment.deliveredAt,
                events: nextEvents,
              },
            };
          })
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  const cancelOrder = useCallback(
    async (order: Order) => {
      await updateOrderFulfillment(order._id, {
        status: "cancelled",
        paymentStatus: order.payment.status,
        shipmentStep: order.shipment.step,
        carrier: order.shipment.carrier,
        trackingNumber: order.shipment.trackingNumber,
        trackingUrl: order.shipment.trackingUrl,
        recipientName: order.shipment.recipientName,
        eventNote: "ยกเลิกคำสั่งซื้อ",
        updatedBy: "admin",
      });
    },
    [updateOrderFulfillment]
  );

  return {
    orders: filteredOrders,
    totalCount: orders.length,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    methodFilter,
    setMethodFilter,
    isSubmitting,
    updateOrderFulfillment,
    cancelOrder,
  };
}