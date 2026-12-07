export const REVIEW_STATUS = ["published", "hidden"] as const;
export type ReviewStatus = (typeof REVIEW_STATUS)[number];

export interface ReviewReply {
  text: string;
  by?: string;
  byName?: string;
  at?: string; // ISO string
}

export interface Review {
  _id: string;
  productId: string;
  productName?: string;
  productSku?: string;
  customerId: string;
  customerName?: string;
  orderId: string;
  orderNo?: string;
  rating: number; // 1 - 5 integer
  comment: string;
  images: string[]; // max 5
  status: ReviewStatus;
  reply?: ReviewReply;
  createdAt?: string;
  updatedAt?: string;
}

export interface SaveReviewReplyPayload {
  text: string;
  by?: string;
  byName?: string;
}

export const REVIEW_STATUS_META: Record<
  ReviewStatus,
  { label: string; badgeClass: string }
> = {
  published: {
    label: "เผยแพร่แล้ว",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  hidden: {
    label: "ซ่อนรีวิว",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
};