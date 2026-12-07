"use client";

import React from "react";
import { MapPin, PackageCheck, Printer, Truck } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import {
  ORDER_STATUS_META,
  Order,
  SHIPMENT_STEP_LABELS,
} from "@/features/order/types";

interface Props {
  order: Order | null;
  onClose: () => void;
  onEditShipment: (order: Order) => void;
  onPrintReceipt: (order: Order) => void;
}

export function OrderDetailModal({
  order,
  onClose,
  onEditShipment,
  onPrintReceipt,
}: Props) {
  if (!order) return null;

  const statusMeta = ORDER_STATUS_META[order.status];
  const addr = order.shippingAddress;

  return (
    <Modal
      open={!!order}
      onClose={onClose}
      title={`รายละเอียดคำสั่งซื้อ ${order.orderNo}`}
      description={
        order.createdAt
          ? `สั่งซื้อเมื่อ ${new Date(order.createdAt).toLocaleString("th-TH", {
              dateStyle: "medium",
              timeStyle: "short",
            })}`
          : undefined
      }
      icon={<PackageCheck className="size-5" />}
      footer={
        <>
          <button
            type="button"
            onClick={() => {
              const target = order;
              onClose();
              onPrintReceipt(target);
            }}
            className="btn-outline w-full sm:w-auto"
          >
            <Printer className="size-4" />
            <span>พิมพ์ใบเสร็จ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const target = order;
              onClose();
              onEditShipment(target);
            }}
            className="btn-primary w-full sm:w-auto"
          >
            <Truck className="size-4" />
            <span>อัปเดตสถานะ / ขนส่ง</span>
          </button>
        </>
      }
    >
      {/* เนื้อหาด้านในเหมือนเดิม */}
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-4 py-3">
          <div className="text-xs">
            <span className="text-ink-muted">การชำระเงิน: </span>
            <strong className="uppercase text-ink">{order.payment.method}</strong>{" "}
            <span className="rounded-md bg-white border border-line px-2 py-0.5 text-[11px] font-semibold uppercase text-ink">
              {order.payment.status}
            </span>
          </div>
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusMeta.badgeClass}`}
          >
            {statusMeta.label}
          </span>
        </div>

        <div className="rounded-xl border border-line p-3.5 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            รายการสินค้า ({order.items.length})
          </div>
          <div className="divide-y divide-line">
            {order.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="py-2 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-ink">{item.name}</div>
                  <div className="text-ink-muted">
                    {item.sku ? <span className="font-mono">{item.sku} • </span> : null}
                    ฿{item.unitPrice.toLocaleString()} × {item.quantity}
                  </div>
                </div>
                <div className="font-bold text-ink shrink-0">
                  ฿{item.lineTotal.toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-line pt-2.5 space-y-1 text-xs">
            <div className="flex justify-between text-ink-muted">
              <span>ยอดรวมสินค้า</span>
              <span>฿{order.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>ค่าจัดส่ง</span>
              <span>฿{order.shippingFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-brand-700 pt-1">
              <span>ยอดสุทธิ</span>
              <span>฿{order.total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-1 text-xs">
          <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-ink-muted">
            <MapPin className="size-3.5 text-brand-600" />
            <span>ที่อยู่จัดส่ง</span>
          </div>
          <div className="font-semibold text-ink">
            {addr.name} ({addr.phone}) {addr.label ? `• [${addr.label}]` : ""}
          </div>
          <div className="text-ink-muted">
            {addr.line} ต.{addr.subdistrict} อ.{addr.district} จ.{addr.province}{" "}
            {addr.postalCode}
          </div>
          {order.note && (
            <div className="pt-1 text-brand-700 font-medium">
              หมายเหตุลูกค้า: {order.note}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-line p-3.5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold uppercase tracking-wider text-ink-muted">
              การจัดส่ง: {SHIPMENT_STEP_LABELS[order.shipment.step]}
            </span>
            {order.shipment.trackingNumber && (
              <span className="rounded-lg bg-brand-50 border border-brand-200 px-2.5 py-0.5 font-mono font-bold text-brand-700">
                {order.shipment.carrier ? `${order.shipment.carrier}: ` : ""}
                {order.shipment.trackingNumber}
              </span>
            )}
          </div>

          {order.shipment.events.length > 0 && (
            <div className="space-y-2 border-t border-line pt-2.5">
              {[...order.shipment.events].reverse().map((ev, i) => (
                <div key={i} className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-ink">
                      {SHIPMENT_STEP_LABELS[ev.step]}
                      {ev.location ? ` • ${ev.location}` : ""}
                    </div>
                    {ev.note && <div className="text-ink-muted">{ev.note}</div>}
                  </div>
                  <span className="text-[11px] text-ink-muted shrink-0">
                    {new Date(ev.at).toLocaleString("th-TH", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}