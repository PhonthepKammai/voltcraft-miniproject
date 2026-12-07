"use client";

import React, { useState } from "react";
import { Eye, EyeOff, MessageSquareReply, Star } from "lucide-react";
import { useToast } from "@/shared/ui/ToastProvider";
import { useReviews } from "@/features/review/hooks/useReviews";
import {
  REVIEW_STATUS_META,
  Review,
  ReviewStatus,
  SaveReviewReplyPayload,
} from "@/features/review/types";
import { ReviewDetailModal } from "./ReviewDetailModal";
import { ReviewReplyModal } from "./ReviewReplyModal";

export function ReviewManagementPage() {
  const toast = useToast();
  const {
    reviews,
    totalCount,
    averageRating,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    ratingFilter,
    setRatingFilter,
    isSubmitting,
    toggleReviewStatus,
    saveReviewReply,
  } = useReviews();

  const [detailReview, setDetailReview] = useState<Review | null>(null);
  const [replyingReview, setReplyingReview] = useState<Review | null>(null);

  const handleToggleStatus = async (review: Review) => {
    try {
      await toggleReviewStatus(review);
      toast.success(
        review.status === "published"
          ? "ซ่อนรีวิวเรียบร้อยแล้ว"
          : "เผยแพร่รีวิวเรียบร้อยแล้ว"
      );
    } catch {
      toast.error("เปลี่ยนสถานะรีวิวไม่สำเร็จ");
    }
  };

  const handleSaveReply = async (
    reviewId: string,
    payload: SaveReviewReplyPayload
  ) => {
    await saveReviewReply(reviewId, payload);
  };

  return (
    <div className="min-h-screen bg-canvas p-4 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">จัดการรีวิวสินค้า (Reviews)</h1>
            <p className="text-sm text-ink-muted">
              ทั้งหมด {totalCount} รีวิว • แสดงผล {reviews.length} รายการ
            </p>
          </div>

          <div className="card px-4 py-2.5 inline-flex items-center gap-2 self-start sm:self-auto">
            <Star className="size-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-extrabold text-ink">
              {averageRating.toFixed(1)}
            </span>
            <span className="text-xs text-ink-muted">/ 5.0 คะแนนเฉลี่ย</span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="card p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <input
              type="search"
              className="field"
              placeholder="ค้นหาชื่อสินค้า, SKU, ชื่อลูกค้า, เลขออเดอร์ หรือข้อความรีวิว..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="sm:col-span-3">
            <select
              className="field"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ReviewStatus | "all")
              }
            >
              <option value="all">ทุกสถานะรีวิว</option>
              <option value="published">Published (เผยแพร่แล้ว)</option>
              <option value="hidden">Hidden (ซ่อนรีวิว)</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              className="field"
              value={ratingFilter}
              onChange={(e) => {
                const v = e.target.value;
                setRatingFilter(v === "all" ? "all" : Number(v));
              }}
            >
              <option value="all">ทุกระดับดาว</option>
              <option value="5">5 ดาว</option>
              <option value="4">4 ดาว</option>
              <option value="3">3 ดาว</option>
              <option value="2">2 ดาว</option>
              <option value="1">1 ดาว</option>
            </select>
          </div>
        </div>

        {/* รายการรีวิว */}
        {reviews.length === 0 ? (
          <div className="card p-12 text-center text-sm text-ink-muted">
            ไม่พบรีวิวตามเงื่อนไขที่เลือก
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => {
              const statusMeta = REVIEW_STATUS_META[review.status];

              return (
                <article key={review._id} className="card p-5 space-y-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-ink">
                          {review.productName || review.productId}
                        </span>
                        {review.productSku && (
                          <span className="rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                            {review.productSku}
                          </span>
                        )}
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                          <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          {review.rating} ดาว
                        </span>
                        <span>•</span>
                        <span>ลูกค้า: {review.customerName || review.customerId}</span>
                        <span>•</span>
                        <span className="font-mono">
                          ออเดอร์: {review.orderNo || review.orderId}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDetailReview(review)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                      >
                        <Eye className="size-3.5" />
                        <span>รายละเอียด</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setReplyingReview(review)}
                        className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-600 hover:text-white transition-colors"
                      >
                        <MessageSquareReply className="size-3.5" />
                        <span>{review.reply?.text ? "แก้ไขคำตอบ" : "ตอบกลับ"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleToggleStatus(review)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand-300 hover:text-brand-600 transition-colors"
                      >
                        <EyeOff className="size-3.5" />
                        <span>
                          {review.status === "published" ? "ซ่อน" : "เผยแพร่"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* ข้อความรีวิว */}
                  <p className="text-sm text-ink leading-relaxed">
                    {review.comment || "(ไม่มีข้อความรีวิว)"}
                  </p>

                  {/* รูปภาพประกอบรีวิว */}
                  {review.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {review.images.slice(0, 5).map((img, i) => (
                        <img
                          key={i}
                          src={img}
                          alt={`${review.productName || "รีวิว"} ${i + 1}`}
                          className="h-14 w-14 rounded-xl border border-line object-cover bg-white"
                        />
                      ))}
                    </div>
                  )}

                  {/* กล่องคำตอบกลับจากร้านค้า */}
                  {review.reply?.text && (
                    <div className="rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-3 text-xs space-y-1">
                      <div className="font-bold text-brand-700">
                        คำตอบกลับจากร้านค้า ({review.reply.byName || review.reply.by || "แอดมิน"})
                      </div>
                      <p className="text-ink leading-relaxed">{review.reply.text}</p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ReviewDetailModal
        review={detailReview}
        onClose={() => setDetailReview(null)}
        onReply={(rev) => setReplyingReview(rev)}
      />

      <ReviewReplyModal
        review={replyingReview}
        isSubmitting={isSubmitting}
        onClose={() => setReplyingReview(null)}
        onSaveReply={handleSaveReply}
      />
    </div>
  );
}