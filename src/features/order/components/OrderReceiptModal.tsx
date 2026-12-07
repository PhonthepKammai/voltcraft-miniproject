"use client";

import React, { useEffect, useState } from "react";
import { Printer, ReceiptText } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { ORDER_STATUS_META, Order } from "@/features/order/types";

interface Props {
  order: Order | null;
  onClose: () => void;
}

function formatThaiDateTime(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function OrderReceiptModal({ order, onClose }: Props) {
  const [issuedAt, setIssuedAt] = useState<Date>(() => new Date());

  // อัปเดตเวลาออกเอกสารเป็นเวลาปัจจุบันทุกครั้งที่เปิดใบเสร็จ
  useEffect(() => {
    if (order) {
      setIssuedAt(new Date());
    }
  }, [order]);

  if (!order) return null;

  const addr = order.shippingAddress;
  const statusMeta = ORDER_STATUS_META[order.status];

  const handlePrint = () => {
    setIssuedAt(new Date());
    requestAnimationFrame(() => {
      window.print();
    });
  };

  return (
    <Modal
      open={!!order}
      onClose={onClose}
      title={`ใบเสร็จรับเงิน / ใบกำกับรายการ (${order.orderNo})`}
      description="ตรวจสอบความถูกต้องก่อนสั่งพิมพ์ หรือบันทึกเป็นไฟล์ PDF"
      icon={<ReceiptText className="size-5" />}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="btn-outline w-full sm:w-auto"
          >
            ปิดหน้าต่าง
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="btn-primary w-full sm:w-auto"
          >
            <Printer className="size-4" />
            <span>พิมพ์ใบเสร็จ / บันทึก PDF</span>
          </button>
        </>
      }
    >
      {/* พื้นที่สำหรับสั่งพิมพ์ */}
      <div
        id="printable-receipt"
        className="rounded-2xl border border-line bg-white p-6 text-ink space-y-5 text-sm"
      >
        {/* หัวใบเสร็จ */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-brand-600 pb-4">
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-brand-600" />
              <span className="text-lg font-extrabold tracking-tight text-ink">
                ใบเสร็จรับเงิน (RECEIPT)
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              เอกสารสรุปรายการสั่งซื้อและหลักฐานการรับชำระเงิน
            </p>
          </div>

          <div className="sm:text-right text-xs space-y-0.5">
            <div className="font-mono text-sm font-bold text-brand-700">
              {order.orderNo}
            </div>
            {order.createdAt && (
              <div className="text-ink-muted">
                วันที่สั่งซื้อ:{" "}
                <span className="font-medium text-ink">
                  {formatThaiDateTime(order.createdAt)}
                </span>
              </div>
            )}
            <div className="text-ink-muted">
              วันที่ออกเอกสาร:{" "}
              <span className="font-medium text-ink">
                {formatThaiDateTime(issuedAt)}
              </span>
            </div>
            <div>
              สถานะออเดอร์:{" "}
              <span className="font-semibold text-ink">{statusMeta.label}</span>
            </div>
          </div>
        </div>

        {/* ข้อมูลลูกค้าและที่อยู่จัดส่ง */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-canvas p-4 border border-line text-xs">
          <div className="space-y-1">
            <div className="font-bold uppercase tracking-wider text-ink-muted">
              ข้อมูลลูกค้า / ผู้รับสินค้า
            </div>
            <div className="font-semibold text-ink">
              {order.customerName || addr.name}
            </div>
            <div className="text-ink-muted">โทร: {addr.phone}</div>
            {order.customerEmail && (
              <div className="text-ink-muted">อีเมล: {order.customerEmail}</div>
            )}
            <div className="text-ink-muted leading-relaxed pt-0.5">
              {addr.line} ต.{addr.subdistrict} อ.{addr.district} จ.{addr.province}{" "}
              {addr.postalCode}
            </div>
          </div>

          <div className="space-y-1 sm:text-right">
            <div className="font-bold uppercase tracking-wider text-ink-muted">
              รายละเอียดการชำระเงิน
            </div>
            <div>
              ช่องทาง:{" "}
              <span className="font-bold uppercase text-ink">
                {order.payment.method === "cod"
                  ? "เก็บเงินปลายทาง (COD)"
                  : "ชำระออนไลน์ (Stripe)"}
              </span>
            </div>
            <div>
              สถานะการชำระ:{" "}
              <span
                className={`font-bold uppercase ${
                  order.payment.status === "paid"
                    ? "text-emerald-700"
                    : "text-brand-700"
                }`}
              >
                {order.payment.status === "paid"
                  ? "ชำระเงินแล้ว (PAID)"
                  : order.payment.status === "refunded"
                  ? "คืนเงินแล้ว (REFUNDED)"
                  : "ยังไม่ชำระเงิน (UNPAID)"}
              </span>
            </div>
            {order.payment.paidAt && (
              <div className="text-ink-muted">
                ชำระเมื่อ: {formatThaiDateTime(order.payment.paidAt)}
              </div>
            )}
            {order.shipment.trackingNumber && (
              <div className="text-ink-muted pt-0.5">
                พัสดุ:{" "}
                <span className="font-mono font-semibold text-ink">
                  {order.shipment.carrier ? `${order.shipment.carrier} ` : ""}
                  {order.shipment.trackingNumber}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ตารางรายการสินค้า */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-ink-muted uppercase">
                <th className="py-2.5 pr-2 w-10">#</th>
                <th className="py-2.5 px-2">รายการสินค้า</th>
                <th className="py-2.5 px-2 text-right">ราคา/หน่วย</th>
                <th className="py-2.5 px-2 text-center">จำนวน</th>
                <th className="py-2.5 pl-2 text-right">รวมเป็นเงิน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {order.items.map((item, idx) => (
                <tr key={`${item.productId}-${idx}`}>
                  <td className="py-3 pr-2 text-ink-muted">{idx + 1}</td>
                  <td className="py-3 px-2">
                    <div className="font-semibold text-ink">{item.name}</div>
                    {item.sku && (
                      <div className="font-mono text-[11px] text-ink-muted">
                        SKU: {item.sku}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-2 text-right text-ink">
                    ฿{item.unitPrice.toLocaleString()}
                  </td>
                  <td className="py-3 px-2 text-center font-medium text-ink">
                    {item.quantity}
                  </td>
                  <td className="py-3 pl-2 text-right font-semibold text-ink">
                    ฿{item.lineTotal.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* สรุปยอดเงิน */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 border-t border-line pt-4">
          <div className="text-xs text-ink-muted max-w-xs">
            {order.note ? (
              <>
                <span className="font-semibold text-ink">หมายเหตุ: </span>
                {order.note}
              </>
            ) : (
              "ขอบคุณที่ใช้บริการ"
            )}
          </div>

          <div className="w-full sm:w-64 space-y-1.5 text-xs">
            <div className="flex justify-between text-ink-muted">
              <span>รวมมูลค่าสินค้า</span>
              <span>฿{order.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>ค่าจัดส่ง</span>
              <span>฿{order.shippingFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-base font-extrabold text-brand-700">
              <span>ยอดสุทธิทั้งสิ้น</span>
              <span>฿{order.total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}