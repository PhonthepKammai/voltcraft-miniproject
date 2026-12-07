"use client";

import React from "react";
import { Flame, Pencil } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { FlashSale } from "@/features/flash-sale/types";
import { FlashSaleStatusBadge } from "./FlashSaleStatusBadge";

interface Props {
  sale: FlashSale | null;
  onClose: () => void;
  onEdit: (sale: FlashSale) => void;
}

export function FlashSaleDetailModal({ sale, onClose, onEdit }: Props) {
  if (!sale) return null;

  const totalQuota = sale.items.reduce((sum, i) => sum + i.quota, 0);
  const totalRemaining = sale.items.reduce((sum, i) => sum + i.remaining, 0);

  return (
    <Modal
      open={!!sale}
      onClose={onClose}
      title={sale.name}
      description="รายละเอียดช่วงเวลาและโควตาคงเหลือของสินค้าในแคมเปญ"
      icon={<Flame className="size-5" />}
      footer={
        <button
          type="button"
          onClick={() => {
            const target = sale;
            onClose();
            onEdit(target);
          }}
          className="btn-primary w-full sm:w-auto"
        >
          <Pencil className="size-4" />
          <span>แก้ไขแคมเปญ</span>
        </button>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-4 py-3">
          <div className="text-xs text-ink-muted">
            โควตารวมทั้งหมด:{" "}
            <strong className="text-ink">
              คงเหลือ {totalRemaining.toLocaleString()} / {totalQuota.toLocaleString()} ชิ้น
            </strong>
          </div>
          <FlashSaleStatusBadge sale={sale} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-line p-3.5 text-xs">
          <div>
            <span className="text-ink-muted block">เวลาเริ่มแคมเปญ</span>
            <span className="font-semibold text-ink">
              {new Date(sale.startsAt).toLocaleString("th-TH", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
          <div>
            <span className="text-ink-muted block">เวลาสิ้นสุดแคมเปญ</span>
            <span className="font-semibold text-ink">
              {new Date(sale.endsAt).toLocaleString("th-TH", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            รายการสินค้า ({sale.items.length})
          </div>

          {sale.items.map((item) => {
            const pctLeft =
              item.quota > 0 ? Math.round((item.remaining / item.quota) * 100) : 0;

            return (
              <div
                key={item.productId}
                className="rounded-xl border border-line bg-surface p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-ink">
                      {item.productName || item.productId}
                    </div>
                    <div className="font-mono text-xs text-ink-muted">
                      ID: {item.productId}
                    </div>
                  </div>
                  <span className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
                    {item.type === "percent"
                      ? `ลด ${item.value}%`
                      : `ลด ฿${item.value.toLocaleString()}`}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>
                    คงเหลือ:{" "}
                    <strong className="text-ink">
                      {item.remaining.toLocaleString()} / {item.quota.toLocaleString()}
                    </strong>
                  </span>
                  <span>{pctLeft}%</span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, pctLeft))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}