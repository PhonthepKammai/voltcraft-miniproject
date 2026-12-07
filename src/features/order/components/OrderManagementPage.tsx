"use client";

import React, { useState } from "react";
import { Ban, Eye, Printer, Truck } from "lucide-react";
import { useToast } from "@/shared/ui/ToastProvider";
import { useOrders } from "@/features/order/hooks/useOrders";
import {
  ORDER_STATUS,
  ORDER_STATUS_META,
  Order,
  OrderStatus,
  PAYMENT_METHODS,
  PaymentMethod,
  SHIPMENT_STEP_LABELS,
  UpdateOrderFulfillmentPayload,
} from "@/features/order/types";
import { OrderDetailModal } from "./OrderDetailModal";
import { OrderShipmentModal } from "./OrderShipmentModal";
import { OrderReceiptModal } from "./OrderReceiptModal";

export function OrderManagementPage() {
  const toast = useToast();
  const {
    orders,
    totalCount,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    methodFilter,
    setMethodFilter,
    isSubmitting,
    updateOrderFulfillment,
    cancelOrder,
  } = useOrders();

  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [shipmentOrder, setShipmentOrder] = useState<Order | null>(null);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const handleSaveFulfillment = async (
    orderId: string,
    payload: UpdateOrderFulfillmentPayload
  ) => {
    await updateOrderFulfillment(orderId, payload);
  };

  const handleCancelOrder = async (order: Order) => {
    try {
      await cancelOrder(order);
      toast.success(`ยกเลิกคำสั่งซื้อ ${order.orderNo} เรียบร้อย`);
    } catch {
      toast.error("ยกเลิกคำสั่งซื้อไม่สำเร็จ");
    }
  };

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-ink">จัดการคำสั่งซื้อ (Orders)</h1>
            <p className="text-sm text-ink-muted">
              ทั้งหมด {totalCount} รายการ • แสดงผล {orders.length} รายการ
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="card p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <input
              type="search"
              className="field"
              placeholder="ค้นหาเลขที่ออเดอร์, ชื่อลูกค้า, เบอร์โทร หรือเลขพัสดุ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="sm:col-span-3">
            <select
              className="field"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as OrderStatus | "all")
              }
            >
              <option value="all">ทุกสถานะคำสั่งซื้อ</option>
              {ORDER_STATUS.map((st) => (
                <option key={st} value={st}>
                  {ORDER_STATUS_META[st].label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              className="field"
              value={methodFilter}
              onChange={(e) =>
                setMethodFilter(e.target.value as PaymentMethod | "all")
              }
            >
              <option value="all">ทุกช่องทางชำระเงิน</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ตารางคำสั่งซื้อ */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas text-xs font-semibold uppercase text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">เลขที่ออเดอร์</th>
                  <th className="px-5 py-3.5">ลูกค้า & ที่อยู่</th>
                  <th className="px-5 py-3.5">ยอดรวม & ชำระเงิน</th>
                  <th className="px-5 py-3.5">การจัดส่ง</th>
                  <th className="px-5 py-3.5">สถานะ</th>
                  <th className="px-5 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-ink-muted">
                      ไม่พบคำสั่งซื้อตามเงื่อนไขที่ค้นหา
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const statusMeta = ORDER_STATUS_META[order.status];

                    return (
                      <tr
                        key={order._id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="px-5 py-4">
                          <div className="font-mono text-xs font-bold text-ink">
                            {order.orderNo}
                          </div>
                          <div className="text-xs text-ink-muted">
                            {order.items.length} รายการ
                          </div>
                          {order.createdAt && (
                            <div className="text-[11px] text-ink-muted">
                              {new Date(order.createdAt).toLocaleString("th-TH", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </div>
                          )}
                        </td>

                        <td className="px-5 py-4 text-xs">
                          <div className="font-semibold text-ink">
                            {order.customerName || order.shippingAddress.name}
                          </div>
                          <div className="text-ink-muted">
                            {order.shippingAddress.phone} • จ.{order.shippingAddress.province}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-xs">
                          <div className="font-bold text-brand-700 text-sm">
                            ฿{order.total.toLocaleString()}
                          </div>
                          <div className="text-ink-muted">
                            <span className="uppercase font-semibold">
                              {order.payment.method}
                            </span>{" "}
                            •{" "}
                            <span className="uppercase">{order.payment.status}</span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-xs">
                          <div className="font-semibold text-ink">
                            {SHIPMENT_STEP_LABELS[order.shipment.step]}
                          </div>
                          {order.shipment.trackingNumber ? (
                            <div className="font-mono text-[11px] text-brand-700">
                              {order.shipment.carrier ? `${order.shipment.carrier}: ` : ""}
                              {order.shipment.trackingNumber}
                            </div>
                          ) : (
                            <div className="text-[11px] text-ink-muted">
                              ยังไม่มีเลขพัสดุ
                            </div>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDetailOrder(order)}
                              className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                            >
                              <Eye className="size-3.5" />
                              <span>ดู</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setReceiptOrder(order)}
                              className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                            >
                              <Printer className="size-3.5" />
                              <span>ใบเสร็จ</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setShipmentOrder(order)}
                              className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-600 hover:text-white transition-colors"
                            >
                              <Truck className="size-3.5" />
                              <span>จัดส่ง</span>
                            </button>

                            {order.status !== "cancelled" &&
                              order.status !== "completed" && (
                                <button
                                  type="button"
                                  onClick={() => handleCancelOrder(order)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-brand-200 px-2.5 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-50 transition-colors"
                                >
                                  <Ban className="size-3.5" />
                                  <span>ยกเลิก</span>
                                </button>
                              )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <OrderDetailModal
        order={detailOrder}
        onClose={() => setDetailOrder(null)}
        onEditShipment={(ord) => setShipmentOrder(ord)}
        onPrintReceipt={(ord) => setReceiptOrder(ord)}
      />

      <OrderReceiptModal
        order={receiptOrder}
        onClose={() => setReceiptOrder(null)}
      />

      <OrderShipmentModal
        order={shipmentOrder}
        isSubmitting={isSubmitting}
        onClose={() => setShipmentOrder(null)}
        onSave={handleSaveFulfillment}
      />
    </div>
  );
}