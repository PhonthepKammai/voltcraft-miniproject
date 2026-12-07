"use client";

import React from "react";
import { MessageSquareReply, Star } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { REVIEW_STATUS_META, Review } from "@/features/review/types";

interface Props {
  review: Review | null;
  onClose: () => void;
  onReply: (review: Review) => void;
}

export function ReviewDetailModal({ review, onClose, onReply }: Props) {
  if (!review) return null;

  const statusMeta = REVIEW_STATUS_META[review.status];

  return (
    <Modal
      open={!!review}
      onClose={onClose}
      title={`รีวิวสินค้า: ${review.productName || review.productId}`}
      description={`ออเดอร์: ${review.orderNo || review.orderId} • ลูกค้า: ${
        review.customerName || review.customerId
      }`}
      icon={<Star className="size-5" />}
      footer={
        <button
          type="button"
          onClick={() => {
            const target = review;
            onClose();
            onReply(target);
          }}
          className="btn-primary w-full sm:w-auto"
        >
          <MessageSquareReply className="size-4" />
          <span>{review.reply?.text ? "แก้ไขคำตอบกลับ" : "ตอบกลับรีวิว"}</span>
        </button>
      }
    >
      <div className="space-y-4 text-sm">
        {/* คะแนนและสถานะ */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-4 py-3">
          <div className="inline-flex items-center gap-1.5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className={`size-4 ${
                  idx < review.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
              />
            ))}
            <span className="ml-1 text-xs font-bold text-ink">
              {review.rating}.0 / 5.0
            </span>
          </div>

          <span
            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
          >
            {statusMeta.label}
          </span>
        </div>

        {/* ความคิดเห็นลูกค้า */}
        <div className="rounded-xl border border-line p-4 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            ความคิดเห็นจากลูกค้า
          </div>
          <p className="text-xs text-ink leading-relaxed whitespace-pre-line">
            {review.comment || "(ลูกค้าให้คะแนนอย่างเดียว ไม่มีข้อความรีวิว)"}
          </p>
          {review.createdAt && (
            <div className="pt-1 text-[11px] text-ink-muted">
              รีวิวเมื่อ{" "}
              {new Date(review.createdAt).toLocaleString("th-TH", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </div>
          )}
        </div>

        {/* รูปภาพประกอบรีวิว (สูงสุด 5 รูป) */}
        {review.images.length > 0 && (
          <div className="rounded-xl border border-line p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              รูปภาพจากลูกค้า ({review.images.length}/5)
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {review.images.slice(0, 5).map((src, idx) => (
                <div
                  key={idx}
                  className="aspect-square overflow-hidden rounded-xl border border-line bg-canvas"
                >
                  <img
                    src={src}
                    alt={`รูปประกอบรีวิว ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* คำตอบกลับจากแอดมิน */}
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-brand-700">
            คำตอบกลับจากร้านค้า
          </div>
          {review.reply?.text ? (
            <>
              <p className="text-xs text-ink leading-relaxed whitespace-pre-line">
                {review.reply.text}
              </p>
              <div className="pt-1 text-[11px] text-ink-muted">
                โดย {review.reply.byName || review.reply.by || "แอดมิน"}
                {review.reply.at
                  ? ` • ${new Date(review.reply.at).toLocaleString("th-TH", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}`
                  : ""}
              </div>
            </>
          ) : (
            <p className="text-xs text-ink-muted">ยังไม่มีการตอบกลับรีวิวนี้</p>
          )}
        </div>
      </div>
    </Modal>
  );
}