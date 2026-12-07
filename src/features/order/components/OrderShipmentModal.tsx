"use client";

import React, { useState, useEffect } from "react";
import { Truck } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { useToast } from "@/shared/ui/ToastProvider";
import {
  ORDER_STATUS,
  ORDER_STATUS_META,
  Order,
  OrderStatus,
  PAYMENT_STATUS,
  PaymentStatus,
  SHIPMENT_STEPS,
  SHIPMENT_STEP_LABELS,
  ShipmentStep,
  UpdateOrderFulfillmentPayload,
} from "@/features/order/types";

interface Props {
  order: Order | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (orderId: string, payload: UpdateOrderFulfillmentPayload) => Promise<void>;
}

const FORM_ID = "order-shipment-form";

export function OrderShipmentModal({ order, isSubmitting, onClose, onSave }: Props) {
  const toast = useToast();

  const [status, setStatus] = useState<OrderStatus>("pending");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("unpaid");
  const [shipmentStep, setShipmentStep] = useState<ShipmentStep>("ordered");
  const [carrier, setCarrier] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventNote, setEventNote] = useState("");

  useEffect(() => {
    if (order) {
      setStatus(order.status);
      setPaymentStatus(order.payment.status);
      setShipmentStep(order.shipment.step);
      setCarrier(order.shipment.carrier || "");
      setTrackingNumber(order.shipment.trackingNumber || "");
      setTrackingUrl(order.shipment.trackingUrl || "");
      setRecipientName(order.shipment.recipientName || order.shippingAddress.name);
      setEventLocation("");
      setEventNote("");
    }
  }, [order]);

  if (!order) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSave(order._id, {
        status,
        paymentStatus,
        shipmentStep,
        carrier,
        trackingNumber,
        trackingUrl,
        recipientName,
        eventLocation,
        eventNote,
        updatedBy: "admin",
      });
      toast.success(`อัปเดตออเดอร์ ${order.orderNo} เรียบร้อย`);
      onClose();
    } catch {
      toast.error("อัปเดตข้อมูลการจัดส่งไม่สำเร็จ");
    }
  };

  return (
    <Modal
      open={!!order}
      onClose={onClose}
      title={`จัดการออเดอร์ ${order.orderNo}`}
      description={`ลูกค้า: ${order.customerName || order.shippingAddress.name} • ยอดสุทธิ ฿${order.total.toLocaleString()}`}
      icon={<Truck className="size-5" />}
      dismissible={!isSubmitting}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="btn-outline w-full sm:w-auto"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={isSubmitting}
            className="btn-primary w-full sm:w-auto"
          >
            {isSubmitting ? "กำลังบันทึก..." : "บันทึกการเปลี่ยนแปลง"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4">
        {/* สถานะออเดอร์ & การชำระเงิน */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">สถานะคำสั่งซื้อ *</label>
            <select
              data-autofocus
              className="field"
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
            >
              {ORDER_STATUS.map((st) => (
                <option key={st} value={st}>
                  {ORDER_STATUS_META[st].label} ({st})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">สถานะการชำระเงิน *</label>
            <select
              className="field"
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
            >
              {PAYMENT_STATUS.map((ps) => (
                <option key={ps} value={ps}>
                  {ps.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ข้อมูลการจัดส่ง */}
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            ข้อมูลการจัดส่งและเลขพัสดุ
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">ขั้นตอนการจัดส่ง *</label>
              <select
                className="field"
                value={shipmentStep}
                onChange={(e) => setShipmentStep(e.target.value as ShipmentStep)}
              >
                {SHIPMENT_STEPS.map((step) => (
                  <option key={step} value={step}>
                    {SHIPMENT_STEP_LABELS[step]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">ผู้รับปลายทาง</label>
              <input
                className="field"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">บริษัทขนส่ง</label>
              <input
                className="field"
                placeholder="เช่น Flash Express, Kerry, ไปรษณีย์ไทย"
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">เลขพัสดุ (Tracking No.)</label>
              <input
                className="field font-mono"
                placeholder="กรอกเลขพัสดุ"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">ลิงก์ติดตามพัสดุ (URL)</label>
            <input
              type="url"
              className="field text-xs"
              placeholder="https://..."
              value={trackingUrl}
              onChange={(e) => setTrackingUrl(e.target.value)}
            />
          </div>
        </div>

        {/* บันทึก Event Timeline ใหม่ */}
        <div className="rounded-xl border border-line p-4 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            บันทึกเหตุการณ์ลงไทม์ไลน์ (Shipment Event)
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">จุดดำเนินการ / สถานที่</label>
              <input
                className="field text-xs"
                placeholder="เช่น คลังสินค้าหลัก, จุดกระจายสินค้านนทบุรี"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">หมายเหตุเพิ่มเติม</label>
              <input
                className="field text-xs"
                placeholder="เช่น แพ็กเสร็จแล้ว / โทรนัดลูกค้าแล้ว"
                value={eventNote}
                onChange={(e) => setEventNote(e.target.value)}
              />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}