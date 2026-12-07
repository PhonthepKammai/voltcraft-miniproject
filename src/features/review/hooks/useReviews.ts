import { useState, useMemo, useCallback } from "react";
import {
  Review,
  ReviewStatus,
  SaveReviewReplyPayload,
} from "@/features/review/types";

const INITIAL_MOCK_REVIEWS: Review[] = [
  {
    _id: "rev1",
    productId: "p1",
    productName: "ชุดเครื่องมือช่าง RedLine 48 ชิ้น",
    productSku: "RL-TOOL-48",
    customerId: "u101",
    customerName: "สมชาย ใจดี",
    orderId: "ord1",
    orderNo: "ORD-20261207-0018",
    rating: 5,
    comment:
      "เหล็กแข็งแรงมาก ใช้งานขันน็อตแน่นๆ ได้สบาย กล่องเก็บแยกช่องชัดเจน พกไปหน้างานสะดวก",
    images: [],
    status: "published",
    reply: {
      text: "ขอบคุณคุณสมชายมากครับ ยินดีให้บริการและพร้อมดูแลหลังการขายเสมอครับ",
      by: "admin_01",
      byName: "แอดมินร้าน",
      at: "2026-12-07T06:20:00.000Z",
    },
    createdAt: "2026-12-07T05:40:00.000Z",
  },
  {
    _id: "rev2",
    productId: "p2",
    productName: "กล่องเก็บอะไหล่กันกระแทก XL",
    productSku: "SC-BOX-XL",
    customerId: "u102",
    customerName: "กัญญา รักช้อป",
    orderId: "ord2",
    orderNo: "ORD-20261207-0017",
    rating: 4,
    comment:
      "ตัวกล่องหนาดีครับ วางซ้อนกันได้มั่นคง แต่อยากให้มีตัวล็อกด้านข้างเพิ่มอีกจุดจะแน่นขึ้นอีก",
    images: [],
    status: "published",
    createdAt: "2026-12-06T18:15:00.000Z",
  },
  {
    _id: "rev3",
    productId: "p1",
    productName: "ชุดเครื่องมือช่าง RedLine 48 ชิ้น",
    productSku: "RL-TOOL-48",
    customerId: "u104",
    customerName: "วิชัย งานช่าง",
    orderId: "ord4",
    orderNo: "ORD-20261205-0042",
    rating: 2,
    comment: "ส่งช้ากว่ากำหนด 1 วัน และกล่องด้านนอกมีรอยบุบเล็กน้อย",
    images: [],
    status: "hidden",
    createdAt: "2026-12-05T14:05:00.000Z",
  },
];

export function useReviews() {
  const [reviews, setReviews] = useState<Review[]>(INITIAL_MOCK_REVIEWS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | "all">("all");
  const [ratingFilter, setRatingFilter] = useState<number | "all">("all");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / reviews.length;
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return reviews.filter((rev) => {
      const matchStatus = statusFilter === "all" || rev.status === statusFilter;
      const matchRating = ratingFilter === "all" || rev.rating === ratingFilter;
      const matchQuery =
        !q ||
        rev.comment.toLowerCase().includes(q) ||
        (rev.productName && rev.productName.toLowerCase().includes(q)) ||
        (rev.productSku && rev.productSku.toLowerCase().includes(q)) ||
        (rev.customerName && rev.customerName.toLowerCase().includes(q)) ||
        (rev.orderNo && rev.orderNo.toLowerCase().includes(q)) ||
        rev.orderId.toLowerCase().includes(q);

      return matchStatus && matchRating && matchQuery;
    });
  }, [reviews, searchQuery, statusFilter, ratingFilter]);

  const toggleReviewStatus = useCallback(async (review: Review) => {
    setIsSubmitting(true);
    try {
      // TODO: แทนที่ด้วย await fetch(`/api/reviews/${review._id}/status`, { method: "PATCH", ... })
      await new Promise((r) => setTimeout(r, 250));
      const nextStatus: ReviewStatus =
        review.status === "published" ? "hidden" : "published";

      setReviews((prev) =>
        prev.map((item) =>
          item._id === review._id ? { ...item, status: nextStatus } : item
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const saveReviewReply = useCallback(
    async (reviewId: string, payload: SaveReviewReplyPayload) => {
      setIsSubmitting(true);
      try {
        // TODO: แทนที่ด้วย await fetch(`/api/reviews/${reviewId}/reply`, { method: "PUT", body: JSON.stringify(payload) })
        await new Promise((r) => setTimeout(r, 300));
        const trimmed = payload.text.trim();
        const nowIso = new Date().toISOString();

        setReviews((prev) =>
          prev.map((item) => {
            if (item._id !== reviewId) return item;
            if (!trimmed) {
              return { ...item, reply: undefined };
            }
            return {
              ...item,
              reply: {
                text: trimmed,
                by: payload.by || "admin",
                byName: payload.byName || "แอดมินร้าน",
                at: nowIso,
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

  return {
    reviews: filteredReviews,
    totalCount: reviews.length,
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
  };
}