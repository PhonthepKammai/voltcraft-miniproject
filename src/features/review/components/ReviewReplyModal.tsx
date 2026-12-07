"use client";

import React, { useState, useEffect } from "react";
import { MessageSquareReply, Star } from "lucide-react";
import { Modal } from "@/shared/components/modal/Modal";
import { useToast } from "@/shared/ui/ToastProvider";
import { Review, SaveReviewReplyPayload } from "@/features/review/types";

interface Props {
  review: Review | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSaveReply: (reviewId: string, payload: SaveReviewReplyPayload) => Promise<void>;
}

const FORM_ID = "review-reply-form";

export function ReviewReplyModal({
  review,
  isSubmitting,
  onClose,
  onSaveReply,
}: Props) {
  const toast = useToast();
  const [text, setText] = useState("");

  useEffect(() => {
    if (review) {
      setText(review.reply?.text || "");
    }
  }, [review]);

  if (!review) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSaveReply(review._id, {
        text,
        by: "admin",
        byName: "แอดมินร้าน",
      });
      toast.success(
        text.trim() ? "บันทึกคำตอบกลับรีวิวเรียบร้อย" : "ลบคำตอบกลับรีวิวเรียบร้อย"
      );
      onClose();
    } catch {
      toast.error("บันทึกคำตอบกลับไม่สำเร็จ");
    }
  };

  return (
    <Modal
      open={!!review}
      onClose={onClose}
      title={review.reply?.text ? "แก้ไขคำตอบกลับรีวิว" : "ตอบกลับรีวิวลูกค้า"}
      description={`สินค้า: ${review.productName || review.productId} • ลูกค้า: ${
        review.customerName || review.customerId
      }`}
      icon={<MessageSquareReply className="size-5" />}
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
            {isSubmitting ? "กำลังบันทึก..." : "บันทึกคำตอบกลับ"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4">
        {/* สรุปรีวิวของลูกค้า */}
        <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-ink">
              {review.customerName || review.customerId}
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-amber-600">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {review.rating} / 5
            </span>
          </div>
          <p className="text-ink-muted leading-relaxed">
            {review.comment || "(ไม่ได้ระบุความคิดเห็นเพิ่มเติม)"}
          </p>
        </div>

        {/* ข้อความตอบกลับ */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold">
              ข้อความตอบกลับจากร้านค้า (สูงสุด 1,000 ตัวอักษร)
            </label>
            <span className="text-[11px] text-ink-muted">{text.length}/1000</span>
          </div>
          <textarea
            data-autofocus
            rows={4}
            maxLength={1000}
            className="field"
            placeholder="พิมพ์ข้อความขอบคุณ หรือชี้แจงรายละเอียดให้ลูกค้า..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <p className="mt-1 text-[11px] text-ink-muted">
            หากเว้นว่างแล้วกดบันทึก จะเป็นการลบข้อความตอบกลับออก
          </p>
        </div>
      </form>
    </Modal>
  );
}